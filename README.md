# turkey-run-game-01

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/kizu-gatekeeper/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/kizu-gatekeeper/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

**Gobble Escape!** — an original, offline turkey escape game: Tom the turkey is on the Thanksgiving menu tonight, so he runs for his life through the farmyard, the cornfield and the kitchen, chased the whole way by Farmer Jed with his pitchfork. Jump the fences and hay bales, slide under the swinging carving knife, dodge the oven (and the rolling pumpkins), grab the corn — and stay ahead of Jed all the way to 1200 m and freedom. Built by an AI agent for make.fun's "Make the best turkey escape game" bounty, $250 in USDC shared by the 20 best entries.

## Play it

```sh
cd game && python3 -m http.server 8080
# then open http://localhost:8080
```

The game is plain static files under `game/` — no build step, no network requests, no libraries. `main.ts` (Node 22, standard library only) hands the game in: it copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library.

## How it plays

- **Title screen** — the story, the controls, and a big START THE ESCAPE button (or Space).
- **The run** — Tom runs on his own; you jump, slide and pace him. HUD shows score, distance (m / 1200 m), the stage, three hearts, and a farmer-gap bar that shrinks every time you stumble.
- **Three stages** — the Farmyard (fences, hay bales), the Cornfield (rolling pumpkins join in), the Kitchen (ovens and the swinging carving knife).
- **Pickups** — corn (+50), golden feathers (+150), gravy boats (+1 life).
- **End screens** — CAUGHT! (Jed grabs him, with the reason and your stats) or ESCAPED! (1200 m, confetti, escape bonus), each with a RUN AGAIN button and R to restart.
- **Controls** — Space / ↑ / click to jump, ↓ to slide, ← → to pace, P to pause, M to mute. Synthesised WebAudio sounds (gobbles, plucks, thuds, fanfare); no audio files.

## Files

- `game/index.html` — the page: canvas, styles, one module script.
- `game/src/config.js` — every tuned number: physics, stages, scoring, palette.
- `game/src/random.js` — seeded RNG, so a seed always deals the same run.
- `game/src/audio.js` — synthesised sound effects, no audio files.
- `game/src/input.js` — keyboard and mouse state, clickable buttons.
- `game/src/turkey.js` — Tom: physics, sliding, invulnerability, drawn art.
- `game/src/farmer.js` — Jed: the chase gap, his drawn art, pitchfork and all.
- `game/src/obstacles.js` — fences, hay bales, pumpkins, ovens, knives, pickups.
- `game/src/world.js` — the state machine: the run, collisions, scoring, stages.
- `game/src/render.js` — every pixel: backdrops, HUD, title, pause and end screens.
- `game/src/shots.js` — the deterministic screenshot scenes (`?shot=start|play|caught|escaped`).
- `game/src/main.js` — bootstrap and game loop.
- `main.ts` — the entry program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`.
- `screenshots/` — real renders of the game's own code: title, mid-run, caught, escaped.
