# KHALBOUS · خلبوص

**Bluff. Bet. Win.**

The companion app for the KHALBOUS card game. It's the dealer: it secretly tells
each player whether to lie or tell the truth, tracks every claim on the table,
runs the turn engine, and settles the scoring so nobody has to argue about it.

Pass-and-play on one phone or laptop in the middle of the table. No account, no
server, no internet needed once it's loaded.

## What it does

- Deals hands with the right deck size for 3–6 players
- Open Turns, where anyone can call **خلبوص** — and Detective Rounds, where one
  named Skeptic judges alone (picked with fairness weighting so it rotates)
- A live Claims panel that turns red the moment a claimed total exceeds what's
  actually in the deck
- Purge rounds and Escalation chains, wired into scoring
- Full end-of-game awards and a leaderboard that persists across game nights
- Synthesised sound effects, in-app notifications, and haptics on mobile

The six animals match the printed cards exactly: donkey, chicken, rat, hippo,
giraffe, cow.

## Run it locally

Requires [Node.js](https://nodejs.org) 18 or newer.

```
npm install
npm run dev
```

Opens at `http://localhost:5173`. To play on a phone while the server runs on a
laptop on the same Wi-Fi, use `npm run dev -- --host` and open the Network URL it
prints.

## Deploy it

```
npm run build
```

Produces a static site in `dist/`. No environment variables, no backend — push
the repo to GitHub, import it on Vercel, and deploy. Vercel detects Vite
automatically.

## Where the logic lives

Nothing in `src/engine/` is ever shown to players mid-game:

- `deck.ts` — deck sizing and the guided deal
- `instructions.ts` — truth/lie and claim selection, turn type, Skeptic choice,
  Escalation and Purge triggers
- `scoring.ts` — the Open Turn and Detective Round outcome tables
- `awards.ts` — end-of-game awards and the local leaderboard
- `reducer.ts` — the state machine driving the turn loop

## A note on the leaderboard

It's stored in the browser on whichever device you play on, so it follows the
device, not the player. Same phone every game night and it'll build up properly.
