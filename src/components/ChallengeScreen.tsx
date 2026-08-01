import { useState } from 'react'
import { CREATURE_INFO, GameState } from '../engine/types'
import { CreatureMark } from './CreatureIcon'

export function ChallengeScreen({
  state,
  onCallCheat,
  onNoCall,
}: {
  state: GameState
  onCallCheat: (accuserId: string) => void
  onNoCall: () => void
}) {
  const [pickingAccuser, setPickingAccuser] = useState(false)
  const active = state.players.find((p) => p.id === state.activePlayerId)!
  const claim = state.currentInstruction!.claim
  const claimInfo = CREATURE_INFO[claim]
  const others = state.players.filter((p) => p.id !== state.activePlayerId)

  if (pickingAccuser) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4">
        <div className="w-full max-w-md">
          <p className="font-display text-ink text-center text-2xl uppercase tracking-tight mb-1">Who called it?</p>
          <p className="font-arabic text-blood text-center text-xl mb-5">مين اللي قال خلبوص؟</p>
          <div className="grid grid-cols-2 gap-3">
            {others.map((p) => (
              <button
                key={p.id}
                onClick={() => onCallCheat(p.id)}
                className="focus-ring bg-paper border-[3px] border-ink shadow-panel-sm py-4 font-display text-ink text-sm uppercase hover:bg-blood hover:text-paper active:translate-x-[3px] active:translate-y-[3px] active:shadow-none transition-all"
              >
                {p.name}
              </button>
            ))}
          </div>
          <button
            onClick={() => setPickingAccuser(false)}
            className="focus-ring mt-4 w-full text-ink-faint text-sm font-body py-2 hover:text-ink"
          >
            ← Back
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md text-center">
        {/* The claim, in a comic speech bubble */}
        <div className="relative inline-block mb-9">
          <div className="bubble-tail relative bg-paper text-ink border-[3px] border-ink shadow-panel-sm px-5 py-3.5">
            <p className="font-label text-[10px] text-ink-faint uppercase tracking-[0.25em] mb-1.5">
              {active.name} says
            </p>
            <div className="flex items-center justify-center gap-3">
              <CreatureMark creature={claim} px={44} className="text-ink" />
              <div className="text-left leading-none">
                <span className="font-display text-2xl text-ink uppercase block">{claimInfo.label}</span>
                <span className="font-arabic text-lg text-blood block">{claimInfo.ar}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Signature element: the jagged call-out burst */}
        <button
          onClick={() => setPickingAccuser(true)}
          className="focus-ring w-full relative group active:scale-[0.97] transition-transform"
          aria-label="Call Khalbous on this play"
        >
          <span className="burst-wide absolute inset-0 bg-ink translate-x-[5px] translate-y-[5px]" aria-hidden />
          <span className="burst-wide relative flex flex-col items-center justify-center bg-blood group-hover:bg-blood-bright transition-colors halftone py-9">
            <span className="font-arabic font-black text-4xl text-paper leading-none">خلبوص!</span>
            <span className="font-display text-xl text-paper tracking-widest mt-1">KHALBOUS!</span>
          </span>
        </button>

        <p className="text-ink-faint text-[11px] font-body mt-3">Anyone at the table can call it.</p>

        <button
          onClick={onNoCall}
          className="focus-ring mt-4 w-full border-[3px] border-ink text-ink font-display text-xs uppercase tracking-tight py-3 hover:bg-ink hover:text-paper transition-colors"
        >
          Nobody's calling — move on
        </button>
      </div>
    </div>
  )
}
