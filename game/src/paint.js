// Scene painters. Each draws one 600x450 picture; `twin` flips the hidden
// differences for the right-hand panel. Everything is procedural vector art,
// seeded so both panels share identical decoration except the differences.

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function circ(c, x, y, r, fill) { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); }
function ell(c, x, y, rx, ry, fill, rot = 0) { c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); c.fill(); }
function rect(c, x, y, w, h, fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
function rr(c, x, y, w, h, r, fill) {
  c.fillStyle = fill; c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); c.fill();
}
function poly(c, pts, fill) {
  c.fillStyle = fill; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); c.fill();
}
function line(c, x1, y1, x2, y2, stroke, w = 3) {
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
}
function grad(c, x, y, w, h, stops) {
  const g = c.createLinearGradient(x, y, x, y + h);
  for (const [at, col] of stops) g.addColorStop(at, col);
  c.fillStyle = g; c.fillRect(x, y, w, h);
}
function cloud(c, x, y, s, fill) {
  ell(c, x, y, 34 * s, 15 * s, fill); ell(c, x - 24 * s, y + 5 * s, 24 * s, 12 * s, fill);
  ell(c, x + 26 * s, y + 5 * s, 26 * s, 12 * s, fill); ell(c, x + 2 * s, y - 9 * s, 24 * s, 14 * s, fill);
}
function star(c, x, y, r, fill, rot = -Math.PI / 2) {
  c.fillStyle = fill; c.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = rot + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
  }
  c.closePath(); c.fill();
}
function pine(c, x, y, s, dark, light) {
  rect(c, x - 4 * s, y - 14 * s, 8 * s, 16 * s, '#6b4a2f');
  for (let i = 0; i < 3; i++) {
    const w = (44 - i * 11) * s, top = y - (78 - i * 22) * s, bot = y - (30 - i * 20) * s;
    poly(c, [[x - w / 2, bot], [x + w / 2, bot], [x, top]], i % 2 ? light : dark);
  }
}
function gull(c, x, y, s, stroke) {
  c.strokeStyle = stroke; c.lineWidth = 3 * s; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - 14 * s, y); c.quadraticCurveTo(x - 6 * s, y - 8 * s, x, y);
  c.quadraticCurveTo(x + 6 * s, y - 8 * s, x + 14 * s, y); c.stroke();
}
function sparkles(c, rand, n, x0, y0, x1, y1, fill, t) {
  for (let i = 0; i < n; i++) {
    const x = x0 + rand() * (x1 - x0), y = y0 + rand() * (y1 - y0);
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * 1.6 + i * 1.7));
    c.globalAlpha = tw; ell(c, x, y, 7 + rand() * 9, 2, fill);
  }
  c.globalAlpha = 1;
}

// ---------------------------------------------------------------- Harbor
function paintHarbor(c, twin, t) {
  const rand = rng(7101);
  grad(c, 0, 0, 600, 300, [[0, '#7ec8e8'], [0.55, '#bfe6f2'], [1, '#ffe3b3']]);
  circ(c, 508, 72, 34, '#ffd94d'); circ(c, 508, 72, 44, 'rgba(255,217,77,0.25)');
  cloud(c, 120, 58, 1, 'rgba(255,255,255,0.92)'); cloud(c, 330, 42, 0.8, 'rgba(255,255,255,0.85)');
  cloud(c, 452, 118, 0.65, 'rgba(255,255,255,0.8)');
  poly(c, [[0, 300], [90, 218], [180, 300]], '#8fb8c9');
  poly(c, [[130, 300], [250, 205], [370, 300]], '#7aa8bf');
  poly(c, [[400, 300], [510, 228], [600, 300]], '#8fb8c9');
  grad(c, 0, 292, 600, 158, [[0, '#3d9db8'], [1, '#1d6f8e']]);
  sparkles(c, rand, 42, 10, 306, 590, 420, '#cdeef7', t);
  // lighthouse on rocks
  ell(c, 92, 330, 74, 26, '#7d8590'); ell(c, 60, 318, 42, 20, '#939da8'); ell(c, 128, 322, 40, 18, '#6e7782');
  poly(c, [[72, 322], [80, 168], [104, 168], [112, 322]], '#f7f3e8');
  poly(c, [[76, 268], [108, 268], [110, 300], [74, 300]], '#e4574d');
  poly(c, [[79, 206], [105, 206], [106, 232], [78, 232]], twin ? '#1f9d8f' : '#e4574d');
  rect(c, 78, 150, 28, 20, '#33415e'); circ(c, 92, 160, 7, '#ffe98a');
  poly(c, [[72, 150], [112, 150], [92, 128]], '#33415e');
  rr(c, 86, 286, 12, 24, 5, '#5b4632');
  // cottages
  for (const [x, wall, roof] of [[150, '#f6d9a8', '#c65b4e'], [212, '#cfe8d8', '#4e7d6b']]) {
    rect(c, x, 282, 54, 44, wall);
    poly(c, [[x - 6, 284], [x + 60, 284], [x + 27, 256]], roof);
    rr(c, x + 20, 300, 14, 26, 3, '#6b4a2f');
  }
  rr(c, 166, 292, 20, 20, 3, twin ? '#3a4a63' : '#ffca55');
  line(c, 176, 292, 176, 312, '#8a6a3b', 2); line(c, 166, 302, 186, 302, '#8a6a3b', 2);
  rr(c, 224, 292, 18, 18, 3, '#ffca55');
  // sailboat
  const bob = Math.sin(t * 1.4) * 3;
  line(c, 352, 330 + bob, 352, 178 + bob, '#5b4632', 5);
  poly(c, [[358, 190 + bob], [358, 318 + bob], [414, 318 + bob]], twin ? '#1f9d8f' : '#fff6e0');
  poly(c, [[346, 200 + bob], [346, 318 + bob], [300, 318 + bob]], '#ffb35c');
  if (!twin) poly(c, [[352, 178 + bob], [352, 196 + bob], [378, 187 + bob]], '#e4574d');
  poly(c, [[292, 330 + bob], [424, 330 + bob], [398, 356 + bob], [314, 356 + bob]], '#8a5a3b');
  rect(c, 292, 324 + bob, 132, 9, '#6e452a');
  circ(c, 336, 342 + bob, 6, '#ffe98a'); circ(c, 366, 342 + bob, 6, '#ffe98a');
  // small boat + buoy
  poly(c, [[468, 318], [540, 318], [524, 338], [482, 338]], '#4e7d9b');
  rect(c, 492, 296, 26, 22, '#f2e3c2'); rect(c, 498, 301, 14, 11, '#7ec8e8');
  poly(c, [[462, 382], [494, 382], [478, 340]], twin ? '#ffc94d' : '#e4574d');
  rect(c, 468, 366, 20, 7, '#fff6e0'); circ(c, 478, 338, 5, '#33415e');
  // gulls (one leaves in the twin)
  gull(c, 150, 120, 1, '#4a6076'); gull(c, 268, 66, 0.8, '#4a6076');
  gull(c, 420, 96, 0.9, '#4a6076'); gull(c, 96, 96, 0.7, '#4a6076');
  if (!twin) gull(c, 214, 88, 1.1, '#33415e');
  // dock foreground
  rect(c, 0, 404, 600, 46, '#9a6b42');
  for (let x = 0; x < 600; x += 46) line(c, x, 404, x, 450, '#7d5433', 3);
  rect(c, 0, 404, 600, 7, '#b07f4f');
  for (const x of [36, 286, 540]) { rect(c, x, 372, 10, 36, '#6e452a'); circ(c, x + 5, 370, 8, '#ffe98a'); }
  rr(c, 420, 376, 34, 30, 4, '#c98d54'); line(c, 420, 391, 454, 391, '#a06c3c', 3);
  ell(c, 492, 392, 17, 15, '#a9713f'); rect(c, 476, 384, 32, 5, '#7d5433');
  star(c, 118, 398, 15, twin ? '#9b6dd6' : '#ff8c42', 0.4);
  circ(c, 118, 398, 4, '#ffe3b3');
  // bunting between lamp posts
  c.strokeStyle = 'rgba(51,65,94,0.7)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(41, 372); c.quadraticCurveTo(163, 402, 291, 372); c.stroke();
  const flagCols = ['#e4574d', '#ffc94d', '#1f9d8f', '#7ec8e8', '#ff8c42'];
  for (let i = 0; i < 7; i++) {
    const x = 66 + i * 34, y = 383 + Math.sin((i / 6) * Math.PI) * 9;
    poly(c, [[x, y], [x + 16, y + 1], [x + 8, y + 15]], flagCols[i % 5]);
  }
}

// ---------------------------------------------------------------- Market
function lantern(c, x, y, r, body, glow) {
  circ(c, x, y, r * 1.7, glow);
  ell(c, x, y, r * 0.82, r, body);
  c.strokeStyle = 'rgba(0,0,0,0.18)'; c.lineWidth = 2;
  for (const k of [-0.45, 0, 0.45]) {
    c.beginPath(); c.ellipse(x, y, Math.abs(r * 0.82 * (1 - Math.abs(k))), r, 0, 0, Math.PI * 2); c.stroke();
  }
  rect(c, x - r * 0.4, y - r - 5, r * 0.8, 6, '#8a6a3b');
  line(c, x, y + r, x, y + r + 14, '#e8b84b', 3);
}
function stall(c, x, awningA, awningB, counter) {
  rect(c, x, 250, 8, 130, '#5b4632'); rect(c, x + 142, 250, 8, 130, '#5b4632');
  for (let i = 0; i < 6; i++) {
    poly(c, [[x - 8 + i * 28, 252], [x + 20 + i * 28, 252], [x + 12 + i * 28, 214], [x - 2 + i * 28, 214]],
      i % 2 ? awningB : awningA);
  }
  rect(c, x - 4, 336, 158, 16, counter);
  rect(c, x + 2, 352, 146, 58, '#7a5636');
  for (let i = 0; i < 4; i++) line(c, x + 14 + i * 36, 356, x + 14 + i * 36, 406, '#64452a', 3);
}
function paintMarket(c, twin, t) {
  const rand = rng(4207);
  grad(c, 0, 0, 600, 450, [[0, '#1d2450'], [0.6, '#2c2a5e'], [1, '#3a2a52']]);
  circ(c, 548, 52, 24, '#f7ead0'); circ(c, 538, 46, 20, '#232a58');
  for (let i = 0; i < 46; i++) {
    const x = rand() * 600, y = rand() * 170;
    c.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t + i));
    circ(c, x, y, 1.6, '#fff3cf');
  }
  c.globalAlpha = 1;
  // building silhouettes + windows
  rect(c, 0, 130, 120, 280, '#252c58'); rect(c, 452, 118, 148, 292, '#222954');
  rect(c, 120, 168, 90, 242, '#2a3163'); rect(c, 392, 160, 70, 250, '#272e5f');
  for (let i = 0; i < 26; i++) {
    const x = 14 + rand() * 560, y = 140 + rand() * 110;
    if (x > 130 && x < 450 && y > 190) continue;
    rr(c, x, y, 13, 17, 2, rand() > 0.45 ? '#ffd98a' : '#39406e');
  }
  rr(c, 58, 186, 17, 21, 2, twin ? '#ffd98a' : '#39406e');
  // shop sign
  rr(c, 462, 78, 60, 54, 10, '#173f3a');
  c.strokeStyle = '#2ee6c8'; c.lineWidth = 3; c.strokeRect(466, 82, 52, 46);
  if (twin) star(c, 492, 105, 16, '#ffe98a');
  else { circ(c, 492, 105, 15, '#ffe98a'); circ(c, 500, 100, 13, '#173f3a'); }
  // string lights
  const bulbCols = ['#ffd94d', '#ff8c9e', '#2ee6c8', '#ffb35c', '#a8c8ff'];
  for (const [x0, x1, sag] of [[6, 300, 66], [300, 594, 60]]) {
    c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(x0, 58); c.quadraticCurveTo((x0 + x1) / 2, 58 + sag, x1, 58); c.stroke();
    for (let i = 1; i < 10; i++) {
      const u = i / 10;
      const x = x0 + (x1 - x0) * u;
      const y = 58 + 2 * sag * u * (1 - u) + 8;
      if (twin && x0 === 300 && i === 3) { circ(c, x, y, 4, '#4a4a66'); continue; }
      circ(c, x, y, 9, 'rgba(255,220,130,0.22)');
      circ(c, x, y, 5, bulbCols[i % 5]);
    }
  }
  // ground
  rect(c, 0, 408, 600, 42, '#241d42');
  for (let x = 8; x < 600; x += 42) ell(c, x, 428, 17, 6, '#2e2652');
  // stalls
  stall(c, 24, '#e4574d', '#fff1d6', '#a9713f');
  stall(c, 228, twin ? '#d65b9e' : '#1f9d8f', '#fff1d6', '#a9713f');
  stall(c, 432, '#5b7fd6', '#fff1d6', '#a9713f');
  // left stall: steamer baskets + dumplings
  for (let i = 0; i < 3; i++) ell(c, 196, 352 - i * 13, 34, 11, i % 2 ? '#d9b078' : '#c9a05e');
  ell(c, 196, 322, 34, 10, '#e8c88f');
  const dumpling = (x, y) => { ell(c, x, y, 11, 8, '#fff6e0'); ell(c, x, y - 5, 5, 4, '#ffe3b3'); };
  dumpling(178, 338); dumpling(214, 338);
  if (!twin) dumpling(196, 330);
  circ(c, 66, 322, 13, '#ff8c42'); circ(c, 92, 326, 11, '#ffc94d'); circ(c, 52, 330, 10, '#e4574d');
  // middle stall: jars
  const jar = (x, fill) => { rr(c, x - 13, 306, 26, 32, 6, 'rgba(200,230,240,0.85)'); rr(c, x - 10, 316, 20, 19, 4, fill); rect(c, x - 14, 300, 28, 8, '#8a6a3b'); };
  jar(268, '#e4574d'); jar(308, '#ffc94d'); jar(352, twin ? '#ff8c42' : '#58b368');
  // right stall: bowls + teapot
  ell(c, 478, 330, 20, 10, '#7ec8e8'); ell(c, 478, 326, 20, 7, '#fff6e0');
  ell(c, 530, 322, 17, 14, '#2ee6c8'); circ(c, 530, 306, 5, '#173f3a');
  line(c, 544, 318, 560, 310, '#2ee6c8', 5);
  // lanterns
  lantern(c, 104, 128, 30, twin ? '#ffc94d' : '#e4574d', 'rgba(255,150,90,0.20)');
  lantern(c, 232, 168, 19, '#ff8c9e', 'rgba(255,140,158,0.16)');
  lantern(c, 404, 164, 21, '#2ee6c8', 'rgba(46,230,200,0.15)');
  lantern(c, 556, 196, 17, '#ffb35c', 'rgba(255,179,92,0.16)');
  // cat on a crate
  rr(c, 428, 384, 62, 34, 4, '#8a5a3b'); line(c, 428, 401, 490, 401, '#6e452a', 3);
  ell(c, 462, 366, 24, 17, '#3a3f5e');
  circ(c, 446, 348, 14, '#3a3f5e');
  poly(c, [[436, 340], [438, 326], [448, 336]], '#3a3f5e');
  poly(c, [[450, 336], [460, 326], [462, 340]], '#3a3f5e');
  circ(c, 441, 348, 2.4, '#ffe98a'); circ(c, 452, 348, 2.4, '#ffe98a');
  c.strokeStyle = '#3a3f5e'; c.lineWidth = 7; c.lineCap = 'round';
  c.beginPath(); c.moveTo(484, 372); c.quadraticCurveTo(504, 356, 498, 334); c.stroke();
  const bow = twin ? '#5b7fd6' : '#e4574d';
  poly(c, [[462, 352], [448, 344], [448, 360]], bow);
  poly(c, [[462, 352], [476, 344], [476, 360]], bow);
  circ(c, 462, 352, 4, '#fff1d6');
  // paper umbrella + stools
  poly(c, [[96, 268], [150, 268], [123, 238]], '#d65b9e');
  line(c, 123, 268, 123, 330, '#5b4632', 4);
  for (const x of [150, 392]) { ell(c, x, 414, 18, 7, '#c65b4e'); rect(c, x - 3, 414, 6, 16, '#8a4a3b'); }
}

// ---------------------------------------------------------------- Alpine
function paintAlpine(c, twin, t) {
  const rand = rng(9103);
  grad(c, 0, 0, 600, 450, [[0, '#2b3a6e'], [0.55, '#6e7fb8'], [1, '#d9c8e8']]);
  circ(c, 84, 68, 27, '#f7ead0');
  if (twin) circ(c, 98, 60, 23, '#37457c');
  circ(c, 76, 60, 5, 'rgba(190,175,150,0.5)'); circ(c, 92, 78, 4, 'rgba(190,175,150,0.5)');
  for (let i = 0; i < 40; i++) {
    c.globalAlpha = 0.3 + 0.7 * Math.abs(Math.sin(t * 0.9 + i * 2.1));
    circ(c, rand() * 600, rand() * 150, 1.7, '#ffffff');
  }
  c.globalAlpha = 1;
  poly(c, [[-20, 320], [130, 130], [280, 320]], '#5e72a8');
  poly(c, [[130, 130], [96, 182], [118, 172], [138, 190], [158, 170], [168, 184]], '#f4f7ff');
  poly(c, [[330, 320], [480, 110], [620, 320]], '#54679c');
  poly(c, [[480, 110], [442, 168], [466, 156], [486, 176], [506, 154], [520, 170]], '#f4f7ff');
  poly(c, [[170, 320], [300, 185], [430, 320]], '#6d81b4');
  poly(c, [[300, 185], [272, 224], [292, 214], [306, 230], [322, 212], [332, 226]], '#eef3ff');
  grad(c, 0, 308, 600, 142, [[0, '#eef3ff'], [1, '#c9d8f2']]);
  ell(c, 120, 428, 190, 34, '#e2ebfc'); ell(c, 500, 436, 200, 30, '#dbe7fb');
  sparkles(c, rand, 26, 8, 330, 592, 442, '#ffffff', t);
  // background pines
  for (const [x, s] of [[36, 1], [70, 0.75], [176, 0.8], [556, 0.9], [424, 0.7]]) {
    pine(c, x, 336, s, '#2e5d4f', '#3a7263');
  }
  // cabin
  rect(c, 222, 252, 156, 96, '#8a5a3b');
  for (let y = 266; y < 348; y += 16) line(c, 222, y, 378, y, '#744a2e', 3);
  poly(c, [[206, 256], [394, 256], [300, 196]], '#6e452a');
  poly(c, [[206, 256], [394, 256], [382, 240], [300, 190], [218, 240]], '#f4f7ff');
  rect(c, 356, 176, 26, 52, '#7d8590'); rect(c, 352, 170, 34, 10, '#f4f7ff');
  // chimney smoke (extra puff in the twin)
  const puff = (x, y, r) => { circ(c, x, y, r, 'rgba(244,247,255,0.9)'); circ(c, x + r * 0.7, y + 3, r * 0.7, 'rgba(244,247,255,0.8)'); };
  puff(376, 148, 13); puff(392, 124, 16); puff(414, 100, 19);
  if (twin) puff(392, 96, 15);
  // icicles under the eave (one grows in the twin)
  for (let i = 0; i < 8; i++) {
    const x = 222 + i * 22;
    const len = twin && i === 0 ? 34 : 13 + (i % 3) * 4;
    poly(c, [[x, 254], [x + 7, 254], [x + 3.5, 254 + len]], 'rgba(190,225,250,0.95)');
  }
  // door + windows
  rr(c, 330, 288, 34, 60, 6, '#5b3a22'); circ(c, 356, 320, 3.5, '#ffc94d');
  star(c, 347, 302, 8, '#2ee6c8');
  rr(c, 240, 282, 30, 30, 4, '#ffca55'); line(c, 255, 282, 255, 312, '#8a6a3b', 3);
  rr(c, 282, 282, 32, 32, 4, '#ffca55');
  poly(c, [[282, 282], [298, 282], [290, 314], [282, 314]], twin ? '#5b7fd6' : '#c65b4e');
  poly(c, [[314, 282], [298, 282], [306, 314], [314, 314]], twin ? '#5b7fd6' : '#c65b4e');
  line(c, 298, 282, 298, 314, '#8a6a3b', 2);
  // wood pile + lantern by the door
  for (let i = 0; i < 6; i++) { circ(c, 392 + (i % 3) * 17, 336 - Math.floor(i / 3) * 15, 8, '#a9713f'); circ(c, 392 + (i % 3) * 17, 336 - Math.floor(i / 3) * 15, 3.5, '#d9b078'); }
  line(c, 322, 262, 322, 278, '#33415e', 3); rr(c, 314, 278, 16, 20, 4, '#33415e'); circ(c, 322, 288, 5, '#ffe98a');
  // snowman
  circ(c, 118, 384, 30, '#ffffff'); circ(c, 118, 340, 22, '#ffffff'); circ(c, 118, 308, 16, '#ffffff');
  ell(c, 118, 414, 38, 8, 'rgba(160,185,225,0.55)');
  rect(c, 96, 296, 44, 8, twin ? '#1f9d8f' : '#c65b4e');
  rr(c, 104, 272, 28, 26, 4, twin ? '#1f9d8f' : '#c65b4e');
  circ(c, 112, 306, 2.6, '#2b2b3a'); circ(c, 124, 306, 2.6, '#2b2b3a');
  poly(c, [[118, 310], [140, 314], [118, 317]], '#ff8c42');
  ell(c, 118, 326, 17, 6, '#ffc94d'); rect(c, 128, 326, 9, 24, '#ffc94d');
  circ(c, 118, 356, 3.4, '#2b2b3a'); circ(c, 118, 374, 3.4, '#2b2b3a');
  if (!twin) circ(c, 118, 392, 3.4, '#2b2b3a');
  line(c, 98, 340, 70, 322, '#6b4a2f', 4); line(c, 138, 340, 166, 324, '#6b4a2f', 4);
  // tall pine with (or without) its star
  pine(c, 508, 352, 1.9, '#26503f', '#33705a');
  for (const [x, y, col] of [[492, 282, '#e4574d'], [522, 300, '#ffc94d'], [500, 322, '#7ec8e8'], [516, 262, '#ff8c9e']]) circ(c, x, y, 5, col);
  if (!twin) star(c, 508, 196, 15, '#ffd94d');
  // sled
  const sledCol = twin ? '#5b7fd6' : '#c65b4e';
  poly(c, [[398, 392], [478, 392], [466, 406], [404, 406]], sledCol);
  for (let i = 0; i < 4; i++) line(c, 412 + i * 17, 393, 408 + i * 17, 405, 'rgba(255,255,255,0.55)', 4);
  c.strokeStyle = '#8a6a3b'; c.lineWidth = 5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(396, 416); c.lineTo(478, 416); c.quadraticCurveTo(496, 416, 494, 400); c.stroke();
  line(c, 412, 406, 412, 416, '#8a6a3b', 5); line(c, 458, 406, 458, 416, '#8a6a3b', 5);
  rr(c, 420, 368, 34, 24, 6, '#2ee6c8'); line(c, 437, 368, 437, 392, '#159a83', 4);
  // fox
  ell(c, 540, 398, 26, 15, '#e8763a');
  circ(c, 516, 384, 13, '#e8763a');
  poly(c, [[506, 376], [504, 362], [514, 372]], '#e8763a');
  poly(c, [[518, 372], [526, 360], [528, 375]], '#e8763a');
  ell(c, 508, 390, 8, 6, '#fff3e0'); circ(c, 512, 382, 2.4, '#2b2b3a');
  ell(c, 570, 392, 20, 11, '#e8763a', -0.5);
  ell(c, 584, 384, 10, 7, twin ? '#e8763a' : '#fff3e0', -0.5);
  rect(c, 524, 406, 6, 14, '#c65b2e'); rect(c, 550, 406, 6, 14, '#c65b2e');
  // fence + footprints
  for (let x = 160; x <= 232; x += 24) { rect(c, x, 372, 7, 34, '#8a6a4a'); rect(c, x - 2, 368, 11, 7, '#f4f7ff'); }
  line(c, 158, 384, 242, 384, '#8a6a4a', 5);
  for (let i = 0; i < 5; i++) ell(c, 300 + i * 26, 404 + (i % 2) * 12, 8, 4, 'rgba(150,175,220,0.6)', 0.4);
}

// ---------------------------------------------------------------- Reef
function fish(c, x, y, s, body, fin, flip = 1) {
  ell(c, x, y, 22 * s, 12 * s, body);
  poly(c, [[x - 20 * s * flip, y], [x - 34 * s * flip, y - 11 * s], [x - 34 * s * flip, y + 11 * s]], fin);
  poly(c, [[x - 2 * s, y - 10 * s], [x + 8 * s, y - 18 * s], [x + 12 * s, y - 8 * s]], fin);
  circ(c, x + 13 * s * flip, y - 3 * s, 2.6 * s, '#17303a');
}
function coralBranch(c, x, y, s, col) {
  c.strokeStyle = col; c.lineCap = 'round';
  const branch = (bx, by, ang, len, w) => {
    const ex = bx + Math.cos(ang) * len, ey = by + Math.sin(ang) * len;
    c.lineWidth = w; c.beginPath(); c.moveTo(bx, by); c.lineTo(ex, ey); c.stroke();
    circ(c, ex, ey, w * 0.62, col);
    if (len > 16 * s) { branch(ex, ey, ang - 0.55, len * 0.68, w * 0.72); branch(ex, ey, ang + 0.5, len * 0.62, w * 0.72); }
  };
  branch(x, y, -Math.PI / 2, 34 * s, 9 * s);
}
function paintReef(c, twin, t) {
  const rand = rng(3307);
  grad(c, 0, 0, 600, 450, [[0, '#2a9db8'], [0.55, '#17708f'], [1, '#0d4a68']]);
  for (let i = 0; i < 5; i++) {
    poly(c, [[60 + i * 120, 0], [110 + i * 120, 0], [60 + i * 120, 300], [10 + i * 120, 300]], 'rgba(190,240,250,0.10)');
  }
  for (let i = 0; i < 60; i++) {
    c.globalAlpha = 0.25 + 0.5 * rand();
    circ(c, rand() * 600, rand() * 400, 1.6, '#dff6fb');
  }
  c.globalAlpha = 1;
  // distant rock silhouettes
  ell(c, 60, 420, 150, 70, '#0f5a76'); ell(c, 560, 426, 160, 76, '#0f5a76');
  grad(c, 0, 392, 600, 58, [[0, '#e8d8a8'], [1, '#cbb27e']]);
  ell(c, 300, 404, 330, 26, '#f0e0b4');
  for (let i = 0; i < 30; i++) ell(c, rand() * 600, 404 + rand() * 40, 4 + rand() * 6, 2, 'rgba(160,130,80,0.5)');
  // school of small fish (one turns orange)
  const school = [[196, 74], [238, 88], [282, 70], [218, 108], [268, 112], [312, 96]];
  school.forEach(([x, y], i) => {
    const orange = twin && i === 1;
    fish(c, x, y + Math.sin(t * 2 + i) * 2, 0.62, orange ? '#ff8c42' : '#a8d8ea', orange ? '#e8763a' : '#6db3cc');
  });
  // clownfish by its anemone
  ell(c, 128, 196, 44, 20, '#d65b9e');
  for (let i = 0; i < 9; i++) {
    const x = 96 + i * 8;
    c.strokeStyle = '#ef8fc0'; c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x, 196); c.quadraticCurveTo(x + Math.sin(t * 3 + i) * 5, 172, x + Math.sin(t * 3 + i) * 8, 158); c.stroke();
    circ(c, x + Math.sin(t * 3 + i) * 8, 156, 4, '#ffd3e8');
  }
  fish(c, 148, 138, 1.15, '#ff8c42', '#e8763a');
  ell(c, 158, 138, 6, 13, '#ffffff');
  if (!twin) ell(c, 138, 138, 5, 11, '#ffffff');
  // turtle
  const ty = 186 + Math.sin(t * 1.2) * 4;
  ell(c, 252, ty + 26, 20, 10, '#58b368', 0.7); ell(c, 338, ty + 26, 20, 10, '#58b368', -0.7);
  ell(c, 296, ty, 56, 38, '#3f9d63');
  ell(c, 296, ty - 4, 46, 30, '#58b368');
  for (const [x, y, r] of [[272, -14, 11], [302, -20, 13], [326, -8, 10], [288, 6, 10], [316, 10, 9]]) {
    ell(c, 296 + x - 296, ty + y, r, r * 0.8, '#2e7d4f');
  }
  if (twin) ell(c, 296, ty - 2, 12, 9, '#1f5c3a');
  circ(c, 360, ty - 8, 15, '#58b368'); circ(c, 365, ty - 12, 2.8, '#17303a');
  ell(c, 368, ty - 2, 6, 4, '#7cc98f');
  // jellyfish
  const jy = 106 + Math.sin(t * 1.5) * 5;
  const jellyCol = twin ? '#3ec6d8' : '#ef8fc0';
  c.fillStyle = jellyCol; c.beginPath(); c.arc(428, jy, 30, Math.PI, 0); c.closePath(); c.fill();
  ell(c, 428, jy, 30, 8, jellyCol);
  circ(c, 416, jy - 16, 5, 'rgba(255,255,255,0.55)'); circ(c, 438, jy - 10, 4, 'rgba(255,255,255,0.45)');
  c.strokeStyle = jellyCol; c.lineWidth = 4; c.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const x = 406 + i * 11;
    c.beginPath(); c.moveTo(x, jy + 6);
    c.quadraticCurveTo(x + Math.sin(t * 3 + i * 1.4) * 7, jy + 30, x + Math.cos(t * 3 + i) * 6, jy + 52);
    c.stroke();
  }
  // bubbles (one extra in the twin)
  const bubble = (x, y, r) => {
    c.strokeStyle = 'rgba(220,245,252,0.9)'; c.lineWidth = 2;
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.stroke();
    circ(c, x - r * 0.35, y - r * 0.35, r * 0.22, 'rgba(255,255,255,0.85)');
  };
  bubble(508, 170, 8); bubble(520, 146, 6); bubble(500, 128, 5); bubble(70, 90, 7); bubble(84, 66, 5);
  if (twin) bubble(524, 118, 11);
  // seahorse
  const shCol = twin ? '#ef8fc0' : '#ffc94d';
  c.strokeStyle = shCol; c.lineWidth = 13; c.lineCap = 'round';
  c.beginPath(); c.moveTo(362, 272); c.quadraticCurveTo(382, 300, 366, 326);
  c.quadraticCurveTo(354, 344, 368, 350); c.stroke();
  ell(c, 362, 264, 13, 11, shCol);
  line(c, 372, 266, 390, 270, shCol, 7);
  circ(c, 364, 260, 2.6, '#17303a');
  poly(c, [[352, 254], [346, 240], [358, 248]], '#ff8c42');
  ell(c, 348, 296, 12, 7, 'rgba(255,180,90,0.8)', -0.6);
  ell(c, 374, 306, 13, 16, 'rgba(255,255,255,0.28)');
  // corals + seaweed
  coralBranch(c, 198, 402, 1.15, '#ff7d6b');
  coralBranch(c, 240, 406, 0.8, '#ffb35c');
  coralBranch(c, 120, 410, 0.7, '#d65b9e');
  if (twin) { star(c, 198, 348, 13, '#ffe98a'); circ(c, 198, 348, 4.5, '#ff8c42'); }
  const weed = (x, h, col, leaves) => {
    c.strokeStyle = col; c.lineWidth = 7; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x, 420);
    c.quadraticCurveTo(x + Math.sin(t * 1.8 + x) * 10, 420 - h / 2, x + Math.sin(t * 1.8 + x + 1) * 14, 420 - h);
    c.stroke();
    for (let i = 0; i < leaves; i++) {
      const y = 404 - i * (h / (leaves + 1));
      ell(c, x + (i % 2 ? 13 : -13), y, 13, 5, col, i % 2 ? -0.6 : 0.6);
    }
  };
  weed(40, 130, '#2e9d6b', 4); weed(66, 96, '#3fbf82', 3);
  weed(548, 118, '#2e9d6b', twin ? 5 : 4); weed(574, 84, '#3fbf82', 3);
  // clam with (or without) its pearl
  ell(c, 472, 392, 44, 18, '#8a6dd6');
  c.fillStyle = '#a88fe0'; c.beginPath(); c.ellipse(472, 386, 44, 26, 0, Math.PI, Math.PI * 2); c.closePath(); c.fill();
  for (let i = 0; i < 5; i++) line(c, 472, 388, 438 + i * 17, 366, 'rgba(90,60,150,0.55)', 3);
  ell(c, 472, 388, 36, 12, '#e8ddff');
  if (!twin) { circ(c, 472, 374, 13, '#ffffff'); circ(c, 467, 369, 4, '#ffe3f2'); }
  // starfish + shells on the sand
  star(c, 92, 388, 19, twin ? '#9b6dd6' : '#ff8c42', 0.3);
  circ(c, 92, 388, 5, '#ffe3b3');
  for (const [x, y, col] of [[300, 420, '#ffd3e8'], [392, 428, '#fff1d6'], [170, 428, '#ffc9a8']]) {
    ell(c, x, y, 13, 9, col);
    for (let i = -1; i <= 1; i++) line(c, x, y + 7, x + i * 8, y - 7, 'rgba(180,120,90,0.6)', 2);
  }
  fish(c, 500, 252, 0.9, '#ffd94d', '#f0a832', -1);
  fish(c, 96, 262, 0.8, '#a88fe0', '#7d5fc0');
}

export const PAINTERS = {
  harbor: paintHarbor,
  market: paintMarket,
  alpine: paintAlpine,
  reef: paintReef,
};

export function paintScene(ctx, levelId, twin, timeSeconds) {
  const painter = PAINTERS[levelId] || paintHarbor;
  ctx.clearRect(0, 0, 600, 450);
  painter(ctx, twin, timeSeconds);
}
