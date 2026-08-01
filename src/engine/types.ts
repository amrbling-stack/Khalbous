export type Creature = 'donkey' | 'chicken' | 'rat' | 'hippo' | 'giraffe' | 'cow'

export const CREATURES: Creature[] = ['donkey', 'chicken', 'rat', 'hippo', 'giraffe', 'cow']

export const CREATURE_INFO: Record<Creature, { label: string; ar: string }> = {
  donkey: { label: 'Donkey', ar: 'حمار' },
  chicken: { label: 'Chicken', ar: 'فرخة' },
  rat: { label: 'Rat', ar: 'فار' },
  hippo: { label: 'Hippo', ar: 'سيد قشطة' },
  giraffe: { label: 'Giraffe', ar: 'زرافة' },
  cow: { label: 'Cow', ar: 'بقرة' },
}

export type Hand = Record<Creature, number>

export function emptyHand(): Hand {
  return { donkey: 0, chicken: 0, rat: 0, hippo: 0, giraffe: 0, cow: 0 }
}

export interface PlayerStats {
  liesTotal: number
  liesSuccess: number
  timesCaught: number
  judgeCallsTotal: number
  judgeCallsCorrect: number
  currentLieStreak: number
  longestLieStreak: number
  roundsSinceSkeptic: number
}

export interface Player {
  id: string
  name: string
  hand: Hand
  score: number
  penaltyCount: number
  stats: PlayerStats
}

// Section 2 (v2): calling Khalbous is locked until the pile reaches this many
// cards. Below it, nothing can be called at all — the app just plays on.
export const CALL_FLOOR = 3

// Section 13 (v2): fraction of turns that get a Detective bypass — a single
// named Skeptic who may judge the play even while the pile is still locked.
export const DETECTIVE_FREQUENCY = 0.1

// Section 3 (v2): how many cards a truthful or lying play may cover at once.
export const MAX_PLAY_COUNT = 2

export type Phase =
  | 'setup'
  | 'dealing'
  | 'turn-hold' // hold-to-reveal gate for the active player's instruction
  | 'turn-select' // choosing which real card(s) to play as a lie
  | 'turn-confirm' // truthful play, or lie fully selected — ready to lay down
  | 'pile-safe' // brief, auto-advancing beat: pile below the call floor
  | 'pile-open' // pile at/above the call floor — anyone may call, timed
  | 'pick-caller' // identifying who at the table is calling Khalbous
  | 'detective-gate' // hold-to-reveal gate for the assigned Skeptic
  | 'detective-prompt' // Skeptic judges lie or truth
  | 'resolution' // shown only when a call actually resolved the pile
  | 'awards'

export interface Instruction {
  claim: Creature
  truth: boolean
  count: number
  playedSoFar: Creature[] // filled to `count` length before the play confirms
}

export interface PileCard {
  actualCard: Creature
  playerId: string
}

export interface Pile {
  claim: Creature | null // null only when the pile is empty
  cards: PileCard[]
}

export type EndReason = 'empty-hand' | 'round-cap' | null

export interface TurnLogEntry {
  round: number
  activePlayerId: string
  wasDetective: boolean
  skepticId: string | null
  claim: Creature
  truth: boolean
  count: number
  outcome:
    | 'khalbous-correct'
    | 'khalbous-wrong'
    | 'skeptic-correct-lie'
    | 'skeptic-wrong-lie'
    | 'skeptic-missed-lie'
    | 'skeptic-correct-truth'
    | 'pile-survives'
  accuserId: string | null
  pileSizeAtResolution: number | null
}

export interface ResolutionInfo {
  headline: string
  detail: string
  scoreDeltas: { playerId: string; delta: number }[]
  success: boolean | null // true = active player's lie held up / was trusted; false = caught or wrongly accused
}

export interface GameState {
  phase: Phase
  players: Player[]
  playerCount: number
  deckTotal: Record<Creature, number>
  round: number
  targetRounds: number
  endReason: EndReason

  dealingIndex: number
  pile: Pile
  rotationIndex: number
  activePlayerId: string | null

  isDetectiveTurn: boolean
  skepticId: string | null

  currentInstruction: Instruction | null

  lastResolution: ResolutionInfo | null
  turnLog: TurnLogEntry[]

  soundEnabled: boolean
  notificationsEnabled: boolean
}
