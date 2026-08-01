import { CREATURES, Creature, Hand, emptyHand } from './types'

// Section 2: copies per creature scale with player count
export function copiesForPlayerCount(playerCount: number): number {
  if (playerCount <= 3) return 5
  return 6
}

export function deckTotals(playerCount: number): Record<Creature, number> {
  const copies = copiesForPlayerCount(playerCount)
  const totals = {} as Record<Creature, number>
  for (const c of CREATURES) totals[c] = copies
  return totals
}

export function totalCards(playerCount: number): number {
  return copiesForPlayerCount(playerCount) * CREATURES.length
}

/**
 * App-Guided Deal (Section 3): shuffles internally and deals hands as evenly
 * as possible. Returns one Hand per player, all cards distributed exactly.
 */
export function dealHands(playerCount: number): Hand[] {
  const copies = copiesForPlayerCount(playerCount)
  // Build the full deck as a flat array, then shuffle
  const deck: Creature[] = []
  for (const c of CREATURES) {
    for (let i = 0; i < copies; i++) deck.push(c)
  }
  // Fisher-Yates shuffle
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[deck[i], deck[j]] = [deck[j], deck[i]]
  }
  const hands: Hand[] = Array.from({ length: playerCount }, () => emptyHand())
  deck.forEach((card, idx) => {
    hands[idx % playerCount][card]++
  })
  return hands
}

export function handSize(hand: Hand): number {
  return CREATURES.reduce((sum, c) => sum + hand[c], 0)
}

export function handDescription(hand: Hand): string {
  const parts = CREATURES.filter((c) => hand[c] > 0).map((c) => `${hand[c]} ${c}`)
  return parts.join(', ')
}
