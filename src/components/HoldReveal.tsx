import { ReactNode, useState } from 'react'

/**
 * A press-and-hold gate: content stays hidden until held, disappears the
 * instant it's released, and firing `onRelease` happens on release too —
 * one gesture instead of a reveal tap plus a separate hide/confirm tap.
 */
export function HoldReveal({
  label,
  revealed,
  onRelease,
  className = '',
  children,
}: {
  label: ReactNode
  revealed: ReactNode
  onRelease: () => void
  className?: string
  children?: ReactNode
}) {
  const [held, setHeld] = useState(false)

  function start() {
    setHeld(true)
  }
  function end(fire: boolean) {
    if (held) {
      setHeld(false)
      if (fire) onRelease()
    }
  }

  return (
    <div
      className={`focus-ring select-none touch-none w-full border-[3px] border-ink shadow-panel cursor-pointer ${
        held ? 'bg-paper' : 'bg-blood'
      } transition-colors ${className}`}
      role="button"
      tabIndex={0}
      onPointerDown={start}
      onPointerUp={() => end(true)}
      onPointerLeave={() => end(false)}
      onPointerCancel={() => end(false)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') start()
      }}
      onKeyUp={(e) => {
        if (e.key === 'Enter' || e.key === ' ') end(true)
      }}
    >
      {!held ? (
        <div className="py-8 px-4 text-center">
          <span className="font-display text-paper uppercase text-base">{label}</span>
          <p className="font-label text-[10px] text-paper/70 uppercase tracking-[0.2em] mt-1">
            press and hold
          </p>
        </div>
      ) : (
        <div className="py-6 px-4 animate-flip-in">
          {revealed}
          {children}
        </div>
      )}
    </div>
  )
}
