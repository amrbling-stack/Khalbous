import { useState } from 'react'
import { copiesForPlayerCount, totalCards } from '../engine/deck'
import { Mascot } from './Mascot'

export function SetupScreen({ onStart }: { onStart: (names: string[], targetRounds: number) => void }) {
  const [names, setNames] = useState<string[]>(['', '', ''])
  const [targetRounds, setTargetRounds] = useState(25)

  const validCount = names.filter((n) => n.trim().length > 0).length
  const canStart = validCount >= 3 && validCount <= 6

  function updateName(i: number, v: string) {
    setNames((prev) => prev.map((n, idx) => (idx === i ? v : n)))
  }
  function addPlayer() {
    if (names.length < 6) setNames((p) => [...p, ''])
  }
  function removePlayer(i: number) {
    if (names.length > 3) setNames((p) => p.filter((_, idx) => idx !== i))
  }

  const copies = validCount >= 3 ? copiesForPlayerCount(validCount) : null
  const total = validCount >= 3 ? totalCards(validCount) : null

  return (
    <div className="min-h-screen px-4 py-8 poster-grain">
      <div className="w-full max-w-md mx-auto">
        <div className="relative text-center mb-7">
          <div className="absolute -left-1 top-1 rotate-[-6deg] bg-night text-paper font-display text-[10px] leading-tight px-2.5 py-1.5 uppercase tracking-wide">
            Bluff.<br />
            <span className="text-blood">Bet.</span><br />
            Win.
          </div>

          <Mascot px={118} className="mx-auto mb-1" />

          <h1 className="font-display text-5xl text-ink tracking-tighter leading-none">KHALBOUS</h1>
          <p className="font-arabic font-black text-4xl text-blood leading-none mt-0.5">خلبوص</p>

          <p className="text-ink-soft text-sm mt-3 font-body max-w-xs mx-auto">
            The app deals the cards and tells you when to lie. Everyone else has to work out which is which.
          </p>
        </div>

        <div className="bg-paper border-[3px] border-ink shadow-panel p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-ink text-base uppercase tracking-tight">Players</h2>
            <span className="font-label text-[11px] text-ink-soft uppercase tracking-widest">{validCount} of 6</span>
          </div>
          <p className="text-[11px] text-ink-faint mb-3 font-body">In the order you're sitting.</p>

          <div className="space-y-2">
            {names.map((n, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="font-display text-xs w-5 text-ink-faint">{i + 1}</span>
                <input
                  value={n}
                  onChange={(e) => updateName(i, e.target.value)}
                  placeholder={`Player ${i + 1}`}
                  maxLength={20}
                  className="focus-ring flex-1 border-2 border-ink bg-paper-dim/40 px-3 py-2 text-ink font-body text-sm placeholder:text-ink-faint/70"
                />
                {names.length > 3 && (
                  <button
                    onClick={() => removePlayer(i)}
                    aria-label={`Remove player ${i + 1}`}
                    className="focus-ring text-ink-faint hover:text-blood px-1.5 text-lg leading-none"
                  >
                    ✕
                  </button>
                )}
              </div>
            ))}
          </div>

          {names.length < 6 && (
            <button
              onClick={addPlayer}
              className="focus-ring mt-3 w-full border-2 border-dashed border-ink/40 py-2 text-ink-soft text-sm font-body hover:bg-paper-dim transition-colors"
            >
              + Add player
            </button>
          )}

          <div className="mt-5 pt-4 border-t-2 border-ink/15">
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="rounds" className="font-display text-ink text-xs uppercase tracking-tight">
                Game length
              </label>
              <span className="font-display text-sm text-blood tabular-nums">{targetRounds} rounds</span>
            </div>
            <input
              id="rounds"
              type="range"
              min={12}
              max={40}
              value={targetRounds}
              onChange={(e) => setTargetRounds(Number(e.target.value))}
              className="focus-ring w-full accent-blood"
            />
            <p className="text-[11px] text-ink-faint mt-1 font-body">
              About {Math.round(targetRounds * 1.2)}–{targetRounds * 2} minutes.
            </p>
          </div>

          {copies && (
            <p className="mt-4 font-label text-[11px] text-ink-soft uppercase tracking-widest">
              Deck · {copies} of each animal · {total} cards
            </p>
          )}

          <button
            disabled={!canStart}
            onClick={() => onStart(names, targetRounds)}
            className="focus-ring mt-5 w-full bg-blood text-paper font-display uppercase text-base py-3.5 border-[3px] border-ink shadow-panel-sm hover:bg-blood-bright active:translate-x-[3px] active:translate-y-[3px] active:shadow-none transition-all disabled:opacity-30 disabled:cursor-not-allowed"
          >
            Deal the cards
          </button>
          {!canStart && (
            <p className="text-center text-[11px] text-blood mt-2 font-body">
              Khalbous needs 3 to 6 players. Add names to start.
            </p>
          )}
        </div>

        <p className="text-center font-label text-[10px] text-ink-faint uppercase tracking-[0.25em] mt-6">
          Physical game. Digital experience.
        </p>
      </div>
    </div>
  )
}
