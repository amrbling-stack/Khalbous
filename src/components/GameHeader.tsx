import { useMemo, useState } from 'react'
import { CALL_FLOOR, CREATURE_INFO, CREATURES, Creature, GameState } from '../engine/types'
import { CreatureMark } from './CreatureIcon'
import { ClaimTracker } from './ClaimTracker'

export function GameHeader({
  state,
  soundEnabled,
  onToggleSound,
  onUndo,
  canUndo,
  onQuit,
}: {
  state: GameState
  soundEnabled: boolean
  onToggleSound: () => void
  onUndo: () => void
  canUndo: boolean
  onQuit: () => void
}) {
  const [showScores, setShowScores] = useState(false)
  const [showClaims, setShowClaims] = useState(false)
  const sorted = [...state.players].sort((a, b) => b.score - a.score)
  const pileCount = state.pile.cards.length
  const claim = state.pile.claim

  // Tally how many of each creature have been *claimed* across the whole
  // game so far (regardless of whether the claim was true), from the turn
  // log — not from the current pile, which only reflects the open pile.
  const claimedCounts = useMemo(() => {
    const counts = {} as Record<Creature, number>
    for (const c of CREATURES) counts[c] = 0
    for (const entry of state.turnLog) counts[entry.claim] += entry.count
    return counts
  }, [state.turnLog])

  const tipped = useMemo(() => {
    const t = {} as Record<Creature, boolean>
    for (const c of CREATURES) t[c] = claimedCounts[c] > state.deckTotal[c]
    return t
  }, [claimedCounts, state.deckTotal])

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
              onClick={() => setShowClaims((s) => !s)}
              aria-expanded={showClaims}
              className="focus-ring border-2 border-paper/40 px-2 py-0.5 font-display text-[10px] uppercase text-paper hover:bg-blood hover:border-blood transition-colors"
            >
              Claims
            </button>
            <button
              onClick={() => setShowScores((s) => !s)}
              aria-expanded={showScores}
              className="focus-ring border-2 border-paper/40 px-2 py-0.5 font-display text-[10px] uppercase text-paper hover:bg-blood hover:border-blood transition-colors"
            >
              Scores
            </button>
            <button
              onClick={onUndo}
              disabled={!canUndo}
              aria-label="Undo last action"
              title="Undo last action"
              className="focus-ring border-2 border-paper/40 px-1.5 py-0.5 text-[11px] hover:bg-blood hover:border-blood transition-colors disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:border-paper/40 disabled:cursor-not-allowed"
            >
              ↺
            </button>
            <button
              onClick={onToggleSound}
              aria-label={soundEnabled ? 'Turn sound off' : 'Turn sound on'}
              className="focus-ring border-2 border-paper/40 px-2 py-0.5 text-[11px] hover:bg-blood hover:border-blood transition-colors"
            >
              {soundEnabled ? '🔊' : '🔇'}
            </button>
            <button
              onClick={onQuit}
              aria-label="Quit game"
              title="Quit game"
              className="focus-ring border-2 border-paper/40 px-1.5 py-0.5 text-[11px] text-paper hover:bg-blood hover:border-blood transition-colors"
            >
              ✕
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between bg-paper border-2 border-ink px-2.5 py-1">
          {claim ? (
            <div className="flex items-center gap-2">
              <CreatureMark creature={claim} px={18} className="text-ink" />
              <span className="font-label text-[10px] text-ink uppercase tracking-wide">
                {CREATURE_INFO[claim].label} pile
              </span>
            </div>
          ) : (
            <span className="font-label text-[10px] text-ink-faint uppercase tracking-wide">Table clear</span>
          )}
          <span
            className={`font-display text-xs tabular-nums ${
              pileCount >= CALL_FLOOR ? 'text-blood' : 'text-ink-faint'
            }`}
          >
            {pileCount}/{CALL_FLOOR}
          </span>
        </div>

        {showClaims && (
          <div className="animate-rise-in">
            <ClaimTracker claimed={claimedCounts} total={state.deckTotal} tipped={tipped} compact />
          </div>
        )}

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
