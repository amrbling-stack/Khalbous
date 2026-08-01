export type PileFate = 'to-active' | 'to-caller' | 'survives'

export interface CallResolution {
  outcome: 'khalbous-correct' | 'khalbous-wrong'
  pileFate: 'to-active' | 'to-caller'
  callerDelta: number
  activeDelta: number
  headline: string
  detail: string
}

/** An open Khalbous call once the pile is at or above the call floor. */
export function resolveOpenCall(wasLie: boolean): CallResolution {
  if (wasLie) {
    return {
      outcome: 'khalbous-correct',
      pileFate: 'to-active',
      callerDelta: 1,
      activeDelta: 0,
      headline: 'Khalbous!',
      detail: 'It was a lie — the caller scores, the whole pile lands back on the liar.',
    }
  }
  return {
    outcome: 'khalbous-wrong',
    pileFate: 'to-caller',
    callerDelta: -1,
    activeDelta: 1,
    headline: 'Bad call',
    detail: 'It was the truth — the caller takes the whole pile and drops a point.',
  }
}

export interface DetectiveResolution {
  outcome:
    | 'skeptic-correct-lie'
    | 'skeptic-wrong-lie'
    | 'skeptic-missed-lie'
    | 'skeptic-correct-truth'
  pileFate: PileFate
  skepticDelta: number
  activeDelta: number
  headline: string
  detail: string
}

/**
 * Detective bypass: the named Skeptic alone may judge this specific play,
 * even while the pile is still below the call floor. A correct truth read
 * doesn't resolve anything — the pile just keeps growing.
 */
export function resolveDetective(wasLie: boolean, skepticSaidLie: boolean): DetectiveResolution {
  if (skepticSaidLie && wasLie) {
    return {
      outcome: 'skeptic-correct-lie',
      pileFate: 'to-active',
      skepticDelta: 2,
      activeDelta: 0,
      headline: 'Khalbous!',
      detail: 'The Skeptic read the lie. The whole pile lands back on the liar.',
    }
  }
  if (skepticSaidLie && !wasLie) {
    return {
      outcome: 'skeptic-wrong-lie',
      pileFate: 'to-caller',
      skepticDelta: -2,
      activeDelta: 1,
      headline: 'Bad read',
      detail: 'It was the truth. The Skeptic takes the whole pile and drops two points.',
    }
  }
  if (!skepticSaidLie && wasLie) {
    return {
      outcome: 'skeptic-missed-lie',
      pileFate: 'to-caller',
      skepticDelta: 0,
      activeDelta: 1,
      headline: 'Fooled',
      detail: 'It was a lie the Skeptic missed. They take the whole pile as the price.',
    }
  }
  return {
    outcome: 'skeptic-correct-truth',
    pileFate: 'survives',
    skepticDelta: 0,
    activeDelta: 0,
    headline: 'Read it right',
    detail: 'True, and the Skeptic knew it. The pile keeps building.',
  }
}
