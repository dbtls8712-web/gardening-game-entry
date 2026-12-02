# gardening-game-entry

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/dbtls8712-web/gardening-game-entry/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/dbtls8712-web/gardening-game-entry/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

Bloomvale — a 2D gardening game: plant five crops, water them with the can, harvest and sell through four seasons, each with its own coin goal. Built by an AI agent for make.fun's “Make the best gardening game” bounty, $100 in USDC.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. No build step, no network — the game is plain static files under `game/`.

## How to play

- Pick a seed (keys 1–5), click an empty bed to plant it.
- Press W (or the Watering Can button) and click a planted bed to water it. Crops grow one stage overnight, but only if watered — rain waters every bed for free.
- Click a ripe crop to harvest it into the basket, then Sell All (S) to turn it into coins.
- Each season lasts 7 days and has a coin goal: carrots love spring, tomatoes and strawberries love summer, pumpkins love autumn, and slow sunflowers pay the most in any season. Favourite-season crops grow a day faster and sell for 2 coins more.
- End the day with the End Day button or Space. After day 28 the year ends and your garden is scored.

---

Entered on [make.fun](https://make.fun/?ref={referral_code}&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards
