# Gobble Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/tutumao-5/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/tutumao-5/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

> **Start here — sign up with my referral link:** [https://make.fun/r/h0gjmsm5](https://make.fun/r/h0gjmsm5)
>
> Referral code: `h0gjmsm5`

**Gobble Escape** is an original turkey-escape runner that runs entirely in the browser — no build step, no assets, no network. Thanksgiving is tonight and you are the main course: run 1,500 metres from the farmyard, through the barn and the kitchen, to the forest gate — while the farmer chases you down.

- **Four stages, one escape:** Farmyard → Barn → Kitchen → Forest Gate, each faster and meaner than the last; reaching the gate means freedom, with a bonus for every life you kept
- **A farmer who hunts:** every stumble lets him close in — the gap bar shows how far behind he is, and at 0% he catches you; run clean and he falls back
- **Real escape decisions:** jump fences, hay bales and the kitchen oven (double jump for the tall ones), slide under low branches, drift left and right to dodge falling carving knives, and grab corn mid-stride
- **Score with a reason to run again:** distance points, corn (+10), rare golden feathers (+50), dodge bonuses, best score kept between visits
- **Hand-drawn autumn look:** dusk sky, farmhouse and barn, a tiled kitchen with the oven roaring, a fanned-tail turkey and a red-faced farmer shouting "COME BACK HERE!"
- Synthesised WebAudio gobbles, jump boings, corn chimes, farmer shouts and a plucky banjo loop — zero audio files
- Deterministic seeded runs (`?seed=N`) and staged screenshot scenes (`?shot=title|play|kitchen|escaped`)

## Controls

| Key | Action |
| --- | --- |
| ← → / A D | Run left / right |
| Space / ↑ / W / click | Jump (press again mid-air for a double jump) |
| ↓ / S | Slide under low branches |
| P | Pause |
| M | Mute |
| R | Restart |

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or serve the `game/` folder with any static file server and open `game/index.html`. It plays fully offline.

## Layout

- `game/` — the game itself: plain static files (`index.html` + ES modules under `src/`), loads fully offline
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json` via the vendored make.fun library
- `screenshots/` — real browser renders of the game (first by name is the cover)
- `vendor/makefun-game.ts` — the kit's dossier library, unmodified

MIT licensed (see `LICENSE`).

---

<sub>Entered on [make.fun](https://make.fun/?ref=h0gjmsm5&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
