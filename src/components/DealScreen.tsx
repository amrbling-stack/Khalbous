import { GameState, CREATURES, CREATURE_INFO } from '../engine/types'
import { handDescription, handSize } from '../engine/deck'
import { CreatureMark } from './CreatureIcon'
import { CardBack } from './Mascot'

export function DealScreen({
  state,
  onReveal,
  onNext,
}: {
  state: GameState
  onReveal: () => void
  onNext: () => void
}) {
  const player = state.players[state.dealingIndex]
  if (!player) return null

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10 poster-grain">
      <div className="w-full max-w-md text-center">
        <p className="font-label text-[11px] uppercase tracking-[0.25em] text-ink-faint mb-2">
          Hand {state.dealingIndex + 1} of {state.players.length}
        </p>
        <h2 className="font-display text-3xl text-ink uppercase tracking-tight mb-6 leading-tight">
          Pass the phone to<br />
          <span className="text-blood">{player.name}</span>
        </h2>

        {!state.dealingRevealed ? (
          <>
            <CardBack px={92} className="mx-auto mb-6 rotate-[-4deg]" />
            <button
              onClick={onReveal}
              className="focus-ring w-full bg-blood text-paper font-display uppercase text-base py-6 border-[3px] border-ink shadow-panel hover:bg-blood-bright active:translate-x-[5px] active:translate-y-[5px] active:shadow-none transition-all animate-rise-in"
            >
              I'm {player.name} — show my hand
            </button>
          </>
        ) : (
          <div className="bg-paper border-[3px] border-ink shadow-panel p-6 animate-flip-in">
            <p className="font-display text-ink text-xs uppercase tracking-tight mb-4">
              Take these from the sorted piles
            </p>
            <div className="grid grid-cols-3 gap-3">
              {CREATURES.map((c) =>
                player.hand[c] > 0 ? (
                  <div key={c} className="flex flex-col items-center gap-1 border-2 border-ink py-2.5">
                    <CreatureMark creature={c} px={36} className="text-ink" />
                    <span className="font-display text-ink text-sm tabular-nums">×{player.hand[c]}</span>
                    <span className="font-arabic text-[11px] text-ink-faint leading-none">{CREATURE_INFO[c].ar}</span>
                  </div>
                ) : null
              )}
            </div>
            <p className="font-label text-[11px] text-ink-soft uppercase tracking-widest mt-4">
              {handSize(player.hand)} cards total
            </p>
            <p className="sr-only">{handDescription(player.hand)}</p>
            <button
              onClick={onNext}
              className="focus-ring mt-5 w-full bg-night text-paper font-display uppercase text-sm py-3 border-[3px] border-ink hover:bg-blood transition-colors"
            >
              Got it — hide and pass on
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
