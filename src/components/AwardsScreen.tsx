import { useMemo, type ReactNode } from 'react'
import { GameState } from '../engine/types'
import { computeAwards, finalScore, loadLeaderboard } from '../engine/awards'
import { handSize } from '../engine/deck'
import { Mascot } from './Mascot'

export function AwardsScreen({ state, onNewGame }: { state: GameState; onNewGame: () => void }) {
  const awards = useMemo(() => computeAwards(state.players, state.turnLog), [state.players, state.turnLog])
  const leaderboard = useMemo(
    () => Object.values(loadLeaderboard()).sort((a, b) => b.totalScore - a.totalScore),
    [state.players]
  )
  const finalScores = [...state.players].sort((a, b) => finalScore(b) - finalScore(a))
  const winner = finalScores[0]
  const emptiedPlayer = state.endReason === 'empty-hand'
    ? state.players.find((p) => handSize(p.hand) === 0)
    : null

  return (
    <div className="min-h-screen px-4 py-10 poster-grain">
      <div className="max-w-md mx-auto">
        <div className="text-center mb-6">
          <Mascot px={92} className="mx-auto mb-2" />
          <h1 className="font-display text-4xl text-ink uppercase tracking-tighter">Game over</h1>
          <p className="font-label text-[11px] text-ink-faint uppercase tracking-widest mt-1">
            {emptiedPlayer ? `${emptiedPlayer.name} emptied their hand` : 'Round cap reached'}
          </p>
          <div className="inline-block bg-blood text-paper px-4 py-2 mt-2 rotate-[-2deg] shadow-panel-sm">
            <span className="font-display text-lg uppercase">{winner.name} wins</span>
            <span className="font-body text-sm block leading-tight">{finalScore(winner)} net</span>
          </div>
        </div>

        <Panel title="Final scores">
          <p className="font-label text-[10px] text-ink-faint uppercase tracking-widest mb-2">
            points earned, minus cards still in hand
          </p>
          {finalScores.map((p, i) => (
            <div
              key={p.id}
              className="flex items-center justify-between py-1.5 border-b border-ink/12 last:border-0"
            >
              <span className="font-body text-ink flex items-center gap-2">
                <span className="font-display text-[11px] text-ink-faint w-4">{i + 1}</span>
                {p.name}
              </span>
              <span className="font-display text-ink tabular-nums">
                {finalScore(p)}
                <span className="font-label text-[9px] text-ink-faint ml-1">
                  ({p.score} − {handSize(p.hand)})
                </span>
              </span>
            </div>
          ))}
        </Panel>

        <Panel title="Awards">
          <div className="space-y-3">
            {awards.map((a) => (
              <div key={a.title} className="flex items-start gap-3">
                <span className="font-arabic font-bold text-blood text-[13px] leading-tight w-[70px] shrink-0 text-right pt-0.5">
                  {a.icon}
                </span>
                <div className="flex-1 min-w-0 border-l-2 border-ink/15 pl-3">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-display text-ink text-xs uppercase tracking-tight">{a.title}</span>
                    <span className="font-label text-[10px] text-ink-soft uppercase tracking-wide whitespace-nowrap">
                      {a.value}
                    </span>
                  </div>
                  <p className="text-ink-soft text-xs font-body">{a.playerName ?? 'Nobody qualified'}</p>
                </div>
              </div>
            ))}
          </div>
        </Panel>

        {leaderboard.length > 0 && (
          <Panel title="All-time on this device">
            <div className="grid grid-cols-[1fr,auto,auto,auto] gap-x-3 font-label text-[9px] text-ink-faint uppercase tracking-[0.15em] pb-1 border-b-2 border-ink/15">
              <span>Player</span>
              <span>Games</span>
              <span>Avg</span>
              <span>Wins</span>
            </div>
            {leaderboard.map((e) => (
              <div key={e.name} className="grid grid-cols-[1fr,auto,auto,auto] gap-x-3 py-1 text-sm items-center">
                <span className="font-body text-ink truncate">{e.name}</span>
                <span className="font-display text-ink-soft text-xs text-center tabular-nums">{e.gamesPlayed}</span>
                <span className="font-display text-ink-soft text-xs text-center tabular-nums">
                  {(e.totalScore / e.gamesPlayed).toFixed(1)}
                </span>
                <span className="font-display text-blood text-xs text-center tabular-nums">{e.wins}</span>
              </div>
            ))}
          </Panel>
        )}

        <button
          onClick={onNewGame}
          className="focus-ring w-full bg-blood text-paper font-display uppercase text-base py-4 border-[3px] border-ink shadow-panel hover:bg-blood-bright active:translate-x-[5px] active:translate-y-[5px] active:shadow-none transition-all"
        >
          Play again
        </button>
      </div>
    </div>
  )
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="bg-paper border-[3px] border-ink shadow-panel mb-5">
      <div className="bg-night px-3 py-1.5">
        <h2 className="font-display text-paper text-[11px] uppercase tracking-tight">{title}</h2>
      </div>
      <div className="p-4">{children}</div>
    </div>
  )
}
