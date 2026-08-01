import { CREATURES, CREATURE_INFO, Creature } from '../engine/types'
import { CreatureMark } from './CreatureIcon'

export function ClaimTracker({
  claimed,
  total,
  tipped,
  compact = false,
}: {
  claimed: Record<Creature, number>
  total: Record<Creature, number>
  tipped: Record<Creature, boolean>
  compact?: boolean
}) {
  return (
    <div className="bg-paper border-2 border-ink overflow-hidden">
      <div className="flex items-center justify-between px-3 py-1 border-b-2 border-ink bg-night">
        <span className="font-display text-paper text-[11px] uppercase tracking-tight">Claims</span>
        <span className="font-label text-[9px] text-paper/60 uppercase tracking-[0.2em]">claimed / in deck</span>
      </div>
      <div className={`grid ${compact ? 'grid-cols-3' : 'grid-cols-2 sm:grid-cols-3'} gap-x-3 px-3 py-1.5`}>
        {CREATURES.map((c) => (
          <Row key={c} creature={c} claimed={claimed[c]} total={total[c]} tipped={tipped[c]} />
        ))}
      </div>
    </div>
  )
}

function Row({
  creature,
  claimed,
  total,
  tipped,
}: {
  creature: Creature
  claimed: number
  total: number
  tipped: boolean
}) {
  const info = CREATURE_INFO[creature]
  const pct = Math.min(100, (claimed / Math.max(1, total)) * 100)
  return (
    <div className="flex items-center gap-1.5 py-1.5 relative">
      <CreatureMark creature={creature} px={22} className={tipped ? 'text-blood' : 'text-ink'} />
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline justify-between">
          <span className="font-label text-[10px] text-ink-soft uppercase tracking-wide truncate">{info.label}</span>
          <span
            className={`font-display text-[11px] tabular-nums ${tipped ? 'text-blood animate-shake' : 'text-ink'}`}
          >
            {claimed}/{total}
          </span>
        </div>
        <div className="h-[3px] mt-0.5 bg-ink/12 overflow-hidden">
          <div
            className={`h-full transition-all duration-500 ${tipped ? 'bg-blood' : 'bg-ink'}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
      {tipped && (
        <span className="absolute -right-1.5 -top-0.5 rotate-[-8deg] bg-blood text-paper text-[8px] font-display uppercase tracking-wider px-1 animate-stamp-in">
          over
        </span>
      )}
    </div>
  )
}
