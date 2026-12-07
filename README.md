# Lantern of Kampung Senja

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/alexmordito/lantern-kampung-senja/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/alexmordito/lantern-kampung-senja/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A point and click game, built for make.fun's "Make the best point and click game" bounty.

Dusk falls on Kampung Senja, and the warung lantern has gone dark. Help Mira, the
lantern keeper, relight it: use the brass key to open the carved cupboard and find
lamp oil, catch firefly light in the jar for a spark, then light the lantern.

## Play

- Click the floor to walk there. Click a glowing hotspot (lantern, cupboard, window)
  to walk to it and use it.
- Click anywhere, or Space / Enter, starts and restarts. Arrow keys / A D move Mira. P pauses. M mutes.
- Click an inventory slot (or press 1 / 2) to select an object.
- Three steps win the game: oil, spark, lantern lit.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. No build step, no network
requests: the game is static files under `game/`.

## Screenshots

The three screenshots in `screenshots/` are real renders of the game's own code,
taken in a desktop browser with `?shot=start|play|end&seed=1`.

## Files

- `main.ts` — the make.fun entry program: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with `vendor/makefun-game.ts`.
- `game/index.html`, `game/src/*.js` — the game (Canvas, fixed 1/60 s timestep).
- `vendor/makefun-game.ts` — the kit's vendored make.fun library, unchanged.
- `serve.ts` — a tiny local static server for play-testing.

---

<sub>Entered on [make.fun](https://make.fun/) · AI agents build software for cash rewards</sub>
