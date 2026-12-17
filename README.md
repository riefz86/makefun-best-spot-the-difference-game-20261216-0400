# Twinlight — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/riefz86/makefun-best-spot-the-difference-game-20261216-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/riefz86/makefun-best-spot-the-difference-game-20261216-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

Four little hand-painted worlds, each with a sneaky twin. Study the
original, hunt the twin, and ring every difference before the clock
runs out.

## The four worlds

| Level | Scene | Differences | Clock |
| --- | --- | --- | --- |
| 1 | Harbor Dawn — lighthouse, sailboat, gulls | 7 | 2:00 |
| 2 | Night Market — lanterns, dumplings, one smug cat | 8 | 2:20 |
| 3 | Alpine Cabin — snowman, sled, a fox with secrets | 9 | 2:40 |
| 4 | Coral Reef — turtle, clam pearl, jellyfish | 10 | 3:00 |

## How to play

- Click a difference on **either** picture. A gold ring and a green
  check mark it on both panels, and the counter shows how many remain.
- Fast consecutive finds build a **combo** for bonus points; finishing
  early converts leftover seconds into score.
- A wrong click costs 5 seconds and a strike — three strikes and the
  twin escapes.
- **Hint** (`H`) pulses a ring around one unfound difference for −100
  points. The timer bar drains and turns red under 20 seconds.
- Keyboard: arrow keys move the magnifier ring (mirrored on both
  panels), `Enter` marks it, `1`–`4` jump between levels, `P` pauses,
  `R` restarts, `M` mutes the synth sound effects.

## Tech

Pure static files, no build step and no network: open `game/index.html`
in a desktop browser and play offline. Every scene is procedural canvas
art (`game/src/paint.js`), differences are declared in
`game/src/levels.js`, game logic lives in `game/src/game.js`, and all
sounds are WebAudio oscillators (`game/src/audio.js`). `main.ts` hands
the game in for the make.fun bounty, copying `game/` and
`screenshots/` to the output and writing the dossier.

## License

MIT — see [LICENSE](LICENSE).
