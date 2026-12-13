/** Tiny synthesized sounds. Nothing plays until the visitor turns sound on. */
let ctx: AudioContext | null = null

function ac() {
  if (!ctx) {
    const C = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!C) return null
    ctx = new C()
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

function blip(freq: number, start: number, dur: number, type: OscillatorType = 'square', gain = 0.035) {
  const c = ac()
  if (!c) return
  const t = c.currentTime + start
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, t)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(gain, t + 0.01)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g).connect(c.destination)
  o.start(t)
  o.stop(t + dur + 0.02)
}

function noise(dur: number, gain = 0.02) {
  const c = ac()
  if (!c) return
  const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length)
  const src = c.createBufferSource()
  const g = c.createGain()
  const f = c.createBiquadFilter()
  f.type = 'bandpass'
  f.frequency.value = 2400
  g.gain.value = gain
  src.buffer = buf
  src.connect(f).connect(g).connect(c.destination)
  src.start()
}

export const sounds = {
  click: () => blip(1800, 0, 0.03, 'square', 0.02),
  tune: () => {
    noise(0.16)
    blip(660, 0.14, 0.08, 'triangle')
    blip(990, 0.22, 0.12, 'triangle')
  },
  confirm: () => {
    blip(784, 0, 0.08, 'triangle')
    blip(1175, 0.08, 0.14, 'triangle')
  },
  soft: () => blip(520, 0, 0.09, 'sine', 0.04),
  error: () => blip(220, 0, 0.18, 'triangle', 0.04),
  success: () => [523, 659, 784, 1046].forEach((f, i) => blip(f, i * 0.09, 0.16, 'triangle', 0.04)),
}
export type SoundName = keyof typeof sounds

export function closeAudio() {
  void ctx?.close()
  ctx = null
}
