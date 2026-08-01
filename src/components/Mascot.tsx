/**
 * The box-art character: red hoodie, spiked black hair, sunglasses with cards
 * reflected in the lenses, two cards held up over the mouth.
 * Drawn flat and heavy so it reads at small sizes.
 */
export function Mascot({ px = 120, className = '' }: { px?: number; className?: string }) {
  return (
    <svg
      viewBox="0 0 200 200"
      width={px}
      height={px}
      className={className}
      role="img"
      aria-label="The Khalbous bluffer"
    >
      {/* hoodie shoulders */}
      <path
        d="M28 200 C30 150 52 128 78 120 L122 120 C148 128 170 150 172 200 Z"
        fill="#D6202B"
        stroke="#141210"
        strokeWidth="5"
        strokeLinejoin="round"
      />
      {/* face */}
      <path
        d="M66 66 C66 44 82 30 100 30 C118 30 134 44 134 66 L134 96 C134 118 118 132 100 132 C82 132 66 118 66 96 Z"
        fill="#F6E2D0"
        stroke="#141210"
        strokeWidth="5"
        strokeLinejoin="round"
      />
      {/* spiked hair */}
      <path
        d="M62 62 C60 34 78 18 100 18 C122 18 140 34 138 62 C132 52 126 50 120 54 C118 42 108 38 100 42 C92 38 82 42 80 54 C74 50 68 52 62 62 Z"
        fill="#141210"
      />
      {/* sunglasses */}
      <rect x="70" y="66" width="26" height="19" rx="3" fill="#141210" />
      <rect x="104" y="66" width="26" height="19" rx="3" fill="#141210" />
      <path d="M96 73 h8" stroke="#141210" strokeWidth="5" />
      <path d="M62 70 L70 68 M138 70 L130 68" stroke="#141210" strokeWidth="5" strokeLinecap="round" />
      {/* tiny reflected cards in each lens */}
      {[74, 82, 90, 108, 116, 124].map((x) => (
        <g key={x}>
          <rect x={x} y="69" width="6" height="13" rx="1" fill="#F2ECE1" stroke="#141210" strokeWidth="1" />
          <circle cx={x + 3} cy="75.5" r="1.6" fill="#141210" />
        </g>
      ))}
      {/* two cards fanned over the mouth */}
      <g>
        <rect
          x="72" y="96" width="34" height="48" rx="4"
          fill="#F2ECE1" stroke="#141210" strokeWidth="5"
          transform="rotate(-9 89 120)"
        />
        <rect
          x="96" y="96" width="34" height="48" rx="4"
          fill="#F2ECE1" stroke="#141210" strokeWidth="5"
          transform="rotate(9 113 120)"
        />
        <rect
          x="102" y="104" width="22" height="32" rx="2"
          fill="none" stroke="#D6202B" strokeWidth="3"
          transform="rotate(9 113 120)"
        />
      </g>
    </svg>
  )
}

/** The printed card back, used as a decorative motif. */
export function CardBack({ px = 88, className = '' }: { px?: number; className?: string }) {
  return (
    <svg viewBox="0 0 126 176" width={px} height={px * 1.4} className={className} aria-hidden>
      <rect x="2" y="2" width="122" height="172" rx="10" fill="#141210" stroke="#141210" strokeWidth="3" />
      <rect x="9" y="9" width="108" height="158" rx="6" fill="#8E1218" />
      <rect x="14" y="14" width="98" height="148" rx="4" fill="none" stroke="#F2ECE1" strokeWidth="2.5" />
      <circle cx="63" cy="66" r="30" fill="#141210" opacity="0.75" />
      <g transform="translate(63 66) scale(0.42) translate(-100 -100)">
        <Mascot px={200} />
      </g>
      <rect x="6" y="98" width="114" height="24" fill="#141210" transform="rotate(-2 63 110)" />
      <text
        x="63" y="110" textAnchor="middle" dominantBaseline="middle"
        fill="#F2ECE1" fontSize="16" fontFamily="Archivo Black, Impact, sans-serif"
        fontStyle="italic" transform="rotate(-2 63 110)"
      >
        KHALBOUS
      </text>
      <text
        x="63" y="140" textAnchor="middle" dominantBaseline="middle"
        fill="#F0333F" fontSize="20" fontFamily="Cairo, sans-serif" fontWeight="700"
      >
        خلبوص
      </text>
    </svg>
  )
}
