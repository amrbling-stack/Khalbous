import { CREATURES, Creature, GameState, Player, TurnLogEntry, emptyHand } from './types'
import { dealHands, deckTotals } from './deck'
import {
  generateInstruction,
  pickPurgeCreature,
  pickSkeptic,
  rollPurgeThreshold,
  rollTurnType,
  shouldEscalate,
} from './instructions'
import { resolveDetective, resolveOpen } from './scoring'
import { computeAwards, recordGameResult } from './awards'

export type Action =
  | { type: 'START_GAME'; names: string[]; targetRounds: number }
  | { type: 'DEAL_REVEAL' }
  | { type: 'DEAL_NEXT' }
  | { type: 'ACK_TURN_ANNOUNCE' }
  | { type: 'GATE_OPEN_INSTRUCTION' }
  | { type: 'ACK_INSTRUCTION' }
  | { type: 'SELECT_LIE_CARD'; card: Creature }
  | { type: 'CONFIRM_PLAYED' }
  | { type: 'OPEN_CALL_CHEAT'; accuserId: string }
  | { type: 'OPEN_NO_CALL' }
  | { type: 'DETECTIVE_GATE_OPEN' }
  | { type: 'DETECTIVE_ANSWER'; saidLie: boolean }
  | { type: 'CONTINUE_AFTER_RESOLUTION' }
  | { type: 'ACK_PURGE' }
  | { type: 'TOGGLE_SOUND' }
  | { type: 'TOGGLE_NOTIFICATIONS' }
  | { type: 'NEW_GAME' }

function makeId(prefix: string, i: number) {
  return `${prefix}-${i}-${Math.random().toString(36).slice(2, 7)}`
}

function freshStats() {
  return {
    liesTotal: 0,
    liesSuccess: 0,
    timesCaught: 0,
    judgeCallsTotal: 0,
    judgeCallsCorrect: 0,
    currentLieStreak: 0,
    longestLieStreak: 0,
    roundsSinceSkeptic: 0,
  }
}

export function initialState(): GameState {
  return {
    phase: 'setup',
    players: [],
    playerCount: 0,
    copiesPerCreature: 0,
    deckTotal: {} as Record<Creature, number>,
    claimedCount: { donkey: 0, chicken: 0, rat: 0, hippo: 0, giraffe: 0, cow: 0 },
    tippedOver: { donkey: false, chicken: false, rat: false, hippo: false, giraffe: false, cow: false },
    rotationIndex: 0,
    activePlayerId: null,
    skepticId: null,
    turnType: null,
    round: 0,
    targetRounds: 25,
    roundsSincePurge: 0,
    nextPurgeThreshold: rollPurgeThreshold(),
    purgePool: null,
    purgePoolArmed: false,
    currentInstruction: null,
    escalationChain: [],
    escalationIndex: 0,
    dealingIndex: 0,
    dealingRevealed: false,
    lastResolution: null,
    turnLog: [],
    soundEnabled: true,
    notificationsEnabled: true,
  }
}

function findPlayer(state: GameState, id: string | null): Player {
  const p = state.players.find((pl) => pl.id === id)
  if (!p) throw new Error(`player not found: ${id}`)
  return p
}

/** Sets up the next round slot: decides Purge vs. normal turn, or ends the game. */
function startNextRound(state: GameState): GameState {
  const round = state.round + 1
  if (round > state.targetRounds) {
    const awards = computeAwards(state.players, state.turnLog)
    recordGameResult(state.players, awards)
    return { ...state, round: state.round, phase: 'awards' }
  }

  const wantsPurge = state.roundsSincePurge >= state.nextPurgeThreshold && !state.purgePoolArmed

  if (wantsPurge) {
    const creature = pickPurgeCreature(state.claimedCount, state.deckTotal)
    const contributions: Record<string, number> = {}
    const players = state.players.map((p) => {
      const amount = p.hand[creature]
      if (amount > 0) contributions[p.id] = amount
      return { ...p, hand: { ...p.hand, [creature]: 0 } }
    })
    const poolCount = Object.values(contributions).reduce((a, b) => a + b, 0)
    return {
      ...state,
      players,
      round,
      phase: 'purge-announce',
      purgePool: { creature, count: poolCount, contributions },
      purgePoolArmed: true,
      roundsSincePurge: 0,
      nextPurgeThreshold: rollPurgeThreshold(),
      turnType: null,
      activePlayerId: null,
      skepticId: null,
    }
  }

  const turnType = rollTurnType()
  const activePlayer = state.players[state.rotationIndex]
  const nextRotation = (state.rotationIndex + 1) % state.players.length
  let skepticId: string | null = null
  let players = state.players
  if (turnType === 'detective') {
    skepticId = pickSkeptic(state.players, activePlayer.id)
    players = state.players.map((p) => ({
      ...p,
      stats: { ...p.stats, roundsSinceSkeptic: p.id === skepticId ? 0 : p.stats.roundsSinceSkeptic + 1 },
    }))
  }

  return {
    ...state,
    players,
    round,
    rotationIndex: nextRotation,
    activePlayerId: activePlayer.id,
    skepticId,
    turnType,
    roundsSincePurge: state.roundsSincePurge + 1,
    phase: 'turn-announce',
    escalationChain: [],
    escalationIndex: 0,
    currentInstruction: null,
    lastResolution: null,
  }
}

function updateClaimTracker(state: GameState, creature: Creature): GameState {
  const claimedCount = { ...state.claimedCount, [creature]: state.claimedCount[creature] + 1 }
  const tippedOver = { ...state.tippedOver }
  if (claimedCount[creature] > state.deckTotal[creature]) tippedOver[creature] = true
  return { ...state, claimedCount, tippedOver }
}

function applyResolution(
  state: GameState,
  opts: {
    outcome: TurnLogEntry['outcome']
    cardFate: 'return-to-active' | 'go-to-caller' | 'unclaimed'
    takerId: string | null // who ends up holding the card, if anyone
    scoreDeltas: { playerId: string; delta: number }[]
    headline: string
    detail: string
    accuserId: string | null
  }
): GameState {
  const instr = state.currentInstruction!
  const actualCard = instr.actualCard!
  let players = state.players.map((p) => ({ ...p, hand: { ...p.hand }, stats: { ...p.stats } }))

  // Apply hand movement
  if (opts.cardFate === 'unclaimed') {
    const active = players.find((p) => p.id === state.activePlayerId)!
    active.hand[actualCard] = Math.max(0, active.hand[actualCard] - 1)
  } else if (opts.cardFate === 'go-to-caller') {
    const active = players.find((p) => p.id === state.activePlayerId)!
    active.hand[actualCard] = Math.max(0, active.hand[actualCard] - 1)
    const taker = players.find((p) => p.id === opts.takerId)!
    taker.hand[actualCard] += 1
    taker.penaltyCount += 1
  } else if (opts.cardFate === 'return-to-active') {
    const active = players.find((p) => p.id === state.activePlayerId)!
    active.penaltyCount += 1
  }

  // Purge pool dump onto whoever just took a penalty card
  let purgePool = state.purgePool
  let purgePoolArmed = state.purgePoolArmed
  let dumpNote = ''
  if (opts.cardFate !== 'unclaimed' && purgePoolArmed && purgePool) {
    const takerId = opts.cardFate === 'return-to-active' ? state.activePlayerId : opts.takerId
    const taker = players.find((p) => p.id === takerId)!
    taker.hand[purgePool.creature] += purgePool.count
    taker.penaltyCount += purgePool.count
    dumpNote = ` The Purge pool (${purgePool.count} cards) dumps onto ${taker.name}!`
    purgePool = null
    purgePoolArmed = false
  }

  // Apply score deltas
  for (const sd of opts.scoreDeltas) {
    const p = players.find((pl) => pl.id === sd.playerId)
    if (p) p.score += sd.delta
  }

  // Apply stat updates
  const active = players.find((p) => p.id === state.activePlayerId)!
  const wasLie = !instr.truth
  if (opts.outcome === 'caught' || opts.outcome === 'skeptic-correct-lie') {
    active.stats.liesTotal += 1
    active.stats.timesCaught += 1
  } else if (opts.outcome === 'lie-succeeded' || opts.outcome === 'skeptic-wrong-truth') {
    active.stats.liesTotal += 1
    active.stats.liesSuccess += 1
  }
  if (opts.accuserId) {
    const accuser = players.find((p) => p.id === opts.accuserId)
    if (accuser) {
      accuser.stats.judgeCallsTotal += 1
      if (opts.outcome === 'caught') accuser.stats.judgeCallsCorrect += 1
    }
  }
  if (state.turnType === 'detective' && state.skepticId) {
    const skeptic = players.find((p) => p.id === state.skepticId)
    if (skeptic) {
      skeptic.stats.judgeCallsTotal += 1
      if (opts.outcome === 'skeptic-correct-lie' || opts.outcome === 'skeptic-correct-truth') {
        skeptic.stats.judgeCallsCorrect += 1
      }
    }
  }

  const logEntry: TurnLogEntry = {
    round: state.round,
    activePlayerId: state.activePlayerId!,
    turnType: state.turnType!,
    skepticId: state.skepticId,
    claim: instr.claim,
    truth: instr.truth,
    actualCard,
    outcome: opts.outcome,
    accuserId: opts.accuserId,
    cardFate: opts.cardFate,
    isEscalationCard: state.escalationIndex > 0,
  }

  return {
    ...state,
    players,
    purgePool,
    purgePoolArmed,
    phase: 'resolution',
    lastResolution: {
      headline: opts.headline,
      detail: opts.detail + dumpNote,
      scoreDeltas: opts.scoreDeltas,
      success: wasLie ? opts.cardFate !== 'return-to-active' && opts.cardFate !== 'go-to-caller' : null,
    },
    turnLog: [...state.turnLog, logEntry],
  }
}

export function gameReducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'START_GAME': {
      const names = action.names.filter((n) => n.trim().length > 0)
      const hands = dealHands(names.length)
      const players: Player[] = names.map((name, i) => ({
        id: makeId('p', i),
        name: name.trim(),
        hand: hands[i],
        score: 0,
        penaltyCount: 0,
        stats: freshStats(),
      }))
      return {
        ...initialState(),
        players,
        playerCount: players.length,
        deckTotal: deckTotals(players.length),
        targetRounds: action.targetRounds,
        soundEnabled: state.soundEnabled,
        notificationsEnabled: state.notificationsEnabled,
        phase: 'dealing',
        dealingIndex: 0,
        dealingRevealed: false,
      }
    }

    case 'DEAL_REVEAL':
      return { ...state, dealingRevealed: true }

    case 'DEAL_NEXT': {
      const nextIndex = state.dealingIndex + 1
      if (nextIndex >= state.players.length) {
        return startNextRound({ ...state, dealingIndex: nextIndex, dealingRevealed: false })
      }
      return { ...state, dealingIndex: nextIndex, dealingRevealed: false }
    }

    case 'ACK_TURN_ANNOUNCE':
      return { ...state, phase: 'instruction-gate' }

    case 'GATE_OPEN_INSTRUCTION': {
      const active = findPlayer(state, state.activePlayerId)
      const instr = generateInstruction(active.hand, { claimed: state.claimedCount, deckTotal: state.deckTotal })
      if (!instr) {
        // Empty hand — nothing to instruct. Skip turn gracefully.
        const skipped = {
          ...state,
          phase: 'resolution' as const,
          lastResolution: {
            headline: `${active.name} has no cards left`,
            detail: 'Nothing to play — this turn is skipped.',
            scoreDeltas: [],
            success: null,
          },
        }
        return skipped
      }
      return { ...state, currentInstruction: instr, phase: 'instruction' }
    }

    case 'ACK_INSTRUCTION': {
      const instr = state.currentInstruction!
      if (instr.truth) return { ...state, phase: 'awaiting-play' }
      return { ...state, phase: 'lie-card-select' }
    }

    case 'SELECT_LIE_CARD': {
      const instr = state.currentInstruction!
      return { ...state, currentInstruction: { ...instr, actualCard: action.card }, phase: 'awaiting-play' }
    }

    case 'CONFIRM_PLAYED': {
      const instr = state.currentInstruction!
      let next = updateClaimTracker(state, instr.claim)
      next = { ...next, phase: next.turnType === 'open' ? 'open-challenge' : 'detective-gate' }
      return next
    }

    case 'OPEN_CALL_CHEAT': {
      const instr = state.currentInstruction!
      const wasLie = !instr.truth
      const res = resolveOpen(wasLie, true)
      const takerId = res.cardFate === 'return-to-active' ? state.activePlayerId : action.accuserId
      return applyResolution(state, {
        outcome: res.outcome,
        cardFate: res.cardFate,
        takerId,
        scoreDeltas: [
          { playerId: action.accuserId, delta: res.accuserDelta },
          { playerId: state.activePlayerId!, delta: res.activeDelta },
        ],
        headline: res.headline,
        detail: res.detail,
        accuserId: action.accuserId,
      })
    }

    case 'OPEN_NO_CALL': {
      const instr = state.currentInstruction!
      const wasLie = !instr.truth
      const res = resolveOpen(wasLie, false)
      return applyResolution(state, {
        outcome: res.outcome,
        cardFate: res.cardFate,
        takerId: null,
        scoreDeltas: [{ playerId: state.activePlayerId!, delta: res.activeDelta }],
        headline: res.headline,
        detail: res.detail,
        accuserId: null,
      })
    }

    case 'DETECTIVE_GATE_OPEN':
      return { ...state, phase: 'detective-prompt' }

    case 'DETECTIVE_ANSWER': {
      const instr = state.currentInstruction!
      const wasLie = !instr.truth
      const res = resolveDetective(wasLie, action.saidLie)
      const takerId =
        res.cardFate === 'return-to-active' ? state.activePlayerId : res.cardFate === 'go-to-caller' ? state.skepticId : null
      return applyResolution(state, {
        outcome: res.outcome,
        cardFate: res.cardFate,
        takerId,
        scoreDeltas: [
          { playerId: state.skepticId!, delta: res.skepticDelta },
          { playerId: state.activePlayerId!, delta: res.activeDelta },
        ],
        headline: res.headline,
        detail: res.detail,
        accuserId: null,
      })
    }

    case 'CONTINUE_AFTER_RESOLUTION': {
      const lastLog = state.turnLog[state.turnLog.length - 1]
      const canEscalate =
        state.turnType === 'open' &&
        lastLog &&
        lastLog.round === state.round &&
        (lastLog.outcome === 'lie-succeeded' || lastLog.outcome === 'truth-passed') &&
        shouldEscalate(state.escalationChain.length)

      if (canEscalate) {
        const active = findPlayer(state, state.activePlayerId)
        const nextCard = generateInstruction(active.hand, {
          claimed: state.claimedCount,
          deckTotal: state.deckTotal,
          forcedClaim: state.currentInstruction!.claim,
        })
        if (nextCard) {
          const prev = state.currentInstruction!
          return {
            ...state,
            currentInstruction: nextCard,
            escalationChain: [
              ...state.escalationChain,
              { claim: prev.claim, truth: prev.truth, actualCard: prev.actualCard!, resolved: true },
            ],
            escalationIndex: state.escalationIndex + 1,
            phase: 'instruction-gate',
            lastResolution: null,
          }
        }
      }
      return startNextRound(state)
    }

    case 'ACK_PURGE':
      return startNextRound(state)

    case 'TOGGLE_SOUND':
      return { ...state, soundEnabled: !state.soundEnabled }

    case 'TOGGLE_NOTIFICATIONS':
      return { ...state, notificationsEnabled: !state.notificationsEnabled }

    case 'NEW_GAME':
      return { ...initialState(), soundEnabled: state.soundEnabled, notificationsEnabled: state.notificationsEnabled }

    default:
      return state
  }
}
