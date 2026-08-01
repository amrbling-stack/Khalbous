import { CREATURE_INFO, Creature } from '../engine/types'

/**
 * Line-art creatures drawn to match the printed card faces:
 * black outline, no fill, rounded joins — same six animals as the deck.
 */
const PATHS: Record<Creature, JSX.Element> = {
  donkey: (
    <>
      <ellipse cx="62" cy="58" rx="20" ry="13" />
      <ellipse cx="31" cy="36" rx="12" ry="10" />
      <ellipse cx="17" cy="43" rx="7" ry="5.5" transform="rotate(-20 17 43)" />
      <ellipse cx="25" cy="15" rx="4" ry="12" transform="rotate(-16 25 15)" />
      <ellipse cx="37" cy="14" rx="4" ry="12" transform="rotate(12 37 14)" />
      <path d="M40 31 L53 47" />
      <path d="M34 45 L48 57" />
      <path d="M48 70 L46 86" />
      <path d="M58 71 L57 86" />
      <path d="M69 71 L71 86" />
      <path d="M78 66 L81 86" />
      <path d="M43 86 h7 M53 86 h7 M67 86 h7 M77 86 h7" />
      <path d="M81 49 C88 53 89 61 85 67 c-3 3 -1 7 2 8" />
      <circle cx="27" cy="34" r="1.7" fill="currentColor" stroke="none" />
      <circle cx="13" cy="45" r="1.5" fill="currentColor" stroke="none" />
    </>
  ),
  chicken: (
    <>
      <ellipse cx="55" cy="52" rx="23" ry="18" />
      <circle cx="33" cy="31" r="10" />
      <path d="M27 21 c1 -5 5 -5 6 -1 1 -4 5 -5 6 -1 1 -4 5 -3 5 1" />
      <path d="M23 30 L13 34 L23 37 Z" />
      <path d="M28 39 c-1 4 1 6 3 6" />
      <path d="M39 33 C44 38 46 42 46 46" />
      <path d="M45 50 c6 -4 14 -3 18 3 -5 5 -13 5 -18 -3 Z" />
      <path d="M76 42 c9 -6 16 -4 20 1 -6 1 -8 4 -8 8" />
      <path d="M78 50 c10 -3 17 1 19 7 -6 -1 -9 1 -10 5" />
      <path d="M48 69 L46 82" />
      <path d="M62 69 L64 82" />
      <path d="M46 82 l-6 4 M46 82 l0 5 M46 82 l6 4" />
      <path d="M64 82 l-6 4 M64 82 l0 5 M64 82 l6 4" />
      <circle cx="31" cy="29" r="1.7" fill="currentColor" stroke="none" />
    </>
  ),
  rat: (
    <>
      <ellipse cx="55" cy="58" rx="23" ry="16" />
      <path d="M38 45 C27 43 17 47 12 54 C17 61 27 64 38 61" />
      <circle cx="40" cy="42" r="8.5" />
      <circle cx="12.5" cy="54" r="2.2" fill="currentColor" stroke="none" />
      <circle cx="26" cy="51" r="1.7" fill="currentColor" stroke="none" />
      <path d="M15 49 L9 46 M15 59 L9 62" />
      <path d="M78 56 C90 53 96 61 92 71 C89 79 80 81 74 77" />
      <path d="M82 58 l2 4 M87 61 l1 5 M89 67 l-1 5 M85 74 l-3 4" />
      <path d="M45 73 L43 83" />
      <path d="M58 74 L57 83" />
      <path d="M70 71 L72 82" />
      <path d="M40 83 h6 M54 83 h6 M69 82 h6" />
    </>
  ),
  hippo: (
    <>
      <ellipse cx="60" cy="56" rx="22" ry="15" />
      <ellipse cx="29" cy="50" rx="17" ry="14" />
      <path d="M14 54 c-2 5 2 9 8 9" />
      <circle cx="18" cy="47" r="2" fill="currentColor" stroke="none" />
      <circle cx="25" cy="45" r="2" fill="currentColor" stroke="none" />
      <path d="M18 57 c5 4 12 4 17 1" />
      <circle cx="24" cy="38" r="4" />
      <circle cx="36" cy="36" r="4" />
      <circle cx="24" cy="38" r="1.4" fill="currentColor" stroke="none" />
      <circle cx="36" cy="36" r="1.4" fill="currentColor" stroke="none" />
      <path d="M44 66 L43 82" />
      <path d="M56 70 L55 83" />
      <path d="M68 70 L69 83" />
      <path d="M78 64 L80 82" />
      <path d="M39 82 h8 M51 83 h8 M65 83 h8 M76 82 h8" />
      <path d="M82 51 c7 -2 9 3 6 7" />
    </>
  ),
  giraffe: (
    <>
      <ellipse cx="60" cy="62" rx="17" ry="12" />
      <path d="M50 57 C46 44 42 32 40 24" />
      <path d="M62 53 C56 40 51 30 48 23" />
      <ellipse cx="41" cy="18" rx="10" ry="7" transform="rotate(-16 41 18)" />
      <path d="M33 16 L28 13" />
      <path d="M36 10 L34 3" /><circle cx="34" cy="2.5" r="2.4" />
      <path d="M44 9 L44 2" /><circle cx="44" cy="1.8" r="2.4" />
      <circle cx="38" cy="16" r="1.6" fill="currentColor" stroke="none" />
      <path d="M52 71 L50 89" />
      <path d="M62 73 L61 89" />
      <path d="M70 72 L73 89" />
      <path d="M47 89 h6 M58 89 h6 M70 89 h6" />
      <path d="M77 57 c7 1 9 7 6 12" />
      <circle cx="56" cy="59" r="3.4" /><circle cx="66" cy="57" r="3.2" />
      <circle cx="62" cy="66" r="3" /><circle cx="72" cy="64" r="2.8" />
      <circle cx="52" cy="46" r="2.4" /><circle cx="47" cy="34" r="2.2" />
    </>
  ),
  cow: (
    <>
      <ellipse cx="58" cy="55" rx="22" ry="15" />
      <ellipse cx="27" cy="41" rx="13" ry="11.5" />
      <ellipse cx="21" cy="49" rx="8" ry="6" />
      <circle cx="18" cy="49" r="1.5" fill="currentColor" stroke="none" />
      <circle cx="24" cy="50" r="1.5" fill="currentColor" stroke="none" />
      <path d="M21 31 C15 28 17 22 22 24" />
      <path d="M34 29 C40 26 38 20 33 22" />
      <ellipse cx="14" cy="38" rx="6" ry="3.4" transform="rotate(-22 14 38)" />
      <ellipse cx="40" cy="36" rx="6" ry="3.4" transform="rotate(22 40 36)" />
      <circle cx="22" cy="38" r="1.7" fill="currentColor" stroke="none" />
      <circle cx="32" cy="37" r="1.7" fill="currentColor" stroke="none" />
      <path d="M52 47 c6 -3 11 0 10 5 -1 5 -8 6 -11 2 -2 -3 -1 -6 1 -7 Z" />
      <path d="M70 60 c5 -2 9 1 8 5 -1 4 -7 4 -9 1 -1 -2 -1 -5 1 -6 Z" />
      <path d="M52 68 c3 5 9 5 12 0" />
      <path d="M42 68 L40 83" />
      <path d="M54 70 L53 83" />
      <path d="M66 70 L67 83" />
      <path d="M76 65 L79 83" />
      <path d="M37 83 h6 M50 83 h6 M64 83 h6 M76 83 h6" />
      <path d="M80 47 c7 1 9 7 6 12 c-2 4 1 6 4 5" />
    </>
  ),
}

const SIZES = { sm: 20, md: 30, lg: 46, xl: 76 } as const

export function CreatureMark({
  creature,
  px,
  className = '',
}: {
  creature: Creature
  px: number
  className?: string
}) {
  return (
    <svg
      viewBox="0 0 100 96"
      width={px}
      height={px * 0.96}
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={3.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      role="img"
      aria-label={CREATURE_INFO[creature].label}
    >
      {PATHS[creature]}
    </svg>
  )
}

export function CreatureIcon({
  creature,
  size = 'md',
  showLabel = true,
}: {
  creature: Creature
  size?: keyof typeof SIZES
  showLabel?: boolean
}) {
  const info = CREATURE_INFO[creature]
  return (
    <span className="inline-flex items-center gap-2">
      <CreatureMark creature={creature} px={SIZES[size]} />
      {showLabel && <span className="font-display uppercase">{info.label}</span>}
    </span>
  )
}
