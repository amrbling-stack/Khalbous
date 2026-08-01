export type CardFate = 'return-to-active' | 'go-to-caller' | 'unclaimed'

export interface OpenResolution {
  outcome: 'caught' | 'wrongly-accused' | 'lie-succeeded' | 'truth-passed'
  cardFate: CardFate
  accuserDelta: number
  activeDelta: number
  headline: string
  detail: string
}

/** Section 9: Open Turn outcome table. */
export function resolveOpen(wasLie: boolean, called: boolean): OpenResolution {
  if (called && wasLie) {
    return {
      outcome: 'caught',
      cardFate: 'return-to-active',
      accuserDelta: 1,
      activeDelta: 0,
      headline: 'Khalbous!',
      detail: 'It was a lie — the accuser scores, the card goes back to the liar\u2019s hand.',
    }
  }
  if (called && !wasLie) {
    return {
      outcome: 'wrongly-accused',
      cardFate: 'go-to-caller',
      accuserDelta: -1,
      activeDelta: 1,
      headline: 'Bad call',
      detail: 'It was the truth — the accuser takes the card and loses a point.',
    }
  }
  if (!called && wasLie) {
    return {
      outcome: 'lie-succeeded',
      cardFate: 'unclaimed',
      accuserDelta: 0,
      activeDelta: 1,
      headline: 'Got away with it',
      detail: 'Nobody called it. The card is set aside — a clean escape.',
    }
  }
  return {
    outcome: 'truth-passed',
    cardFate: 'unclaimed',
    accuserDelta: 0,
    activeDelta: 0,
    headline: 'Truth, untouched',
    detail: 'Nobody called it. Nothing gained, nothing lost.',
  }
}

export interface DetectiveResolution {
  outcome: 'skeptic-correct-lie' | 'skeptic-wrong-lie' | 'skeptic-correct-truth' | 'skeptic-wrong-truth'
  cardFate: CardFate
  skepticDelta: number
  activeDelta: number
  headline: string
  detail: string
}

/** Section 9: Detective Round outcome table. */
export function resolveDetective(wasLie: boolean, skepticSaidLie: boolean): DetectiveResolution {
  if (skepticSaidLie && wasLie) {
    return {
      outcome: 'skeptic-correct-lie',
      cardFate: 'return-to-active',
      skepticDelta: 2,
      activeDelta: 0,
      headline: 'Khalbous!',
      detail: 'The Skeptic correctly called the lie. Card returns to the liar.',
    }
  }
  if (skepticSaidLie && !wasLie) {
    return {
      outcome: 'skeptic-wrong-lie',
      cardFate: 'go-to-caller',
      skepticDelta: -2,
      activeDelta: 1,
      headline: 'Bad read',
      detail: 'It was the truth. The Skeptic takes the card and drops two points.',
    }
  }
  if (!skepticSaidLie && wasLie) {
    return {
      outcome: 'skeptic-wrong-truth',
      cardFate: 'go-to-caller',
      skepticDelta: 0,
      activeDelta: 1,
      headline: 'Fooled',
      detail: 'It was a lie the Skeptic missed. They take the card as a penalty.',
    }
  }
  return {
    outcome: 'skeptic-correct-truth',
    cardFate: 'unclaimed',
    skepticDelta: 0,
    activeDelta: 0,
    headline: 'Read it right',
    detail: 'It was the truth, and the Skeptic knew it. Card is set aside.',
  }
}
