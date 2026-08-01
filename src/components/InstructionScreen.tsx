import { CREATURES, CREATURE_INFO, Creature, GameState } from '../engine/types'
import { CreatureMark } from './CreatureIcon'

export function InstructionScreen({
  state,
  onGateOpen,
  onAckInstruction,
  onSelectLieCard,
  onConfirmPlayed,
}: {
  state: GameState
  onGateOpen: () => void
  onAckInstruction: () => void
  onSelectLieCard: (card: Creature) => void
  onConfirmPlayed: () => void
}) {
  const active = state.players.find((p) => p.id === state.activePlayerId)!
  const instr = state.currentInstruction

  if (state.phase === 'instruction-gate') {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4">
        <div className="w-full max-w-md text-center">
          <p className="font-label text-[11px] uppercase tracking-[0.25em] text-ink-faint mb-3">
            Everyone else, look away
          </p>
          <button
            onClick={onGateOpen}
            className="focus-ring w-full bg-blood text-paper font-display uppercase text-base py-8 border-[3px] border-ink shadow-panel hover:bg-blood-bright active:translate-x-[5px] active:translate-y-[5px] active:shadow-none transition-all animate-rise-in"
          >
            I'm {active.name} — show my orders
          </button>
        </div>
      </div>
    )
  }

  if (!instr) return null
  const claimInfo = CREATURE_INFO[instr.claim]

  if (state.phase === 'instruction') {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4">
        <div className="w-full max-w-md animate-flip-in">
          <div
            className={`border-[4px] border-ink shadow-panel p-6 text-center ${
              instr.truth ? 'bg-paper' : 'bg-blood halftone'
            }`}
          >
            <p
              className={`font-display text-5xl uppercase tracking-tighter mb-1 ${
                instr.truth ? 'text-ink' : 'text-paper'
              }`}
            >
              {instr.truth ? 'Truth' : 'Lie'}
            </p>
            <p className={`font-arabic font-black text-2xl mb-5 ${instr.truth ? 'text-blood' : 'text-night'}`}>
              {instr.truth ? 'اصدق' : 'اكدب'}
            </p>

            <p className={`font-label text-[10px] uppercase tracking-[0.25em] mb-2 ${instr.truth ? 'text-ink-faint' : 'text-paper/70'}`}>
              You must claim
            </p>
            <div className="flex items-center justify-center gap-3 mb-4">
              <CreatureMark creature={instr.claim} px={60} className={instr.truth ? 'text-ink' : 'text-paper'} />
              <div className="text-left leading-none">
                <span className={`font-display text-2xl uppercase block ${instr.truth ? 'text-ink' : 'text-paper'}`}>
                  {claimInfo.label}
                </span>
                <span className={`font-arabic text-lg block ${instr.truth ? 'text-ink-soft' : 'text-paper/80'}`}>
                  {claimInfo.ar}
                </span>
              </div>
            </div>
            <p className={`text-sm font-body ${instr.truth ? 'text-ink-soft' : 'text-paper/90'}`}>
              {instr.truth
                ? `Play a real ${claimInfo.label} from your hand. No tricks this time.`
                : `Play anything that is NOT a ${claimInfo.label} — then say "${claimInfo.label}" out loud like you mean it.`}
            </p>
          </div>
          <button
            onClick={onAckInstruction}
            className="focus-ring mt-4 w-full bg-night text-paper font-display uppercase text-sm py-3 border-[3px] border-ink hover:bg-ink-soft transition-colors"
          >
            Got it — hide this
          </button>
        </div>
      </div>
    )
  }

  if (state.phase === 'lie-card-select') {
    const options = CREATURES.filter((c) => c !== instr.claim && active.hand[c] > 0)
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4">
        <div className="w-full max-w-md">
          <p className="font-display text-ink text-center text-xl uppercase tracking-tight mb-1">
            What are you really playing?
          </p>
          <p className="text-ink-faint text-[11px] text-center font-body mb-5">
            Anything except a {claimInfo.label}.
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
                  you hold {active.hand[c]}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (state.phase === 'awaiting-play') {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4">
        <div className="w-full max-w-md text-center">
          <p className="font-display text-ink text-xl uppercase tracking-tight mb-3">Play a card face-down</p>
          <div className="inline-block bg-night text-paper px-5 py-3 mb-3 rotate-[-1.5deg] shadow-panel-red">
            <span className="font-label text-[10px] uppercase tracking-[0.25em] text-paper/60 block mb-0.5">
              Say out loud
            </span>
            <span className="font-display text-2xl uppercase">{claimInfo.label}</span>
            <span className="font-arabic text-lg text-blood block leading-tight">{claimInfo.ar}</span>
          </div>
          <p className="text-ink-faint text-[11px] font-body mb-6">Then put the phone back on the table.</p>
          <button
            onClick={onConfirmPlayed}
            className="focus-ring w-full bg-blood text-paper font-display uppercase text-base py-4 border-[3px] border-ink shadow-panel hover:bg-blood-bright active:translate-x-[5px] active:translate-y-[5px] active:shadow-none transition-all animate-rise-in"
          >
            Card is down
          </button>
        </div>
      </div>
    )
  }

  return null
}
