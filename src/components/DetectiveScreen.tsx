import { CREATURE_INFO, GameState } from '../engine/types'
import { CreatureMark } from './CreatureIcon'

export function DetectiveScreen({
  state,
  onGateOpen,
  onAnswer,
}: {
  state: GameState
  onGateOpen: () => void
  onAnswer: (saidLie: boolean) => void
}) {
  const active = state.players.find((p) => p.id === state.activePlayerId)!
  const skeptic = state.players.find((p) => p.id === state.skepticId)!
  const claim = state.currentInstruction!.claim
  const claimInfo = CREATURE_INFO[claim]

  if (state.phase === 'detective-gate') {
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
            I'm {skeptic.name} — show the question
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md text-center">
        <div className="flex items-center justify-center gap-3 mb-3">
          <CreatureMark creature={claim} px={56} className="text-ink" />
          <div className="text-left leading-none">
            <span className="font-display text-xl uppercase text-ink block">{claimInfo.label}</span>
            <span className="font-arabic text-base text-blood block">{claimInfo.ar}</span>
          </div>
        </div>
        <p className="font-body text-ink-soft text-sm mb-1">{active.name} claimed it.</p>
        <h2 className="font-display text-3xl text-ink uppercase tracking-tighter mb-1">Was that a lie?</h2>
        <p className="font-arabic font-black text-2xl text-blood mb-6">ده كدب ولا لأ؟</p>

        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => onAnswer(true)}
            className="focus-ring bg-blood text-paper font-display uppercase text-base py-7 border-[3px] border-ink shadow-panel-sm hover:bg-blood-bright active:translate-x-[3px] active:translate-y-[3px] active:shadow-none transition-all"
          >
            Lie
            <span className="block font-arabic text-lg leading-tight">كدب</span>
          </button>
          <button
            onClick={() => onAnswer(false)}
            className="focus-ring bg-night text-paper font-display uppercase text-base py-7 border-[3px] border-ink shadow-panel-sm hover:bg-ink-soft active:translate-x-[3px] active:translate-y-[3px] active:shadow-none transition-all"
          >
            Truth
            <span className="block font-arabic text-lg leading-tight">صدق</span>
          </button>
        </div>
      </div>
    </div>
  )
}
