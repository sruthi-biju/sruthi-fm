/** Pure Dead Air game rules, shared by the component and tests. */
export const WIDTH = 80
export const START = 5
export const MIN_X = 0
export const MAX_X = WIDTH - 1
export const SIGNALS = [15, 39, 66] as const
export const SIGNAL_NAMES = ['Tech', 'Branding', 'Side quests'] as const
export const SCAN_RANGE = 2

export interface GameState { x: number; found: boolean[]; message: string; done: boolean }

export const initialState = (): GameState => ({
  x: START,
  found: SIGNALS.map(() => false),
  message: 'Static on every channel. Walk @ along the rooftops and scan for three lost signals.',
  done: false,
})

export const clampX = (x: number) => Math.max(MIN_X, Math.min(MAX_X, Math.round(x)))

export function move(s: GameState, dx: number): GameState {
  const x = clampX(s.x + dx)
  if (x === s.x) return { ...s, message: dx < 0 ? 'That is the western edge of the roof.' : 'That is the eastern edge of the roof.' }
  return { ...s, x }
}

export function moveTo(s: GameState, x: number): GameState {
  return { ...s, x: clampX(x) }
}

export const foundCount = (s: GameState) => s.found.filter(Boolean).length

export const REWARDS = [
  'Tech signal restored. Somewhere a robot opens one eye and blinks.',
  'Branding signal restored. A cassette sleeve slides out of the press.',
  'Side quests signal restored. A tiny film starts rolling.',
]

export function scan(s: GameState): GameState {
  if (s.done) return { ...s, message: 'All three stations are live. Sruthi FM is ON AIR.' }
  const i = SIGNALS.findIndex((pos) => Math.abs(pos - s.x) <= SCAN_RANGE)
  if (i >= 0 && s.found[i]) {
    return { ...s, message: `${SIGNAL_NAMES[i]} is already on air. ${hint(s)}` }
  }
  if (i >= 0) {
    const found = s.found.map((f, j) => f || j === i)
    const done = found.every(Boolean)
    return {
      ...s,
      found,
      done,
      message: done ? `${REWARDS[i]} All three signals are back. Sruthi FM is ON AIR.` : `${REWARDS[i]} ${found.filter(Boolean).length} of 3 restored.`,
    }
  }
  return { ...s, message: 'Only static here. ' + hint(s) }
}

export function nearestMissing(s: GameState): number | undefined {
  return SIGNALS.filter((_, j) => !s.found[j]).sort((a, b) => Math.abs(a - s.x) - Math.abs(b - s.x))[0]
}

export function hint(s: GameState): string {
  const t = nearestMissing(s)
  if (t === undefined) return 'Every signal is restored.'
  const d = Math.abs(t - s.x)
  if (d <= SCAN_RANGE) return 'A signal is in range. Scan now.'
  return `The nearest missing signal is ${d} steps ${t > s.x ? 'right' : 'left'}.`
}

/** Text-mode helper: jump to within scan range of the next missing signal. */
export function moveToNextSignal(s: GameState): GameState {
  const t = nearestMissing(s)
  if (t === undefined) return s
  return { ...s, x: t, message: `You walk to the ${SIGNAL_NAMES[SIGNALS.indexOf(t as 15)]} antenna. Scan to restore it.` }
}
