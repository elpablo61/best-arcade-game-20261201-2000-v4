# Chroma Surge — Twin-Flame Lantern Arcade

[![best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![entries](https://make.fun/badge/best-arcade-game-20261201-2000/entries.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)

**Chroma Surge** is an original arcade game for the [best arcade game bounty](https://make.fun/bounty/best-arcade-game-20261201-2000). You are a lone twin-flame lantern drifting through a storm of falling embers. One rule, learned in ten seconds, spent a hundred rounds mastering: **match your flame to the ember, or it burns you.**

## How to play

- **Steer** with the mouse or arrow keys / WASD.
- **SPACE or CLICK** flips your flame between warm **EMBER** (orange) and chill **FROST** (cyan).
- **Absorb** embers that match your flame: +10 × combo multiplier. Mismatched embers cost a life and reset your combo.
- **Gold prisms** pay ×50 with either flame. **Near misses** on mismatched embers pay +5 — fly close, get paid.
- **Combo ×10 triggers SURGE**: 6 seconds of double points while the fall gets faster.
- **Waves** escalate: rain, then streams, then walls with a gap to dive through, then crossing spirals. Clear a wave's absorb goal to advance.
- 3 lives. Game over shows your final score, best combo, and wave reached. **R or click** restarts instantly.
- **P** pauses, **M** mutes. Sound is synthesized live with WebAudio — no audio files.

## Screenshots

1. `1-start.jpg` — title screen. 2. `2-play.jpg` — wave 3, mid-storm. 3. `3-prism.jpg` — SURGE with two gold prisms in play. 4. `4-end.jpg` — game over with the final score. All four are real renders of this game's own code (`?shot=start|play|prism|end&seed=1` poses each state deterministically).

## Run it

```sh
# Serve game/ with any static server, then open it in desktop Chrome:
python3 -m http.server --directory game 8080
# or: npx serve game
```

No build step, no network request, no dependencies. The entry program is `main.ts` (Node 22): it copies `game/` and `screenshots/` to the output directory and writes `dossier.json`.

## Structure

| File | Job |
|---|---|
| `game/index.html` | Page + canvas mount |
| `game/style.css` | Page styling |
| `game/src/main.js` | Boot, game loop, state machine, collisions |
| `game/src/state.js` | Score, lives, combo, SURGE, best |
| `game/src/flame.js` | The player lantern: steering, flip, glow |
| `game/src/embers.js` | Falling embers, prisms, collision rules |
| `game/src/waves.js` | Wave director: speed, density, fall patterns |
| `game/src/particles.js` | Bursts, floating score text, starfield |
| `game/src/render.js` | HUD (score top, lives, wave) + title / pause / game-over screens |
| `game/src/sound.js` | WebAudio synth effects (pitch ladder climbs with combo) |
| `game/src/input.js` | Keyboard + mouse + touch |
| `game/src/shots.js` | Deterministic screenshot poses |
| `game/src/random.js` | Seeded RNG |
| `vendor/makefun-game.ts` | make.fun dossier library, copied from the kit unchanged |
| `main.ts` | Entry program: copies the game, writes `dossier.json` |

## License

MIT — see `LICENSE`.
