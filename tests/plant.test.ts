import { describe, expect, it } from 'vitest'
import { attachedCount, createPlant, poke, step } from '../src/lib/plant'

describe('pixel plant', () => {
  it('builds the same tree from the same seed', () => {
    const a = createPlant('cherry', 120, 100, 3)
    const b = createPlant('cherry', 120, 100, 3)
    expect(a.branches.length).toBe(b.branches.length)
    expect(a.leaves.length).toBeGreaterThan(30)
  })
  it('stays put in calm air and settles after a poke', () => {
    const p = createPlant('maple', 120, 100, 5)
    const before = attachedCount(p)
    for (let i = 0; i < 120; i++) step(p, 1 / 60, 'calm', 1)
    expect(attachedCount(p)).toBe(before)
    poke(p, 60, 40, 1.4)
    for (let i = 0; i < 600; i++) step(p, 1 / 60, 'calm', 1)
    expect(Math.max(...p.branches.map((b) => Math.abs(b.vel)))).toBeLessThan(0.05)
  })
  it('loses outer leaves before inner ones in a storm', () => {
    const p = createPlant('cherry', 120, 100, 9)
    const dist = (l: (typeof p.leaves)[number]) => Math.hypot(l.x - p.baseX, l.y - p.ground)
    const sorted = [...p.leaves].sort((a, b) => dist(a) - dist(b))
    const inner = sorted.slice(0, Math.floor(sorted.length / 3))
    const outer = sorted.slice(-Math.floor(sorted.length / 3))
    for (let i = 0; i < 240; i++) step(p, 1 / 60, 'storm', 1)
    const gone = (ls: typeof inner) => ls.filter((l) => l.state !== 'on').length
    expect(gone(outer)).toBeGreaterThan(gone(inner))
  })
  it('bends with the wind direction', () => {
    const p = createPlant('cherry', 120, 100, 2)
    for (let i = 0; i < 90; i++) step(p, 1 / 60, 'storm', 1)
    const tip = p.branches[p.branches.length - 1]
    const q = createPlant('cherry', 120, 100, 2)
    for (let i = 0; i < 90; i++) step(q, 1 / 60, 'storm', -1)
    expect(tip.x1).toBeGreaterThan(q.branches[q.branches.length - 1].x1)
  })
})
