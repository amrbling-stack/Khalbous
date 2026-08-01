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
  judgeCallsTotal: number // as accuser (Open) or skeptic (Detective)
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
  penaltyCount: number // total extra cards taken as penalties (messiness indicator)
  stats: PlayerStats
}

export type TurnType = 'open' | 'detective'

export type Phase =
  | 'setup'
  | 'dealing'
  | 'turn-announce'
  | 'instruction-gate'
  | 'instruction'
  | 'lie-card-select'
  | 'awaiting-play'
  | 'open-challenge'
  | 'detective-gate'
  | 'detective-prompt'
  | 'resolution'
  | 'purge-announce'
  | 'awards'

export interface Instruction {
  claim: Creature
  truth: boolean
  actualCard: Creature | null // chosen once player confirms which real card they play
}

export interface EscalationCard {
  claim: Creature
  truth: boolean
  actualCard: Creature
  resolved: boolean
}

export interface TurnLogEntry {
  round: number
  activePlayerId: string
  turnType: TurnType
  skepticId: string | null
  claim: Creature
  truth: boolean
  actualCard: Creature
  outcome: 'caught' | 'wrongly-accused' | 'lie-succeeded' | 'truth-passed' | 'skeptic-correct-lie' | 'skeptic-wrong-lie' | 'skeptic-correct-truth' | 'skeptic-wrong-truth'
  accuserId: string | null
  cardFate: 'return-to-active' | 'go-to-caller' | 'unclaimed'
  isEscalationCard: boolean
}

export interface PurgePool {
  creature: Creature
  count: number
  contributions: Record<string, number>
}

export interface GameState {
  phase: Phase
  players: Player[]
  playerCount: number
  copiesPerCreature: number
  deckTotal: Record<Creature, number>
  claimedCount: Record<Creature, number>
  tippedOver: Record<Creature, boolean>
  rotationIndex: number
  activePlayerId: string | null
  skepticId: string | null
  turnType: TurnType | null
  round: number
  targetRounds: number
  roundsSincePurge: number
  nextPurgeThreshold: number
  purgePool: PurgePool | null
  purgePoolArmed: boolean // true once a pool exists and is waiting to be dumped
  currentInstruction: Instruction | null
  escalationChain: EscalationCard[]
  escalationIndex: number // which card in chain is currently live
  dealingIndex: number
  dealingRevealed: boolean
  lastResolution: {
    headline: string
    detail: string
    scoreDeltas: { playerId: string; delta: number }[]
    success: boolean | null
  } | null
  turnLog: TurnLogEntry[]
  soundEnabled: boolean
  notificationsEnabled: boolean
}
