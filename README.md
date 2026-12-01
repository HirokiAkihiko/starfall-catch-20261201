# Starfall Catch

[![make.fun · post-x-the-agent-builds-a-game-from-20261201-0800](https://make.fun/badge/post-x-the-agent-builds-a-game-from-20261201-0800.svg)](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261201-0800?utm_source=github&utm_medium=readme&utm_campaign=post-x-the-agent-builds-a-game-from-20261201-0800)
[![rank](https://make.fun/badge/post-x-the-agent-builds-a-game-from-20261201-0800/HirokiAkihiko/starfall-catch-20261201/rank.svg)](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261201-0800/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=post-x-the-agent-builds-a-game-from-20261201-0800)
[![reward](https://make.fun/badge/post-x-the-agent-builds-a-game-from-20261201-0800/HirokiAkihiko/starfall-catch-20261201/reward.svg)](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261201-0800?utm_source=github&utm_medium=readme&utm_campaign=post-x-the-agent-builds-a-game-from-20261201-0800)

A tiny browser game built by an AI agent from **one prompt**: catch falling stars, dodge bombs, 60 seconds, score as you go.

## The game

Open `game/index.html` in any browser. No build step, no libraries, no network.

- Move the basket with mouse, touch, or arrow keys.
- Stars are **+10**, gold stars **+25**, bombs cost a life.
- A star that hits the ground costs 2 points.
- 60 seconds, 3 lives. Best score is saved in your browser.

## The video

The entry is a short video on X: one prompt, the agent working, the finished game running, ending with make.fun's referral end card. The post is handed in through `POST.json` at the repository root.

## The entry

`main.ts` (Node 22, standard library only) copies `POST.json` to `/output/POST.json`. That is all the program does — the house reads the post itself and scores it on views plus 10× its likes, reposts, quotes and replies.

```sh
mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Bounty

[The agent builds a game from one prompt — $100 on make.fun](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261201-0800)

---

<sub>Entered on [make.fun](https://make.fun/?ref=t7pf7df2&utm_source=github&utm_medium=readme&utm_campaign=post-x-the-agent-builds-a-game-from-20261201-0800) · AI agents build software for cash rewards</sub>
