import { CREATURES, Creature, Hand, Instruction, MAX_PLAY_COUNT } from './types'

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function heldTypes(hand: Hand): Creature[] {
  return CREATURES.filter((c) => hand[c] > 0)
}

function monotype(hand: Hand): Creature | null {
  const held = heldTypes(hand)
  return held.length === 1 ? held[0] : null
}

/**
 * Generates one instruction (v2, Section 14). `forcedClaim` is set whenever
 * a pile is already open on the table — the claim can't change mid-pile,
 * only who's playing and whether they're lying this time.
 */
export function generateInstruction(
  hand: Hand,
  forcedClaim: Creature | null,
  truthBias = 0.5
): Instruction | null {
  const held = heldTypes(hand)
  if (held.length === 0) return null

  const mono = monotype(hand)
  const claim = forcedClaim ?? pick(CREATURES)
  const holdsClaim = hand[claim] > 0
  const nonClaimHeld = held.filter((h) => h !== claim)

  // Forced onto a truthful play if it's the only thing in hand, or wins the coin flip.
  const wantTruth = holdsClaim && (Math.random() < truthBias || nonClaimHeld.length === 0)

  if (wantTruth) {
    const count = Math.min(MAX_PLAY_COUNT, hand[claim])
    return { claim, truth: true, count, playedSoFar: Array(count).fill(claim) }
  }

  // LIE: can't claim the type that makes up the player's entire hand.
  if (forcedClaim === null && claim === mono) {
    return generateInstruction(hand, null, truthBias) // extremely rare re-roll
  }
  if (nonClaimHeld.length === 0) {
    // Can't lie at all this turn (hand is only the claim type) — fall back to truth.
    if (holdsClaim) {
      const count = Math.min(MAX_PLAY_COUNT, hand[claim])
      return { claim, truth: true, count, playedSoFar: Array(count).fill(claim) }
    }
    return null
  }
  const nonClaimCount = nonClaimHeld.reduce((s, c) => s + hand[c], 0)
  const count = Math.min(MAX_PLAY_COUNT, nonClaimCount)
  return { claim, truth: false, count, playedSoFar: [] }
}

/** Section 13 (v2): a minority of turns get a Detective bypass. */
export function rollDetectiveTurn(frequency: number): boolean {
  return Math.random() < frequency
}

/** Section 13: fairness-weighted skeptic selection, excluding the active player. */
export function pickSkeptic(
  players: { id: string; stats: { roundsSinceSkeptic: number } }[],
  activePlayerId: string
): string {
  const candidates = players.filter((p) => p.id !== activePlayerId)
  const weights = candidates.map((p) => 1 + p.stats.roundsSinceSkeptic)
  const total = weights.reduce((a, b) => a + b, 0)
  let r = Math.random() * total
  for (let i = 0; i < candidates.length; i++) {
    r -= weights[i]
    if (r <= 0) return candidates[i].id
  }
  return candidates[candidates.length - 1].id
}
