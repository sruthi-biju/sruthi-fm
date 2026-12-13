/**
 * Pixel plant physics. A tree is a skeleton of branches, each a damped spring
 * on its rest angle. Forward kinematics places every joint each step. Leaves
 * hang off branches; outer leaves hold on more loosely than inner ones, so a
 * shake strips the tree from the outside in. Pure functions, no DOM.
 */

export type PlantKind = 'cherry' | 'maple' | 'bush'
export type WindMode = 'calm' | 'breeze' | 'storm'

export interface Branch {
  parent: number
  len: number
  rest: number
  off: number
  vel: number
  depth: number
  thick: number
  // derived each step
  x0: number; y0: number; x1: number; y1: number; angle: number
}

export interface Leaf {
  b: number
  t: number
  ox: number
  oy: number
  color: number
  hold: number
  state: 'on' | 'falling' | 'ground'
  x: number; y: number; vx: number; vy: number
  phase: number
  timer: number
  grow: number
}

export interface Plant {
  kind: PlantKind
  w: number
  h: number
  ground: number
  baseX: number
  branches: Branch[]
  leaves: Leaf[]
  time: number
  wind: number
  grab: { b: number; x: number; y: number } | null
  rand: () => number
}

export const PALETTES: Record<PlantKind, { bark: string; barkHi: string; leaves: string[] }> = {
  cherry: { bark: '#4a2a35', barkHi: '#7a4a52', leaves: ['#ffb7d5', '#ff89bd', '#ffe1ee', '#f06aa8'] },
  maple: { bark: '#3e2a22', barkHi: '#6b4636', leaves: ['#ff7a3d', '#e8452c', '#ffb347', '#c4302b'] },
  bush: { bark: '#2f3a24', barkHi: '#4d5e33', leaves: ['#76d672', '#3fae6a', '#b6f08a', '#2a7d55'] },
}

export function mulberry(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const SHAPES: Record<PlantKind, { trunk: number; depth: number; spread: number; shrink: number; kids: [number, number]; leafPer: number; leafFrom: number; lean: number }> = {
  cherry: { trunk: 28, depth: 4, spread: 0.55, shrink: 0.74, kids: [2, 3], leafPer: 7, leafFrom: 2, lean: 0.05 },
  maple: { trunk: 30, depth: 4, spread: 0.42, shrink: 0.72, kids: [2, 3], leafPer: 8, leafFrom: 2, lean: -0.04 },
  bush: { trunk: 6, depth: 3, spread: 0.85, shrink: 0.82, kids: [3, 4], leafPer: 9, leafFrom: 1, lean: 0 },
}

export function createPlant(kind: PlantKind, w = 120, h = 100, seed = 7): Plant {
  const rand = mulberry(seed)
  const shape = SHAPES[kind]
  const ground = h - 8
  const branches: Branch[] = []
  const blank = { x0: 0, y0: 0, x1: 0, y1: 0, angle: 0, off: 0, vel: 0 }
  const grow = (parent: number, rest: number, len: number, depth: number) => {
    const thick = Math.max(1, Math.round((shape.depth - depth) * (kind === 'bush' ? 0.8 : 1.15)))
    branches.push({ parent, len, rest, depth, thick, ...blank })
    const me = branches.length - 1
    if (depth >= shape.depth) return
    const [lo, hi] = shape.kids
    const n = lo + Math.floor(rand() * (hi - lo + 1))
    for (let i = 0; i < n; i++) {
      const side = n === 1 ? 0 : i / (n - 1) - 0.5
      const a = side * 2 * shape.spread + (rand() - 0.5) * 0.3
      grow(me, a, len * (shape.shrink + (rand() - 0.5) * 0.12), depth + 1)
    }
  }
  if (kind === 'bush') {
    for (const a of [-0.9, -0.35, 0.2, 0.75]) grow(-1, a + (rand() - 0.5) * 0.2, 14 + rand() * 6, 1)
  } else {
    grow(-1, shape.lean, shape.trunk, 0)
  }
  const plant: Plant = { kind, w, h, ground, baseX: w / 2, branches, leaves: [], time: 0, wind: 0, grab: null, rand }
  solve(plant)
  const pal = PALETTES[kind].leaves.length
  branches.forEach((br, i) => {
    if (br.depth < shape.leafFrom) return
    const count = Math.round(shape.leafPer * (br.depth / shape.depth))
    for (let k = 0; k < count; k++) {
      plant.leaves.push({
        b: i, t: 0.35 + rand() * 0.65, ox: Math.round((rand() - 0.5) * 6), oy: Math.round((rand() - 0.5) * 5),
        color: Math.floor(rand() * pal), hold: 0, state: 'on', x: 0, y: 0, vx: 0, vy: 0,
        phase: rand() * Math.PI * 2, timer: 0, grow: 1,
      })
    }
  })
  // Outer leaves hold on more loosely: strength falls with distance from the base.
  let maxD = 1
  for (const l of plant.leaves) { const p = leafAnchor(plant, l); l.x = p.x; l.y = p.y; maxD = Math.max(maxD, Math.hypot(p.x - plant.baseX, p.y - ground)) }
  for (const l of plant.leaves) {
    const d = Math.hypot(l.x - plant.baseX, l.y - ground) / maxD
    l.hold = 0.35 + (1 - d) * 1.1 + rand() * 0.25
  }
  return plant
}

/** Forward kinematics: place every branch from its parent's tip. */
export function solve(p: Plant) {
  for (const b of p.branches) {
    const par = b.parent >= 0 ? p.branches[b.parent] : null
    const base = par ? par.angle : -Math.PI / 2
    b.angle = base + b.rest + b.off
    b.x0 = par ? par.x1 : p.baseX
    b.y0 = par ? par.y1 : p.ground
    b.x1 = b.x0 + Math.cos(b.angle) * b.len
    b.y1 = b.y0 + Math.sin(b.angle) * b.len
  }
}

export function leafAnchor(p: Plant, l: Leaf) {
  const b = p.branches[l.b]
  return { x: b.x0 + (b.x1 - b.x0) * l.t + l.ox, y: b.y0 + (b.y1 - b.y0) * l.t + l.oy }
}

export function windStrength(mode: WindMode, dir: number, t: number) {
  const base = mode === 'calm' ? 0.04 : mode === 'breeze' ? 0.45 : 1.25
  const gust = mode === 'calm' ? 0.03 : mode === 'breeze' ? 0.25 : 0.9
  const g = Math.sin(t * 0.9) * 0.5 + Math.sin(t * 2.3 + 1) * 0.3 + Math.sin(t * 5.1) * 0.2
  return dir * (base + gust * g)
}

/** Shake from a click: branches near the point swing away from it. */
export function poke(p: Plant, x: number, y: number, power = 1) {
  for (const b of p.branches) {
    const mx = (b.x0 + b.x1) / 2
    const my = (b.y0 + b.y1) / 2
    const d = Math.hypot(mx - x, my - y)
    const fall = Math.max(0, 1 - d / 45)
    if (!fall) continue
    const dx = b.x1 - b.x0
    const dy = b.y1 - b.y0
    const cross = dx * (my - y) - dy * (mx - x)
    const sign = cross === 0 ? (p.rand() < 0.5 ? -1 : 1) : Math.sign(cross)
    b.vel += (sign * 0.22 * power * fall) / Math.sqrt(b.thick)
  }
}

export function nearestBranch(p: Plant, x: number, y: number, maxDist = 14) {
  let best = -1
  let bd = maxDist
  p.branches.forEach((b, i) => {
    if (b.parent < 0 && p.kind !== 'bush') return
    const d = Math.hypot(b.x1 - x, b.y1 - y)
    if (d < bd) { bd = d; best = i }
  })
  return best
}

export function step(p: Plant, dt: number, mode: WindMode, dir: number) {
  p.time += dt
  const W = windStrength(mode, dir, p.time)
  p.wind = W
  for (let i = 0; i < p.branches.length; i++) {
    const b = p.branches[i]
    const flex = 0.4 + b.depth * 0.5
    const stiff = 40 / flex
    const torque = -Math.sin(b.angle) * W * flex * 0.9
    let acc = -stiff * b.off - 5 * b.vel + torque
    if (p.grab && p.grab.b === i) {
      const want = Math.atan2(p.grab.y - b.y0, p.grab.x - b.x0)
      let diff = want - b.angle
      diff = Math.atan2(Math.sin(diff), Math.cos(diff))
      acc += Math.max(-1, Math.min(1, diff)) * 260
    }
    if (p.grab && b.parent >= 0 && p.grab.b !== i) {
      // a pulled branch drags its ancestors a little
      let k = p.branches[p.grab.b].parent
      while (k >= 0 && k !== i) k = p.branches[k].parent
      if (k === i) {
        const g = p.branches[p.grab.b]
        const want = Math.atan2(p.grab.y - b.y0, p.grab.x - b.x0)
        let diff = want - Math.atan2(g.y1 - b.y0, g.x1 - b.x0)
        diff = Math.atan2(Math.sin(diff), Math.cos(diff))
        acc += Math.max(-0.6, Math.min(0.6, diff)) * 50
      }
    }
    b.vel += acc * dt
    b.off += b.vel * dt
    b.off = Math.max(-0.9, Math.min(0.9, b.off))
  }
  solve(p)
  const gust = Math.abs(W)
  for (const l of p.leaves) {
    if (l.state === 'on') {
      const a = leafAnchor(p, l)
      l.x = a.x
      l.y = a.y
      if (l.grow < 1) { l.grow = Math.min(1, l.grow + dt * 0.5); continue }
      const shake = Math.abs(p.branches[l.b].vel) * 1.4 + Math.max(0, gust - 1) * 0.5
      if (shake > l.hold && p.rand() < 0.25) {
        l.state = 'falling'
        const b = p.branches[l.b]
        l.vx = -Math.sin(b.angle) * b.vel * b.len * l.t * 0.5 + W * 6
        l.vy = -2 - p.rand() * 3
      }
    } else if (l.state === 'falling') {
      l.vy = Math.min(l.vy + 22 * dt, 14)
      l.vx += (W * 18 - l.vx) * dt * 1.5
      l.x += (l.vx + Math.sin(p.time * 3 + l.phase) * 6) * dt
      l.y += l.vy * dt
      if (l.x < -4) l.x = p.w + 3
      if (l.x > p.w + 4) l.x = -3
      if (l.y >= p.ground + 2 + (l.phase % 3)) { l.state = 'ground'; l.y = p.ground + 2 + Math.floor(l.phase % 3); l.timer = 0 }
    } else {
      l.timer += dt
      if (gust > 1.2 && p.rand() < dt * 2) { l.state = 'falling'; l.vy = -4; l.vx = W * 10 }
      if (l.timer > 7 + l.phase) { l.state = 'on'; l.grow = 0 }
    }
  }
}

export const attachedCount = (p: Plant) => p.leaves.filter((l) => l.state === 'on').length
