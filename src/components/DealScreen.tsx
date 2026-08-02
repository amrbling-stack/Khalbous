import { GameState, CREATURES, CREATURE_INFO } from '../engine/types'
import { handSize } from '../engine/deck'
import { CreatureMark } from './CreatureIcon'
import { CardBack } from './Mascot'
import { TapReveal } from './TapReveal'

export function DealScreen({ state, onNext }: { state: GameState; onNext: () => void }) {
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

        <CardBack px={80} className="mx-auto mb-6 rotate-[-4deg]" />

        <TapReveal
          key={player.id}
          label={`I'm ${player.name} — tap to see my hand`}
          confirmLabel="Pass to next player"
          onConfirm={onNext}
          revealed={
            <>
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
            </>
          }
        />
      </div>
    </div>
  )
}
