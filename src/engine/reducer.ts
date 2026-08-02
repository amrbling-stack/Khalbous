import {
  CALL_FLOOR,
  CREATURES,
  Creature,
  DETECTIVE_FREQUENCY,
  GameState,
  MAX_PLAY_COUNT,
  Player,
  TurnLogEntry,
} from './types'
import { dealHands, deckTotals, handSize } from './deck'
import { generateInstruction, pickSkeptic, rollDetectiveTurn } from './instructions'
import { resolveDetective, resolveOpenCall } from './scoring'
import { computeAwards, recordGameResult } from './awards'

export type Action =
  | { type: 'START_GAME'; names: string[]; targetRounds: number }
  | { type: 'START_GAME_NETWORKED'; names: string[]; targetRounds: number } // networked mode: deals and jumps straight to the first turn, no pass-the-phone dealing screen
  | { type: 'DEAL_NEXT' } // fired when the hold-to-reveal gesture releases
  | { type: 'TURN_RELEASE' } // hold-to-reveal released: truth plays instantly, lies go to selection
  | { type: 'SELECT_LIE_CARD'; card: Creature }
  | { type: 'DETECTIVE_GATE_RELEASE' }
  | { type: 'DETECTIVE_ANSWER'; saidLie: boolean }
  | { type: 'PICK_CALLER'; accuserId: string }
  | { type: 'TIMEOUT_NO_CALL' }
  | { type: 'CONTINUE_AFTER_RESOLUTION' }
  | { type: 'TOGGLE_SOUND' }
  | { type: 'TOGGLE_NOTIFICATIONS' }
  | { type: 'NEW_GAME' }
  | { type: 'RESTORE_STATE'; state: GameState }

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
    deckTotal: {} as Record<Creature, number>,
    round: 0,
    targetRounds: 25,
    endReason: null,
    dealingIndex: 0,
    pile: { claim: null, cards: [] },
    rotationIndex: 0,
    activePlayerId: null,
    isDetectiveTurn: false,
    skepticId: null,
    currentInstruction: null,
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

/** Begins the next turn, or ends the game if anyone's hand is empty or the round cap is hit. */
function startNextTurn(state: GameState): GameState {
  const anyEmpty = state.players.some((p) => handSize(p.hand) === 0)
  if (anyEmpty) {
    const awards = computeAwards(state.players, state.turnLog)
    recordGameResult(state.players, awards)
    return { ...state, phase: 'awards', endReason: 'empty-hand' }
  }

  const round = state.round + 1
  if (round > state.targetRounds) {
    const awards = computeAwards(state.players, state.turnLog)
    recordGameResult(state.players, awards)
    return { ...state, phase: 'awards', endReason: 'round-cap' }
  }

  const active = state.players[state.rotationIndex]
  const nextRotation = (state.rotationIndex + 1) % state.players.length
  const isDetectiveTurn = rollDetectiveTurn(DETECTIVE_FREQUENCY)

  let players = state.players
  let skepticId: string | null = null
  if (isDetectiveTurn) {
    skepticId = pickSkeptic(state.players, active.id)
    players = state.players.map((p) => ({
      ...p,
      stats: { ...p.stats, roundsSinceSkeptic: p.id === skepticId ? 0 : p.stats.roundsSinceSkeptic + 1 },
    }))
  }

  const instr = generateInstruction(active.hand, state.pile.claim)
  if (!instr) {
    // Truly nothing to play — skip this player silently, move to the next.
    return startNextTurn({
      ...state,
      players,
      round,
      rotationIndex: nextRotation,
      activePlayerId: active.id,
    })
  }

  return {
    ...state,
    players,
    round,
    rotationIndex: nextRotation,
    activePlayerId: active.id,
    isDetectiveTurn,
    skepticId,
    currentInstruction: instr,
    lastResolution: null,
    phase: 'turn-hold',
  }
}

/** Appends the confirmed play to the pile and routes to what happens next. */
function commitPlay(state: GameState): GameState {
  const instr = state.currentInstruction!
  const active = findPlayer(state, state.activePlayerId)
  const played = instr.truth ? Array(instr.count).fill(instr.claim) : instr.playedSoFar

  const hand = { ...active.hand }
  for (const c of played as Creature[]) hand[c] = Math.max(0, hand[c] - 1)

  const players = state.players.map((p) => (p.id === active.id ? { ...p, hand } : p))
  const cards = [
    ...state.pile.cards,
    ...played.map((c: Creature) => ({ actualCard: c, playerId: active.id })),
  ]
  const pile = { claim: state.pile.claim ?? instr.claim, cards }

  let next: GameState = { ...state, players, pile }

  if (state.isDetectiveTurn) {
    next = { ...next, phase: 'detective-gate' }
  } else if (cards.length < CALL_FLOOR) {
    next = { ...next, phase: 'pile-safe' }
  } else {
    next = { ...next, phase: 'pile-open' }
  }
  return next
}

function logTurn(state: GameState, entry: Omit<TurnLogEntry, 'round' | 'activePlayerId' | 'claim' | 'truth' | 'count' | 'wasDetective' | 'skepticId'>): TurnLogEntry {
  const instr = state.currentInstruction!
  return {
    round: state.round,
    activePlayerId: state.activePlayerId!,
    wasDetective: state.isDetectiveTurn,
    skepticId: state.skepticId,
    claim: instr.claim,
    truth: instr.truth,
    count: instr.count,
    ...entry,
  }
}

/** Applies a resolution's fate to hands/scores and records the turn. Clears the pile. */
function applyResolution(
  state: GameState,
  opts: {
    outcome: TurnLogEntry['outcome']
    pileFate: 'to-active' | 'to-caller'
    takerId: string
    scoreDeltas: { playerId: string; delta: number }[]
    headline: string
    detail: string
    accuserId: string | null
  }
): GameState {
  const instr = state.currentInstruction!
  let players = state.players.map((p) => ({ ...p, hand: { ...p.hand }, stats: { ...p.stats } }))

  const taker = players.find((p) => p.id === opts.takerId)!
  for (const card of state.pile.cards) {
    taker.hand[card.actualCard] += 1
  }
  taker.penaltyCount += state.pile.cards.length

  for (const sd of opts.scoreDeltas) {
    const p = players.find((pl) => pl.id === sd.playerId)
    if (p) p.score += sd.delta
  }

  const active = players.find((p) => p.id === state.activePlayerId)!
  const wasLie = !instr.truth
  if (opts.outcome === 'khalbous-correct' || opts.outcome === 'skeptic-correct-lie') {
    active.stats.liesTotal += 1
    active.stats.timesCaught += 1
  } else if (opts.outcome === 'khalbous-wrong' || opts.outcome === 'skeptic-missed-lie') {
    if (wasLie) {
      active.stats.liesTotal += 1
      active.stats.liesSuccess += 1
    }
  }
  if (opts.accuserId) {
    const accuser = players.find((p) => p.id === opts.accuserId)
    if (accuser) {
      accuser.stats.judgeCallsTotal += 1
      if (opts.outcome === 'khalbous-correct') accuser.stats.judgeCallsCorrect += 1
    }
  }
  if (state.isDetectiveTurn && state.skepticId) {
    const skeptic = players.find((p) => p.id === state.skepticId)
    if (skeptic) {
      skeptic.stats.judgeCallsTotal += 1
      if (opts.outcome === 'skeptic-correct-lie' || opts.outcome === 'skeptic-correct-truth') {
        skeptic.stats.judgeCallsCorrect += 1
      }
    }
  }

  const logEntry = logTurn(state, {
    outcome: opts.outcome,
    accuserId: opts.accuserId,
    pileSizeAtResolution: state.pile.cards.length,
  })

  return {
    ...state,
    players,
    pile: { claim: null, cards: [] },
    phase: 'resolution',
    lastResolution: {
      headline: opts.headline,
      detail: opts.detail,
      scoreDeltas: opts.scoreDeltas,
      success: opts.pileFate === 'to-active' ? false : true,
    },
    turnLog: [...state.turnLog, logEntry],
  }
}

/** Pile survives untouched: log it, clear detective flags, hand off to the next turn. */
function pileSurvives(state: GameState, outcome: TurnLogEntry['outcome'] = 'pile-survives'): GameState {
  const logEntry = logTurn(state, { outcome, accuserId: null, pileSizeAtResolution: null })
  return startNextTurn({ ...state, turnLog: [...state.turnLog, logEntry], isDetectiveTurn: false, skepticId: null })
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
      }
    }

    case 'START_GAME_NETWORKED': {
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
      const dealt: GameState = {
        ...initialState(),
        players,
        playerCount: players.length,
        deckTotal: deckTotals(players.length),
        targetRounds: action.targetRounds,
        soundEnabled: state.soundEnabled,
        notificationsEnabled: state.notificationsEnabled,
        dealingIndex: players.length,
        rotationIndex: 0,
      }
      return startNextTurn(dealt)
    }

    case 'DEAL_NEXT': {
      const nextIndex = state.dealingIndex + 1
      if (nextIndex >= state.players.length) {
        return startNextTurn({ ...state, dealingIndex: nextIndex, rotationIndex: 0 })
      }
      return { ...state, dealingIndex: nextIndex }
    }

    case 'TURN_RELEASE': {
      const instr = state.currentInstruction!
      if (instr.truth) return commitPlay(state)
      return { ...state, phase: 'turn-select' }
    }

    case 'SELECT_LIE_CARD': {
      const instr = state.currentInstruction!
      const playedSoFar = [...instr.playedSoFar, action.card]
      const updated = { ...instr, playedSoFar }
      const withInstr = { ...state, currentInstruction: updated }
      if (playedSoFar.length >= instr.count) return commitPlay(withInstr)
      return withInstr
    }

    case 'DETECTIVE_GATE_RELEASE':
      return { ...state, phase: 'detective-prompt' }

    case 'DETECTIVE_ANSWER': {
      const instr = state.currentInstruction!
      const wasLie = !instr.truth
      const res = resolveDetective(wasLie, action.saidLie)
      if (res.pileFate === 'survives') {
        return pileSurvives(state, 'skeptic-correct-truth')
      }
      const takerId = res.pileFate === 'to-active' ? state.activePlayerId! : state.skepticId!
      return applyResolution(state, {
        outcome: res.outcome,
        pileFate: res.pileFate as 'to-active' | 'to-caller',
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

    case 'PICK_CALLER': {
      const instr = state.currentInstruction!
      const wasLie = !instr.truth
      const res = resolveOpenCall(wasLie)
      const takerId = res.pileFate === 'to-active' ? state.activePlayerId! : action.accuserId
      return applyResolution(state, {
        outcome: res.outcome,
        pileFate: res.pileFate,
        takerId,
        scoreDeltas: [
          { playerId: action.accuserId, delta: res.callerDelta },
          { playerId: state.activePlayerId!, delta: res.activeDelta },
        ],
        headline: res.headline,
        detail: res.detail,
        accuserId: action.accuserId,
      })
    }

    case 'TIMEOUT_NO_CALL':
      return pileSurvives(state)

    case 'CONTINUE_AFTER_RESOLUTION':
      return startNextTurn(state)

    case 'TOGGLE_SOUND':
      return { ...state, soundEnabled: !state.soundEnabled }

    case 'TOGGLE_NOTIFICATIONS':
      return { ...state, notificationsEnabled: !state.notificationsEnabled }

    case 'NEW_GAME':
      return { ...initialState(), soundEnabled: state.soundEnabled, notificationsEnabled: state.notificationsEnabled }

    case 'RESTORE_STATE':
      return action.state

    default:
      return state
  }
}
