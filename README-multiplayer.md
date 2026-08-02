# Khalbous — "Everyone on their own phone" mode

This branch adds a second top-level mode alongside the existing pass-and-play
game (which is untouched and stays the default). In this mode each player
opens the app on their own device, joins a shared room, and only ever sees
their own private information — no more passing a single phone around.

## Architecture

- **Host-authoritative.** One device creates the room and becomes the only
  device that ever runs `gameReducer` (dealing and instruction generation use
  `Math.random()`, so independent devices can't compute identical state).
- Guests send action requests over a Supabase Realtime **broadcast** channel;
  the host applies them with `gameReducer` and writes the resulting state to
  the `khalbous_rooms` table.
- Every device (including the host) is subscribed to that row via
  `postgres_changes`, so state updates land on everyone at once.
- Each phone renders only its own player's private info (matched by name), so
  the hold/tap-to-reveal gating used in local mode is unnecessary and skipped
  in this mode. `detective-gate` auto-advances instantly on the Skeptic's
  device — it existed only to hide info on a *shared* screen.

## Set up a Supabase project

1. Create a free project at [supabase.com](https://supabase.com).
2. In the SQL editor, run:

   ```sql
   create table khalbous_rooms (
     code text primary key,
     host_id text not null,
     players jsonb not null default '[]'::jsonb,
     game_state jsonb,
     updated_at timestamptz not null default now()
   );

   alter table khalbous_rooms enable row level security;

   -- Open policy for friends-testing. NOT safe for a public launch — see
   -- "Known limitations" below.
   create policy "khalbous_rooms_open" on khalbous_rooms
     for all using (true) with check (true);

   alter publication supabase_realtime add table khalbous_rooms;
   ```

3. In **Project Settings → API**, copy the **Project URL** and **anon public
   key**.
4. Copy `.env.example` to `.env` and fill both values in (for local dev), and
   add the same two as `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` in your
   Vercel project's environment variables, then redeploy.

## Known limitations (not yet fixed)

- No reconnect handling if a device drops mid-game.
- No host migration if the host's device closes the app/tab.
- Undo is disabled entirely in networked mode.
- Players are matched by name between the lobby and the dealt game state —
  duplicate names in one room will conflict.
- Two guests joining the lobby in the same instant can race on the host's
  local player-list update.
- The RLS policy above is wide open (`using (true) with check (true)`) — fine
  for testing with friends, but it lets anyone with a Supabase anon key read
  or write any room. Tighten this before any public launch.
- This has been type-checked and built, but not yet run against real devices.
