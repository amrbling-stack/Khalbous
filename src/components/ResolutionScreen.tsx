import { GameState } from '../engine/types'

export function ResolutionScreen({ state, onContinue }: { state: GameState; onContinue: () => void }) {
  const res = state.lastResolution
  if (!res) return null

  const isBad = res.success === false
  const isGood = res.success === true

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md text-center animate-rise-in">
        {/* Verdict stamp — burst for a hit, hard slab otherwise */}
        <div className="flex justify-center mb-5">
          {isBad ? (
            <div className="burst-round w-28 h-28 bg-blood halftone flex items-center justify-center animate-stamp-in">
              <span className="font-arabic font-black text-2xl text-paper leading-none">خلبوص</span>
            </div>
          ) : isGood ? (
            <div className="w-28 h-28 bg-night flex items-center justify-center animate-stamp-in rotate-[-8deg]">
              <span className="font-display text-xl text-paper uppercase leading-none">Clean</span>
            </div>
          ) : (
            <div className="w-28 h-28 border-[4px] border-ink flex items-center justify-center rotate-[-4deg]">
              <span className="font-display text-xs text-ink uppercase tracking-widest">Noted</span>
            </div>
          )}
        </div>

        <h2 className={`font-display text-3xl uppercase tracking-tighter mb-2 ${isBad ? 'text-blood' : 'text-ink'}`}>
          {res.headline}
        </h2>
        <p className="text-ink-soft font-body text-sm mb-6 max-w-sm mx-auto">{res.detail}</p>

        {res.scoreDeltas.length > 0 && (
          <div className="bg-paper border-[3px] border-ink shadow-panel p-4 mb-6 space-y-2">
            {res.scoreDeltas.map((sd) => {
              const p = state.players.find((pl) => pl.id === sd.playerId)
              if (!p || sd.delta === 0) return null
              return (
                <div key={sd.playerId} className="flex items-center justify-between text-sm">
                  <span className="font-body text-ink">{p.name}</span>
                  <span
                    className={`font-display tabular-nums px-1.5 ${
                      sd.delta > 0 ? 'bg-night text-paper' : 'bg-blood text-paper'
                    }`}
                  >
                    {sd.delta > 0 ? '+' : ''}
                    {sd.delta}
                  </span>
                </div>
              )
            })}
          </div>
        )}

        <button
          onClick={onContinue}
          className="focus-ring w-full bg-night text-paper font-display uppercase text-sm py-3.5 border-[3px] border-ink shadow-panel-sm hover:bg-blood active:translate-x-[3px] active:translate-y-[3px] active:shadow-none transition-all"
        >
          Next turn
        </button>
      </div>
    </div>
  )
}
