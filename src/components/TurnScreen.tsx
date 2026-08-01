import { CREATURES, CREATURE_INFO, Creature, GameState } from '../engine/types'
import { CreatureMark } from './CreatureIcon'
import { HoldReveal } from './HoldReveal'

export function TurnScreen({
  state,
  onRelease,
  onSelectLieCard,
}: {
  state: GameState
  onRelease: () => void
  onSelectLieCard: (card: Creature) => void
}) {
  const active = state.players.find((p) => p.id === state.activePlayerId)!
  const instr = state.currentInstruction!
  const claimInfo = CREATURE_INFO[instr.claim]
  const countWord = instr.count > 1 ? `${instr.count} ${claimInfo.label}s` : claimInfo.label

  if (state.phase === 'turn-hold') {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4">
        <div className="w-full max-w-md">
          <HoldReveal
            label={`I'm ${active.name} — hold to see my orders`}
            onRelease={onRelease}
            revealed={
              <div className="text-center">
                <p
                  className={`font-display text-5xl uppercase tracking-tighter mb-1 ${
                    instr.truth ? 'text-ink' : 'text-blood'
                  }`}
                >
                  {instr.truth ? 'Truth' : 'Lie'}
                </p>
                <p className={`font-arabic font-black text-2xl mb-5 ${instr.truth ? 'text-ink-soft' : 'text-blood'}`}>
                  {instr.truth ? 'اصدق' : 'اكدب'}
                </p>
                <p className="font-label text-[10px] uppercase tracking-[0.25em] text-ink-faint mb-2">
                  {instr.count > 1 ? 'You must claim' : 'You must claim'}
                </p>
                <div className="flex items-center justify-center gap-3 mb-3">
                  <CreatureMark creature={instr.claim} px={56} className="text-ink" />
                  <div className="text-left leading-none">
                    <span className="font-display text-2xl uppercase text-ink block">{countWord}</span>
                    <span className="font-arabic text-lg text-ink-soft block">{claimInfo.ar}</span>
                  </div>
                </div>
                <p className="text-ink-soft text-sm font-body">
                  {instr.truth
                    ? `Play ${instr.count} real ${claimInfo.label}${instr.count > 1 ? 's' : ''}. No tricks this time.`
                    : `Play ${instr.count} card${instr.count > 1 ? 's' : ''} that are NOT ${claimInfo.label} — then claim "${countWord}" out loud like you mean it.`}
                </p>
                <p className="font-label text-[10px] text-ink-faint uppercase tracking-widest mt-4">
                  release to {instr.truth ? 'play' : 'choose your cards'}
                </p>
              </div>
            }
          />
          {state.isDetectiveTurn && (
            <p className="text-center font-label text-[10px] text-blood uppercase tracking-[0.2em] mt-3">
              This one has extra eyes on it
            </p>
          )}
        </div>
      </div>
    )
  }

  // turn-select: pick which real cards stand in for the lie
  const remaining = instr.count - instr.playedSoFar.length
  const chosenCounts: Partial<Record<Creature, number>> = {}
  for (const c of instr.playedSoFar) chosenCounts[c] = (chosenCounts[c] ?? 0) + 1

  const options = CREATURES.filter((c) => c !== instr.claim && active.hand[c] > (chosenCounts[c] ?? 0))

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <p className="font-display text-ink text-center text-xl uppercase tracking-tight mb-1">
          What are you really playing?
        </p>
        <p className="text-ink-faint text-[11px] text-center font-body mb-5">
          {remaining} more card{remaining > 1 ? 's' : ''}, anything except {claimInfo.label}.
        </p>
        <div className="grid grid-cols-2 gap-3">
          {options.map((c) => (
            <button
              key={c}
              onClick={() => onSelectLieCard(c)}
              className="focus-ring bg-paper border-[3px] border-ink shadow-panel-sm py-4 flex flex-col items-center gap-1 hover:bg-blood hover:text-paper group active:translate-x-[3px] active:translate-y-[3px] active:shadow-none transition-all"
            >
              <CreatureMark creature={c} px={44} className="text-ink group-hover:text-paper" />
              <span className="font-display text-xs uppercase text-ink group-hover:text-paper">
                {CREATURE_INFO[c].label}
              </span>
              <span className="font-label text-[10px] text-ink-faint group-hover:text-paper/70 uppercase tracking-wide">
                you hold {active.hand[c] - (chosenCounts[c] ?? 0)}
              </span>
            </button>
          ))}
        </div>
        {instr.playedSoFar.length > 0 && (
          <p className="text-center font-label text-[10px] text-ink-faint uppercase tracking-widest mt-4">
            chosen so far: {instr.playedSoFar.map((c) => CREATURE_INFO[c].label).join(', ')}
          </p>
        )}
      </div>
    </div>
  )
}
