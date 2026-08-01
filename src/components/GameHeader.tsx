import { useState } from 'react'
import { GameState } from '../engine/types'
import { ClaimTracker } from './ClaimTracker'

export function GameHeader({
  state,
  soundEnabled,
  onToggleSound,
}: {
  state: GameState
  soundEnabled: boolean
  onToggleSound: () => void
}) {
  const [showScores, setShowScores] = useState(false)
  const sorted = [...state.players].sort((a, b) => b.score - a.score)

  return (
    <div className="sticky top-0 z-30 bg-night border-b-[3px] border-ink">
      <div className="max-w-md mx-auto px-3 py-2 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-baseline gap-2">
            <span className="font-display text-paper text-sm tracking-tighter">KHALBOUS</span>
            <span className="font-label text-[10px] text-paper/50 uppercase tracking-widest tabular-nums">
              Round {state.round} / {state.targetRounds}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setShowScores((s) => !s)}
              aria-expanded={showScores}
              className="focus-ring border-2 border-paper/40 px-2 py-0.5 font-display text-[10px] uppercase text-paper hover:bg-blood hover:border-blood transition-colors"
            >
              Scores
            </button>
            <button
              onClick={onToggleSound}
              aria-label={soundEnabled ? 'Turn sound off' : 'Turn sound on'}
              className="focus-ring border-2 border-paper/40 px-2 py-0.5 text-[11px] hover:bg-blood hover:border-blood transition-colors"
            >
              {soundEnabled ? '🔊' : '🔇'}
            </button>
          </div>
        </div>

        <ClaimTracker claimed={state.claimedCount} total={state.deckTotal} tipped={state.tippedOver} compact />

        {showScores && (
          <div className="bg-paper border-2 border-ink p-2.5 animate-rise-in">
            {sorted.map((p, i) => (
              <div key={p.id} className="flex items-center justify-between py-1 text-sm">
                <span className="font-body text-ink flex items-center gap-2">
                  <span className="font-display text-[10px] text-ink-faint w-4">{i + 1}</span>
                  {p.name}
                </span>
                <span className="font-display text-ink tabular-nums">{p.score}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
