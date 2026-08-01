import { Player, TurnLogEntry } from './types'
import { handSize } from './deck'

/** What actually decides the game: points earned, minus cards still in hand. */
export function finalScore(p: Player): number {
  return p.score - handSize(p.hand)
}

export interface AwardResult {
  title: string
  icon: string
  playerId: string | null
  playerName: string | null
  value: string
  description: string
}

const MIN_SAMPLE = 3

export function computeAwards(players: Player[], turnLog: TurnLogEntry[]): AwardResult[] {
  const results: AwardResult[] = []

  // Best Liar — highest lie success rate, min 3 lies attempted
  const liars = players
    .filter((p) => p.stats.liesTotal >= MIN_SAMPLE)
    .map((p) => ({ p, rate: p.stats.liesSuccess / p.stats.liesTotal }))
    .sort((a, b) => b.rate - a.rate)
  results.push({
    title: 'Best Liar',
    icon: 'أكبر كداب',
    playerId: liars[0]?.p.id ?? null,
    playerName: liars[0]?.p.name ?? null,
    value: liars[0] ? `${Math.round(liars[0].rate * 100)}% success` : '—',
    description: 'Highest rate of lies that got past the table.',
  })

  // Worst Cheat — highest caught rate, min 3 lies attempted
  const caught = players
    .filter((p) => p.stats.liesTotal >= MIN_SAMPLE)
    .map((p) => ({ p, rate: p.stats.timesCaught / p.stats.liesTotal }))
    .sort((a, b) => b.rate - a.rate)
  results.push({
    title: 'Worst Cheat',
    icon: 'اتمسك',
    playerId: caught[0]?.p.id ?? null,
    playerName: caught[0]?.p.name ?? null,
    value: caught[0] ? `${Math.round(caught[0].rate * 100)}% caught` : '—',
    description: 'Got caught lying more than anyone else.',
  })

  // Best Skeptic — highest judge accuracy, min 3 calls made
  const skeptics = players
    .filter((p) => p.stats.judgeCallsTotal >= MIN_SAMPLE)
    .map((p) => ({ p, rate: p.stats.judgeCallsCorrect / p.stats.judgeCallsTotal }))
    .sort((a, b) => b.rate - a.rate)
  results.push({
    title: 'Best Skeptic',
    icon: 'عين صقر',
    playerId: skeptics[0]?.p.id ?? null,
    playerName: skeptics[0]?.p.name ?? null,
    value: skeptics[0] ? `${Math.round(skeptics[0].rate * 100)}% accurate` : '—',
    description: 'Most accurate at calling lies, Open and Detective combined.',
  })

  // Worst Skeptic — lowest judge accuracy, min 3 calls made
  const worstSkeptics = players
    .filter((p) => p.stats.judgeCallsTotal >= MIN_SAMPLE)
    .map((p) => ({ p, rate: p.stats.judgeCallsCorrect / p.stats.judgeCallsTotal }))
    .sort((a, b) => a.rate - b.rate)
  results.push({
    title: 'Worst Skeptic',
    icon: 'مش شايف',
    playerId: worstSkeptics[0]?.p.id ?? null,
    playerName: worstSkeptics[0]?.p.name ?? null,
    value: worstSkeptics[0] ? `${Math.round(worstSkeptics[0].rate * 100)}% accurate` : '—',
    description: 'Got the most calls wrong.',
  })

  // Longest Bluff Streak — from turn log, per player, consecutive survived lies
  const streakByPlayer: Record<string, number> = {}
  for (const p of players) streakByPlayer[p.id] = 0
  let best = { playerId: null as string | null, streak: 0 }
  const running: Record<string, number> = {}
  for (const p of players) running[p.id] = 0
  for (const entry of turnLog) {
    const wasLieAttempt = entry.truth === false
    if (!wasLieAttempt) continue
    const survived = entry.outcome === 'pile-survives' || entry.outcome === 'skeptic-missed-lie'
    if (survived) {
      running[entry.activePlayerId] = (running[entry.activePlayerId] ?? 0) + 1
      if (running[entry.activePlayerId] > best.streak) {
        best = { playerId: entry.activePlayerId, streak: running[entry.activePlayerId] }
      }
    } else {
      running[entry.activePlayerId] = 0
    }
  }
  const streakPlayer = players.find((p) => p.id === best.playerId)
  results.push({
    title: 'Longest Bluff Streak',
    icon: 'متتالية',
    playerId: best.playerId,
    playerName: streakPlayer?.name ?? null,
    value: best.streak > 0 ? `${best.streak} in a row` : '—',
    description: 'Most consecutive lies that were never caught.',
  })

  return results
}

export interface LeaderboardEntry {
  name: string
  gamesPlayed: number
  totalScore: number
  wins: number
  bestLiarCount: number
  bestSkepticCount: number
}

const STORAGE_KEY = 'khalbous-leaderboard-v1'

export function loadLeaderboard(): Record<string, LeaderboardEntry> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

export function saveLeaderboard(board: Record<string, LeaderboardEntry>) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(board))
  } catch {
    // storage unavailable — ignore silently
  }
}

export function recordGameResult(players: Player[], awards: AwardResult[]) {
  const board = loadLeaderboard()
  const maxScore = Math.max(...players.map((p) => finalScore(p)))
  for (const p of players) {
    const key = p.name.trim().toLowerCase()
    const existing = board[key] ?? {
      name: p.name,
      gamesPlayed: 0,
      totalScore: 0,
      wins: 0,
      bestLiarCount: 0,
      bestSkepticCount: 0,
    }
    existing.name = p.name
    existing.gamesPlayed += 1
    existing.totalScore += finalScore(p)
    if (finalScore(p) === maxScore) existing.wins += 1
    if (awards.find((a) => a.title === 'Best Liar')?.playerId === p.id) existing.bestLiarCount += 1
    if (awards.find((a) => a.title === 'Best Skeptic')?.playerId === p.id) existing.bestSkepticCount += 1
    board[key] = existing
  }
  saveLeaderboard(board)
}
