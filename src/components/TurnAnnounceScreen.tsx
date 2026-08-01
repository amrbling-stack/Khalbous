import { GameState } from '../engine/types'

export function TurnAnnounceScreen({ state, onAck }: { state: GameState; onAck: () => void }) {
  const active = state.players.find((p) => p.id === state.activePlayerId)!
  const skeptic = state.players.find((p) => p.id === state.skepticId)
  const isDetective = state.turnType === 'detective'
  const isEscalation = state.escalationIndex > 0

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md text-center animate-rise-in">
        {isEscalation && (
          <div className="inline-block mb-3 px-3 py-1 bg-blood text-paper font-display text-[10px] uppercase tracking-widest animate-stamp-in">
            Escalation — card {state.escalationIndex + 1}
          </div>
        )}
        <p className="font-label text-[11px] uppercase tracking-[0.25em] text-ink-faint mb-2">
          {isDetective ? 'Detective Round' : 'Open Turn'}
        </p>
        <h2 className="font-display text-4xl text-ink uppercase tracking-tighter mb-5">{active.name}'s turn</h2>

        <div className="bg-paper border-[3px] border-ink shadow-panel p-5 mb-6">
          {isDetective ? (
            <>
              <p className="text-ink font-body text-sm">
                Only <span className="font-display uppercase text-blood">{skeptic?.name}</span> may judge this play.
              </p>
              <p className="text-ink-faint text-[11px] mt-2 font-body">Everyone else stays out of it.</p>
            </>
          ) : (
            <p className="text-ink font-body text-sm">
              Anyone can call <span className="font-display uppercase text-blood">Khalbous</span> on this play.
            </p>
          )}
        </div>

        <button
          onClick={onAck}
          className="focus-ring w-full bg-night text-paper font-display uppercase text-sm py-3.5 border-[3px] border-ink shadow-panel-sm hover:bg-blood active:translate-x-[3px] active:translate-y-[3px] active:shadow-none transition-all"
        >
          Pass the phone to {active.name}
        </button>
      </div>
    </div>
  )
}
