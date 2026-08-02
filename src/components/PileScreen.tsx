import { useEffect, useState } from 'react'
import { CALL_FLOOR, CREATURE_INFO, GameState } from '../engine/types'
import { CreatureMark } from './CreatureIcon'

const CALL_WINDOW_MS = 7000

export function PileScreen({
  state,
  onTimeout,
  onPickCaller,
  canCall = true,
}: {
  state: GameState
  onTimeout: () => void
  onPickCaller: (accuserId: string) => void
  canCall?: boolean
}) {
  const [pickingAccuser, setPickingAccuser] = useState(false)
  const [msLeft, setMsLeft] = useState(CALL_WINDOW_MS)
  const claim = state.pile.claim!
  const claimInfo = CREATURE_INFO[claim]
  const count = state.pile.cards.length
  const isOpen = state.phase === 'pile-open'
  const active = state.players.find((p) => p.id === state.activePlayerId)!
  const others = state.players.filter((p) => p.id !== state.activePlayerId)

  // pile-safe: below the floor, nothing to do but glance and move on
  useEffect(() => {
    if (state.phase !== 'pile-safe') return
    const t = setTimeout(onTimeout, 900)
    return () => clearTimeout(t)
  }, [state.phase, onTimeout])

  // pile-open: the real countdown — anyone can call within it
  useEffect(() => {
    if (!isOpen || pickingAccuser) return
    setMsLeft(CALL_WINDOW_MS)
    const start = Date.now()
    const interval = setInterval(() => {
      const left = CALL_WINDOW_MS - (Date.now() - start)
      if (left <= 0) {
        clearInterval(interval)
        onTimeout()
      } else {
        setMsLeft(left)
      }
    }, 100)
    return () => clearInterval(interval)
  }, [isOpen, pickingAccuser, onTimeout])

  if (state.phase === 'pile-safe') {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4">
        <div className="w-full max-w-md text-center animate-rise-in">
          <div className="flex items-center justify-center gap-3 mb-3">
            <CreatureMark creature={claim} px={44} className="text-ink" />
            <span className="font-display text-xl uppercase text-ink">{claimInfo.label}</span>
          </div>
          <p className="font-label text-[11px] text-ink-faint uppercase tracking-widest">
            {count} on the table · Khalbous unlocks at {CALL_FLOOR}
          </p>
        </div>
      </div>
    )
  }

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
                onClick={() => onPickCaller(p.id)}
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

  const pct = Math.max(0, Math.min(100, (msLeft / CALL_WINDOW_MS) * 100))

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md text-center">
        <div className="relative inline-block mb-6">
          <div className="bubble-tail relative bg-paper text-ink border-[3px] border-ink shadow-panel-sm px-5 py-3.5">
            <p className="font-label text-[10px] text-ink-faint uppercase tracking-[0.25em] mb-1.5">
              {active.name} just played · pile of {count}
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

        <div className="h-1.5 bg-ink/10 mb-6 overflow-hidden">
          <div className="h-full bg-blood transition-all duration-100 linear" style={{ width: `${pct}%` }} />
        </div>

        {canCall ? (
          <>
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
            <p className="text-ink-faint text-[11px] font-body mt-3">Anyone at the table can call it — for a few more seconds.</p>
          </>
        ) : (
          <>
            <div className="relative w-full">
              <span className="burst-wide absolute inset-0 bg-ink/20 translate-x-[5px] translate-y-[5px]" aria-hidden />
              <span className="burst-wide relative flex flex-col items-center justify-center bg-ink-faint/30 halftone py-9">
                <span className="font-display text-sm text-ink-soft uppercase tracking-widest">Waiting…</span>
              </span>
            </div>
            <p className="text-ink-faint text-[11px] font-body mt-3">Only the other players can call it on your play.</p>
          </>
        )}
      </div>
    </div>
  )
}
