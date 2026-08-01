# KHALBOUS · خلبوص

**Bluff. Bet. Win.**

The companion app for the KHALBOUS card game. It deals, it secretly tells
each player whether to lie or tell the truth, and it runs the pile.

Pass-and-play on one phone or laptop in the middle of the table. No account,
no server, no internet needed once it's loaded. The game auto-saves to the
device as you play — refreshing or backgrounding the tab won't lose it.

## How a turn works (v2)

- Cards get played face-down onto a shared central pile, not resolved one
  at a time. The claim stays fixed until someone calls it.
- **Khalbous can't be called until the pile has 3 cards.** Below that,
  nobody can act — the app just moves on to the next player.
- Once the pile hits 3, anyone can call it, but only for a few seconds
  before the moment passes and the pile keeps growing.
- About 1 in 10 turns gets a Detective bypass: one named player can judge
  that specific play early, even while the pile is still locked.
- Whoever's caught lying — or wrongly accused of it — takes the *entire*
  pile into their hand as a penalty.
- The game ends the moment someone empties their hand, or when the round
  cap is hit, whichever comes first. Final score is points earned minus
  cards still in hand.

The six animals match the printed cards exactly: donkey, chicken, rat,
hippo, giraffe, cow.

## Run it locally

Requires [Node.js](https://nodejs.org) 18 or newer.

```
npm install
npm run dev
```

Opens at `http://localhost:5173`. To play on a phone while the server runs
on a laptop on the same Wi-Fi, use `npm run dev -- --host` and open the
Network URL it prints.

## Deploy it

```
npm run build
```

Produces a static site in `dist/`. No environment variables, no backend —
push the repo to GitHub, import it on Vercel, and deploy. Vercel detects
Vite automatically.

## Where the logic lives

Nothing in `src/engine/` is ever shown to players mid-game:

- `deck.ts` — deck sizing and the guided deal
- `instructions.ts` — truth/lie, claim, and play-count selection; Detective
  rolls and Skeptic selection
- `scoring.ts` — outcome tables for open calls and Detective judgments
- `awards.ts` — end-of-game awards, the local leaderboard, and final score
  (points minus cards in hand)
- `reducer.ts` — the state machine driving the whole turn loop, including
  the pile, the call floor, and the hybrid win condition

## A note on the leaderboard

It's stored in the browser on whichever device you play on, so it follows
the device, not the player. Same phone every game night and it'll build up
properly.
