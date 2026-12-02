[![Sunnyplot Garden](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![Rank](https://make.fun/badge/best-gardening-game-20261201-2200/dunz72/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![Reward](https://make.fun/badge/best-gardening-game-20261201-2200/dunz72/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

# Sunnyplot Garden

A pocket gardening game for [make.fun's best gardening game bounty](https://make.fun/bounty/best-gardening-game-20261201-2200): plant seeds in twelve beds, water them before the day ends, and harvest when they are ripe — across three seven-day seasons (Spring, Summer, Autumn) in 21 days.

- **Four crops on four clocks:** Radish (2 days, cheap and fast), Lettuce (3 days), Tomato (4 days, pays +50% in Summer), Pumpkin (6 days, rich, pays +50% in Autumn).
- **Water and soil carry between days:** a crop only grows overnight when its bed was watered; harvesting spends one fertility, which an empty watered bed slowly regains. Rain waters every bed for free.
- **Goal:** earn 150 coins by the end of Autumn to become a Master Gardener.

## Play

Serve it locally and open http://localhost:8080:

```sh
node serve.ts
```

Mouse to plant, water and harvest — keys 1-3 pick tools, 4-7 pick seeds, Space ends the day. No network requests; all files are local.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library. Screenshots are real renders of the game itself, staged with `?shot=cover|plant|harvest|season&seed=7` (see `shots.json`).
