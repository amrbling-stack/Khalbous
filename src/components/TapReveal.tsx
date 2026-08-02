import { ReactNode, useState } from 'react'

/**
 * A tap-to-reveal gate: content stays hidden until tapped, and can be
 * tapped again to hide it — no sustained hold, so it doesn't collide with
 * players naturally holding their physical cards mid-game. Advancing past
 * the gate is a separate explicit action (the confirm button), so a player
 * can peek, hide, re-peek, and only moves things forward when they choose to.
 */
export function TapReveal({
  label,
  revealed,
  confirmLabel,
  onConfirm,
  className = '',
  children,
}: {
  label: ReactNode
  revealed: ReactNode
  confirmLabel: ReactNode
  onConfirm: () => void
  className?: string
  children?: ReactNode
}) {
  const [shown, setShown] = useState(false)

  function toggle() {
    setShown((s) => !s)
  }

  return (
    <div className={className}>
      <div
        className={`focus-ring select-none w-full border-[3px] border-ink shadow-panel cursor-pointer ${
          shown ? 'bg-paper' : 'bg-blood'
        } transition-colors`}
        role="button"
        tabIndex={0}
        onClick={toggle}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            toggle()
          }
        }}
      >
        {!shown ? (
          <div className="py-8 px-4 text-center">
            <span className="font-display text-paper uppercase text-base">{label}</span>
            <p className="font-label text-[10px] text-paper/70 uppercase tracking-[0.2em] mt-1">
              tap to reveal
            </p>
          </div>
        ) : (
          <div className="py-6 px-4 animate-flip-in">
            {revealed}
            {children}
            <p className="font-label text-[10px] text-ink-faint uppercase tracking-widest mt-4 text-center">
              tap again to hide
            </p>
          </div>
        )}
      </div>

      {shown && (
        <button
          onClick={() => {
            // Hide first, synchronously, before whatever onConfirm triggers
            // (usually advancing to the next player/turn) re-renders this
            // same component instance with someone else's data.
            setShown(false)
            onConfirm()
          }}
          className="focus-ring w-full mt-3 bg-ink text-paper font-display uppercase text-sm py-4 border-[3px] border-ink shadow-panel-sm hover:bg-night active:translate-x-[3px] active:translate-y-[3px] active:shadow-none transition-all"
        >
          {confirmLabel}
        </button>
      )}
    </div>
  )
}
