let ctx: AudioContext | null = null

function getCtx(): AudioContext {
  if (!ctx) {
    const AC = window.AudioContext || (window as any).webkitAudioContext
    ctx = new AC()
  }
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

interface ToneOpts {
  freq: number
  duration: number
  type?: OscillatorType
  gain?: number
  delay?: number
  slideTo?: number
}

function tone({ freq, duration, type = 'sine', gain = 0.15, delay = 0, slideTo }: ToneOpts) {
  const c = getCtx()
  const osc = c.createOscillator()
  const g = c.createGain()
  osc.type = type
  const t0 = c.currentTime + delay
  osc.frequency.setValueAtTime(freq, t0)
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + duration)
  g.gain.setValueAtTime(0, t0)
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration)
  osc.connect(g)
  g.connect(c.destination)
  osc.start(t0)
  osc.stop(t0 + duration + 0.05)
}

function noiseBurst(duration: number, gain = 0.08, delay = 0) {
  const c = getCtx()
  const bufferSize = c.sampleRate * duration
  const buffer = c.createBuffer(1, bufferSize, c.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize)
  const src = c.createBufferSource()
  src.buffer = buffer
  const g = c.createGain()
  const t0 = c.currentTime + delay
  g.gain.setValueAtTime(gain, t0)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration)
  src.connect(g)
  g.connect(c.destination)
  src.start(t0)
}

let enabled = true
export function setSoundEnabled(v: boolean) {
  enabled = v
}

function guarded(fn: () => void) {
  if (!enabled) return
  try {
    fn()
  } catch {
    // audio context may not be ready yet (needs a user gesture) — fail silently
  }
}

export const sound = {
  turnAnnounce: () =>
    guarded(() => {
      tone({ freq: 440, duration: 0.14, type: 'triangle', gain: 0.12 })
      tone({ freq: 660, duration: 0.18, type: 'triangle', gain: 0.12, delay: 0.1 })
    }),
  detectiveSting: () =>
    guarded(() => {
      tone({ freq: 220, duration: 0.3, type: 'sawtooth', gain: 0.08 })
      tone({ freq: 233, duration: 0.3, type: 'sawtooth', gain: 0.08, delay: 0.05 })
    }),
  cardFlip: () =>
    guarded(() => {
      noiseBurst(0.08, 0.06)
      tone({ freq: 800, duration: 0.05, type: 'square', gain: 0.03 })
    }),
  cheatCall: () =>
    guarded(() => {
      tone({ freq: 700, duration: 0.09, type: 'square', gain: 0.14 })
      tone({ freq: 500, duration: 0.09, type: 'square', gain: 0.14, delay: 0.09 })
      tone({ freq: 700, duration: 0.12, type: 'square', gain: 0.14, delay: 0.18 })
    }),
  success: () =>
    guarded(() => {
      tone({ freq: 523, duration: 0.12, type: 'sine', gain: 0.13 })
      tone({ freq: 659, duration: 0.12, type: 'sine', gain: 0.13, delay: 0.1 })
      tone({ freq: 784, duration: 0.22, type: 'sine', gain: 0.13, delay: 0.2 })
    }),
  fail: () =>
    guarded(() => {
      tone({ freq: 300, duration: 0.28, type: 'sawtooth', gain: 0.1, slideTo: 120 })
    }),
  purgeGong: () =>
    guarded(() => {
      tone({ freq: 110, duration: 1.4, type: 'sine', gain: 0.18 })
      tone({ freq: 165, duration: 1.2, type: 'sine', gain: 0.1, delay: 0.02 })
      noiseBurst(0.3, 0.04)
    }),
  escalate: () =>
    guarded(() => {
      tone({ freq: 392, duration: 0.1, type: 'triangle', gain: 0.12 })
      tone({ freq: 494, duration: 0.1, type: 'triangle', gain: 0.12, delay: 0.09 })
      tone({ freq: 587, duration: 0.16, type: 'triangle', gain: 0.12, delay: 0.18 })
    }),
  tick: () =>
    guarded(() => {
      tone({ freq: 900, duration: 0.03, type: 'square', gain: 0.04 })
    }),
  fanfare: () =>
    guarded(() => {
      const notes = [523, 659, 784, 1047]
      notes.forEach((f, i) => tone({ freq: f, duration: 0.3, type: 'triangle', gain: 0.14, delay: i * 0.14 }))
    }),
  stampTip: () =>
    guarded(() => {
      tone({ freq: 150, duration: 0.18, type: 'square', gain: 0.1 })
    }),
}
