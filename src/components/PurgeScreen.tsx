import { CREATURE_INFO, GameState } from '../engine/types'
import { CreatureMark } from './CreatureIcon'

export function PurgeScreen({ state, onAck }: { state: GameState; onAck: () => void }) {
  const pool = state.purgePool
  if (!pool) return null
  const info = CREATURE_INFO[pool.creature]

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md text-center animate-rise-in">
        <div className="inline-block bg-night p-4 mb-4 animate-stamp-in">
          <CreatureMark creature={pool.creature} px={72} className="text-paper" />
        </div>
        <p className="font-label text-[11px] uppercase tracking-[0.3em] text-blood mb-1">Purge</p>
        <h2 className="font-display text-3xl text-ink uppercase tracking-tighter mb-1">
          Hand over every {info.label}
        </h2>
        <p className="font-arabic font-black text-xl text-blood mb-4">هات كل الـ{info.ar}</p>
        <p className="text-ink-soft text-sm font-body mb-6 max-w-sm mx-auto">
          No calls this round. Everyone puts what they're holding face-down in the middle.
        </p>

        <div className="bg-paper border-[3px] border-ink shadow-panel p-4 mb-5">
          <div className="space-y-1.5">
            {state.players.map((p) => {
              const amount = pool.contributions[p.id] ?? 0
              return (
                <div key={p.id} className="flex items-center justify-between text-sm">
                  <span className="font-body text-ink">{p.name}</span>
                  <span className="font-label text-[11px] text-ink-soft uppercase tracking-wide">
                    {amount > 0 ? `hands over ${amount}` : 'has none'}
                  </span>
                </div>
              )
            })}
          </div>
          <div className="border-t-2 border-ink/15 mt-3 pt-2 flex items-center justify-between">
            <span className="font-display text-xs text-ink uppercase tracking-tight">Pool</span>
            <span className="font-display text-blood tabular-nums">{pool.count} cards</span>
          </div>
        </div>

        <p className="text-ink-soft text-[11px] font-body mb-5">
          This pool lands on the next player who loses a call.
        </p>

        <button
          onClick={onAck}
          className="focus-ring w-full bg-night text-paper font-display uppercase text-sm py-3.5 border-[3px] border-ink shadow-panel-sm hover:bg-blood active:translate-x-[3px] active:translate-y-[3px] active:shadow-none transition-all"
        >
          Continue
        </button>
      </div>
    </div>
  )
}
