// Twinlight game logic: state, timer, scoring, hints, input and overlays.
import { LEVELS, totalDifferences } from './levels.js';
import { paintScene } from './paint.js';
import {
  playFind, playWrong, playHint, playTick, playWin, playLose, playClick,
  toggleMute, isMuted,
} from './audio.js';

const W = 600, H = 450;
const canvasA = document.getElementById('panel-a');
const canvasB = document.getElementById('panel-b');
const ctxA = canvasA.getContext('2d');
const ctxB = canvasB.getContext('2d');
const el = (id) => document.getElementById(id);

const state = {
  levelIndex: 0,
  found: new Set(),
  score: 0,
  timeLeft: LEVELS[0].seconds,
  hintsLeft: LEVELS[0].hints,
  strikes: 0,
  combo: 0,
  lastFindAt: -99,
  playing: true,
  paused: false,
  finished: false,
  completed: new Set(),
  totalFound: 0,
  hintTarget: null,
  hintUntil: 0,
  wrongMarks: [],
  particles: [],
  floaters: [],
  cursor: null,
  ring: { x: 300, y: 225, shown: false },
  shotMode: false,
  lastTickSecond: -1,
  startedAt: performance.now(),
};

function level() { return LEVELS[state.levelIndex]; }
function remaining() { return level().diffs.length - state.found.size; }
function nowSeconds() { return (performance.now() - state.startedAt) / 1000; }

function setMessage(text, kind = '') {
  const msg = el('message');
  msg.textContent = text;
  msg.className = kind;
}

function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function refreshHud() {
  el('level-name').textContent = `${state.levelIndex + 1} · ${level().name}`;
  el('found-count').textContent = `${state.found.size} / ${level().diffs.length}`;
  el('remain-count').textContent = remaining() === 1 ? '1 REMAINING' : `${remaining()} REMAINING`;
  el('timer').textContent = formatTime(state.timeLeft);
  el('score').textContent = state.score.toLocaleString('en-US');
  el('strikes').textContent = [0, 1, 2].map((i) => (i < state.strikes ? '✕' : '○')).join(' ');
  el('hints-left').textContent = `×${state.hintsLeft}`;
  el('hint-button').disabled = state.hintsLeft <= 0 || !state.playing;
  const frac = Math.max(0, Math.min(1, state.timeLeft / level().seconds));
  const bar = el('timer-bar');
  bar.style.width = `${frac * 100}%`;
  bar.classList.toggle('low', state.timeLeft <= 20);
  el('timer-pill').classList.toggle('danger', state.timeLeft <= 20 && state.playing);
  document.querySelectorAll('.level-chip').forEach((chip, i) => {
    chip.classList.toggle('active', i === state.levelIndex);
    chip.classList.toggle('done', state.completed.has(i));
    chip.textContent = `${state.completed.has(i) ? '✓ ' : ''}${i + 1} ${LEVELS[i].name}`;
  });
}

function buildLevelSelect() {
  const wrap = el('level-select');
  LEVELS.forEach((lv, i) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'level-chip';
    chip.title = `${lv.tagline} — ${lv.diffs.length} differences`;
    chip.addEventListener('click', () => { playClick(); startLevel(i, true); });
    wrap.appendChild(chip);
  });
}

function hideOverlay() { el('overlay').classList.add('hidden'); }
function showOverlay(stars, title, text, buttonLabel, onButton) {
  el('overlay-stars').textContent = stars;
  el('overlay-title').textContent = title;
  el('overlay-text').textContent = text;
  const btn = el('overlay-button');
  btn.textContent = buttonLabel;
  btn.onclick = () => { playClick(); hideOverlay(); onButton(); };
  el('overlay').classList.remove('hidden');
}

function startLevel(index, resetScore) {
  state.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
  state.found = new Set();
  state.timeLeft = level().seconds;
  state.hintsLeft = level().hints;
  state.strikes = 0;
  state.combo = 0;
  state.lastFindAt = -99;
  state.playing = true;
  state.paused = false;
  state.finished = false;
  state.hintTarget = null;
  state.wrongMarks = [];
  state.particles = [];
  state.floaters = [];
  state.lastTickSecond = -1;
  if (resetScore) { state.score = 0; state.totalFound = 0; state.completed = new Set(); }
  hideOverlay();
  setMessage(`${level().name}: find ${level().diffs.length} differences before the clock runs out.`);
  refreshHud();
}

function burst(x, y) {
  const cols = ['#ffc94d', '#2ee6c8', '#ff8c9e', '#ffffff', '#7ec8e8'];
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + Math.random() * 0.3;
    const speed = 55 + Math.random() * 130;
    state.particles.push({
      x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 40,
      born: nowSeconds(), life: 0.75 + Math.random() * 0.4,
      col: cols[i % cols.length], r: 2.5 + Math.random() * 3,
    });
  }
}

function markAt(x, y) {
  if (!state.playing || state.paused || state.finished) return;
  const hit = level().diffs.find(
    (d) => !state.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r,
  );
  if (hit) {
    state.found.add(hit.id);
    state.totalFound += 1;
    const t = nowSeconds();
    state.combo = t - state.lastFindAt <= 9 ? state.combo + 1 : 1;
    state.lastFindAt = t;
    const gained = 150 + (state.combo - 1) * 50;
    state.score += gained;
    if (state.hintTarget && state.hintTarget.id === hit.id) state.hintTarget = null;
    burst(hit.x, hit.y);
    state.floaters.push({ x: hit.x, y: hit.y - 34, text: `+${gained}`, born: t });
    playFind(state.combo);
    setMessage(
      state.combo > 1
        ? `Combo ×${state.combo}! Found: ${hit.label}. ${remaining()} to go.`
        : `Found it — ${hit.label}. ${remaining()} remaining.`,
      'good',
    );
    refreshHud();
    if (remaining() === 0) completeLevel();
    return;
  }
  const already = level().diffs.some(
    (d) => state.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r,
  );
  if (already) { setMessage('You already found that one — keep hunting.', ''); return; }
  state.strikes += 1;
  state.combo = 0;
  state.timeLeft = Math.max(0, state.timeLeft - 5);
  state.score = Math.max(0, state.score - 50);
  state.wrongMarks.push({ x, y, born: nowSeconds() });
  playWrong();
  document.querySelectorAll('.canvas-frame').forEach((f) => {
    f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake');
  });
  setMessage(`Not there — minus 5 seconds. Strike ${state.strikes} of 3.`, 'bad');
  refreshHud();
  if (state.strikes >= 3) failLevel('Three strikes! The twin wins this round.');
  else if (state.timeLeft <= 0) failLevel('Out of time — the last differences stay hidden.');
}

function completeLevel() {
  state.playing = false;
  state.finished = true;
  state.completed.add(state.levelIndex);
  const bonus = Math.ceil(state.timeLeft) * 10;
  state.score += bonus;
  playWin();
  refreshHud();
  const stars = state.strikes === 0 && state.hintsLeft === level().hints ? '★★★'
    : state.strikes <= 1 ? '★★☆' : '★☆☆';
  const last = state.levelIndex === LEVELS.length - 1;
  if (last) {
    showOverlay(stars, 'You beat the twin!',
      `All ${totalDifferences()} differences across four worlds. Final score ${state.score.toLocaleString('en-US')} (time bonus +${bonus}).`,
      'Play again ↻', () => startLevel(0, true));
  } else {
    showOverlay(stars, `${level().name} clear!`,
      `Every difference found with ${formatTime(state.timeLeft)} to spare. Time bonus +${bonus}. Next: ${LEVELS[state.levelIndex + 1].name} — ${LEVELS[state.levelIndex + 1].diffs.length} differences.`,
      'Next level →', () => startLevel(state.levelIndex + 1, false));
  }
}

function failLevel(reason) {
  if (state.finished) return;
  state.playing = false;
  state.finished = true;
  playLose();
  refreshHud();
  showOverlay('☆☆☆', 'The twin escapes…',
    `${reason} You found ${state.found.size} of ${level().diffs.length} in ${level().name}.`,
    'Try again ↻', () => startLevel(state.levelIndex, false));
}

function useHint() {
  if (!state.playing || state.paused || state.hintsLeft <= 0) return;
  const unfound = level().diffs.filter((d) => !state.found.has(d.id));
  if (!unfound.length) return;
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - 100);
  state.hintTarget = unfound[Math.floor(Math.random() * unfound.length)];
  state.hintUntil = nowSeconds() + 3;
  playHint();
  setMessage('Hint: watch the pulsing ring — something inside it changed. (−100)', '');
  refreshHud();
}

function togglePause() {
  if (!state.playing || state.finished) return;
  state.paused = !state.paused;
  el('pause-button').innerHTML = state.paused ? '▶ Resume <kbd>P</kbd>' : '⏸ Pause <kbd>P</kbd>';
  if (state.paused) {
    showOverlay('⏸', 'Paused', 'The twin waits. No peeking while the clock is stopped.',
      'Resume ▶', () => togglePause());
  } else hideOverlay();
}

// ------------------------------------------------------------- drawing
function drawMarkers(c, t) {
  for (const d of level().diffs) {
    if (!state.found.has(d.id)) continue;
    const pulse = 1 + Math.sin(t * 4) * 0.05;
    c.strokeStyle = '#ffc94d'; c.lineWidth = 5;
    c.beginPath(); c.arc(d.x, d.y, d.r * 0.82 * pulse, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 2;
    c.beginPath(); c.arc(d.x, d.y, d.r * 0.82 * pulse + 4, 0, Math.PI * 2); c.stroke();
    const bx = d.x + d.r * 0.62, by = d.y - d.r * 0.62;
    c.fillStyle = '#1f9d6b'; c.beginPath(); c.arc(bx, by, 12, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#ffffff'; c.lineWidth = 3.4; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(bx - 5.5, by + 0.5); c.lineTo(bx - 1.5, by + 4.5); c.lineTo(bx + 6, by - 4.5); c.stroke();
  }
  if (state.hintTarget && t < state.hintUntil) {
    const d = state.hintTarget;
    const phase = (t * 1.6) % 1;
    c.strokeStyle = '#2ee6c8'; c.lineWidth = 4; c.setLineDash([10, 8]);
    c.beginPath(); c.arc(d.x, d.y, d.r + 14 + phase * 16, 0, Math.PI * 2); c.stroke();
    c.setLineDash([]);
    c.fillStyle = '#2ee6c8'; c.font = 'bold 22px Trebuchet MS, sans-serif';
    c.textAlign = 'center'; c.fillText('?', d.x, d.y - d.r - 22);
  }
  for (const m of state.wrongMarks) {
    const age = t - m.born;
    if (age > 0.9) continue;
    c.globalAlpha = 1 - age / 0.9;
    c.strokeStyle = '#ff4757'; c.lineWidth = 6; c.lineCap = 'round';
    const s = 15;
    c.beginPath();
    c.moveTo(m.x - s, m.y - s); c.lineTo(m.x + s, m.y + s);
    c.moveTo(m.x + s, m.y - s); c.lineTo(m.x - s, m.y + s);
    c.stroke();
    c.globalAlpha = 1;
  }
  for (const p of state.particles) {
    const age = t - p.born;
    if (age > p.life) continue;
    c.globalAlpha = 1 - age / p.life;
    c.fillStyle = p.col;
    c.beginPath();
    c.arc(p.x + p.vx * age, p.y + p.vy * age + 130 * age * age, p.r, 0, Math.PI * 2);
    c.fill();
  }
  c.globalAlpha = 1;
  for (const f of state.floaters) {
    const age = t - f.born;
    if (age > 1.2) continue;
    c.globalAlpha = 1 - age / 1.2;
    c.font = '900 26px Trebuchet MS, sans-serif'; c.textAlign = 'center';
    c.lineWidth = 5; c.strokeStyle = 'rgba(20,26,56,0.85)';
    const y = f.y - age * 42;
    c.strokeText(f.text, f.x, y);
    c.fillStyle = '#ffc94d'; c.fillText(f.text, f.x, y);
  }
  c.globalAlpha = 1;
  const ringPos = state.ring.shown ? state.ring : state.cursor;
  if (ringPos && state.playing && !state.paused) {
    c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 2.5;
    c.beginPath(); c.arc(ringPos.x, ringPos.y, 20, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = 'rgba(255,201,77,0.95)';
    c.beginPath(); c.arc(ringPos.x, ringPos.y, 24, t * 2, t * 2 + Math.PI * 1.2); c.stroke();
    c.fillStyle = '#ffc94d';
    c.beginPath(); c.arc(ringPos.x, ringPos.y, 2.6, 0, Math.PI * 2); c.fill();
  }
}

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  const t = nowSeconds();
  if (state.playing && !state.paused && !state.shotMode) {
    state.timeLeft -= dt;
    const whole = Math.ceil(state.timeLeft);
    if (whole <= 10 && whole > 0 && whole !== state.lastTickSecond) {
      state.lastTickSecond = whole; playTick();
    }
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      refreshHud();
      failLevel('Out of time — the last differences stay hidden.');
    } else refreshHud();
  }
  state.wrongMarks = state.wrongMarks.filter((m) => t - m.born <= 0.9);
  state.particles = state.particles.filter((p) => t - p.born <= p.life);
  state.floaters = state.floaters.filter((f) => t - f.born <= 1.2);
  paintScene(ctxA, level().id, false, t);
  paintScene(ctxB, level().id, true, t);
  drawMarkers(ctxA, t);
  drawMarkers(ctxB, t);
  requestAnimationFrame(frame);
}

// ------------------------------------------------------------- input
function panelCoords(canvas, event) {
  const box = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - box.left) / box.width) * W,
    y: ((event.clientY - box.top) / box.height) * H,
  };
}
for (const canvas of [canvasA, canvasB]) {
  canvas.addEventListener('pointermove', (event) => {
    state.cursor = panelCoords(canvas, event);
    state.ring.shown = false;
  });
  canvas.addEventListener('pointerleave', () => { state.cursor = null; });
  canvas.addEventListener('pointerdown', (event) => {
    const p = panelCoords(canvas, event);
    state.ring = { x: p.x, y: p.y, shown: false };
    markAt(p.x, p.y);
  });
}

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key.startsWith('arrow')) {
    event.preventDefault();
    const step = event.shiftKey ? 42 : 14;
    state.ring.shown = true;
    if (key === 'arrowleft') state.ring.x -= step;
    if (key === 'arrowright') state.ring.x += step;
    if (key === 'arrowup') state.ring.y -= step;
    if (key === 'arrowdown') state.ring.y += step;
    state.ring.x = Math.max(8, Math.min(W - 8, state.ring.x));
    state.ring.y = Math.max(8, Math.min(H - 8, state.ring.y));
  } else if (key === 'enter' || key === ' ') {
    if (state.ring.shown) { event.preventDefault(); markAt(state.ring.x, state.ring.y); }
  } else if (key === 'h') useHint();
  else if (key === 'p') togglePause();
  else if (key === 'r') { playClick(); startLevel(state.levelIndex, false); }
  else if (key === 'm') updateSoundButton();
  else if (['1', '2', '3', '4'].includes(key)) startLevel(Number(key) - 1, true);
});

function updateSoundButton() {
  const nowMuted = toggleMute();
  el('sound-button').innerHTML = nowMuted ? '🔇 <kbd>M</kbd>' : '🔊 <kbd>M</kbd>';
  if (!isMuted()) playClick();
}
el('hint-button').addEventListener('click', useHint);
el('pause-button').addEventListener('click', togglePause);
el('restart-button').addEventListener('click', () => { playClick(); startLevel(state.levelIndex, false); });
el('sound-button').addEventListener('click', updateSoundButton);

// ------------------------------------------------- screenshot presets
function applyShotPreset(name) {
  const presets = {
    cover: { level: 0, found: 3, score: 1250, time: 84, strikes: 1, msg: 'Found it — the big sail turned teal. 4 remaining.' },
    market: { level: 1, found: 3, score: 2380, time: 96, strikes: 0, msg: 'Combo ×2! Found: the big lantern turned gold. 5 to go.' },
    alpine: { level: 2, found: 4, score: 3710, time: 72, strikes: 1, hint: true, msg: 'Hint: watch the pulsing ring — something inside it changed. (−100)' },
    reef: { level: 3, found: 4, score: 5120, time: 118, strikes: 0, msg: 'Found it — the starfish turned purple. 6 remaining.' },
  };
  const preset = presets[name];
  if (!preset) return false;
  state.shotMode = true;
  startLevel(preset.level, true);
  state.completed = new Set(LEVELS.map((_, i) => i).filter((i) => i < preset.level));
  level().diffs.slice(0, preset.found).forEach((d) => state.found.add(d.id));
  state.score = preset.score;
  state.timeLeft = preset.time;
  state.strikes = preset.strikes;
  state.cursor = { x: 430, y: 300 };
  if (preset.hint) {
    state.hintsLeft -= 1;
    state.hintTarget = level().diffs.find((d) => d.id === 'sled');
    state.hintUntil = nowSeconds() + 9999;
  }
  setMessage(preset.msg, 'good');
  refreshHud();
  return true;
}

buildLevelSelect();
const params = new URLSearchParams(window.location.search);
if (!applyShotPreset(params.get('shot') || '')) {
  const startAt = Number(params.get('level') || 1);
  startLevel(Number.isFinite(startAt) ? startAt - 1 : 0, true);
}
refreshHud();
requestAnimationFrame(frame);
