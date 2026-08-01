import { CREATURES, Creature, Hand, Instruction } from './types'

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

/** Types the player is holding zero of — candidates for a "clean lie". */
function zeroCountTypes(hand: Hand): Creature[] {
  return CREATURES.filter((c) => hand[c] === 0)
}

/** Types the player actually holds — candidates for a truthful claim. */
function heldTypes(hand: Hand): Creature[] {
  return CREATURES.filter((c) => hand[c] > 0)
}

/** The single type that makes up the player's *entire* hand, if any. */
function monotype(hand: Hand): Creature | null {
  const held = heldTypes(hand)
  return held.length === 1 ? held[0] : null
}

function nearCeilingOrder(claimed: Record<Creature, number>, deckTotal: Record<Creature, number>, candidates: Creature[]): Creature[] {
  return [...candidates].sort((a, b) => claimed[b] / deckTotal[b] - claimed[a] / deckTotal[a])
}

export interface InstructionContext {
  claimed: Record<Creature, number>
  deckTotal: Record<Creature, number>
  forcedClaim?: Creature // used for escalation cards, which must keep the same claim
}

/**
 * Generates one instruction card (Section 14). Returns null only if the
 * player has zero cards in hand and truly nothing can be instructed.
 */
export function generateInstruction(hand: Hand, ctx: InstructionContext, truthBias = 0.5): Instruction | null {
  const held = heldTypes(hand)
  if (held.length === 0) return null

  const mono = monotype(hand)
  const wantTruth = ctx.forcedClaim ? hand[ctx.forcedClaim] > 0 : Math.random() < truthBias

  if (ctx.forcedClaim) {
    // Escalation: claim type is fixed. Decide TRUTH/LIE for this specific card only.
    const claim = ctx.forcedClaim
    if (hand[claim] > 0 && (Math.random() < truthBias || held.filter((h) => h !== claim).length === 0)) {
      return { claim, truth: true, actualCard: claim }
    }
    // LIE with fixed claim: need a card in hand that isn't the claim type
    const nonClaim = held.filter((h) => h !== claim)
    if (nonClaim.length === 0) {
      // Can't lie (hand is only the claim type) — fall back to truth if possible
      if (hand[claim] > 0) return { claim, truth: true, actualCard: claim }
      return null
    }
    const actual = pick(nonClaim)
    return { claim, truth: false, actualCard: actual }
  }

  if (wantTruth) {
    // TRUTH: claim must be a held type. Bias 70% toward near-ceiling.
    const ordered = nearCeilingOrder(ctx.claimed, ctx.deckTotal, held)
    const claim = Math.random() < 0.7 ? ordered[0] : pick(held)
    return { claim, truth: true, actualCard: claim }
  }

  // LIE: claim can be anything except the player's monotype (if they have one).
  const allowedClaims = CREATURES.filter((c) => c !== mono)
  const zeros = zeroCountTypes(hand).filter((c) => allowedClaims.includes(c))
  let claim: Creature
  if (zeros.length > 0 && Math.random() < 0.7) {
    claim = pick(zeros)
  } else {
    claim = pick(allowedClaims)
  }
  const nonClaim = held.filter((h) => h !== claim)
  if (nonClaim.length === 0) {
    // Shouldn't happen given the monotype exclusion, but guard anyway.
    const claimFallback = pick(zeroCountTypes(hand).length > 0 ? zeroCountTypes(hand) : CREATURES.filter((c) => c !== mono))
    const nc = held.filter((h) => h !== claimFallback)
    if (nc.length === 0) return { claim: held[0], truth: true, actualCard: held[0] }
    return { claim: claimFallback, truth: false, actualCard: pick(nc) }
  }
  const actual = pick(nonClaim)
  return { claim, truth: false, actualCard: actual }
}

/** Section 13: roughly 1 in 5 turns is a Detective Round. */
export function rollTurnType(): 'open' | 'detective' {
  return Math.random() < 0.2 ? 'detective' : 'open'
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

/** Section 15: escalation trigger — roughly 1 in 10-15 unchallenged plays. */
export function shouldEscalate(chainLength: number): boolean {
  if (chainLength >= 3) return false
  return Math.random() < 1 / 12
}

/** Section 16: pick a Purge creature, favoring ones not near their claim ceiling. */
export function pickPurgeCreature(claimed: Record<Creature, number>, deckTotal: Record<Creature, number>): Creature {
  const ordered = [...CREATURES].sort((a, b) => claimed[a] / deckTotal[a] - claimed[b] / deckTotal[b])
  const poolSize = Math.min(3, ordered.length)
  return pick(ordered.slice(0, poolSize))
}

/** Section 16: rounds between Purges, recommended once every 6-8 turns. */
export function rollPurgeThreshold(): number {
  return 6 + Math.floor(Math.random() * 3) // 6, 7, or 8
}
