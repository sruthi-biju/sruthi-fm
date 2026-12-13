import { describe, expect, it } from 'vitest'
import * as G from '../src/lib/deadAir'

describe('Dead Air rules', () => {
  it('starts at column 5 on an 80-column map with three signals', () => {
    const s = G.initialState()
    expect(s.x).toBe(5)
    expect(G.WIDTH).toBe(80)
    expect(G.SIGNALS).toEqual([15, 39, 66])
  })
  it('stops at both edges', () => {
    let s = G.moveTo(G.initialState(), 0)
    s = G.move(s, -1)
    expect(s.x).toBe(0)
    expect(s.message).toMatch(/western edge/)
    s = G.moveTo(s, 79)
    s = G.move(s, 1)
    expect(s.x).toBe(79)
    expect(s.message).toMatch(/eastern edge/)
    expect(G.moveTo(s, 500).x).toBe(79)
    expect(G.moveTo(s, -9).x).toBe(0)
  })
  it('scans within two columns only', () => {
    expect(G.foundCount(G.scan(G.moveTo(G.initialState(), 13)))).toBe(1)
    expect(G.foundCount(G.scan(G.moveTo(G.initialState(), 17)))).toBe(1)
    const miss = G.scan(G.moveTo(G.initialState(), 12))
    expect(G.foundCount(miss)).toBe(0)
    expect(miss.message).toMatch(/3 steps right/)
  })
  it('gives distance and direction for misses', () => {
    const s = G.scan(G.moveTo(G.initialState(), 30))
    expect(s.message).toMatch(/9 steps right/)
    const t = G.scan(G.moveTo(G.initialState(), 50))
    expect(t.message).toMatch(/11 steps left/)
  })
  it('counts each signal once', () => {
    let s = G.scan(G.moveTo(G.initialState(), 15))
    s = G.scan(s)
    expect(G.foundCount(s)).toBe(1)
    expect(s.message).toMatch(/already on air/)
  })
  it('restores all three signals and finishes ON AIR, then replays', () => {
    let s = G.initialState()
    for (const x of G.SIGNALS) s = G.scan(G.moveTo(s, x))
    expect(s.done).toBe(true)
    expect(s.message).toMatch(/ON AIR/)
    expect(G.scan(s).done).toBe(true)
    const r = G.initialState()
    expect(r.x).toBe(5)
    expect(G.foundCount(r)).toBe(0)
  })
  it('text mode moves to the nearest missing signal', () => {
    let s = G.moveToNextSignal(G.initialState())
    expect(s.x).toBe(15)
    s = G.scan(s)
    s = G.moveToNextSignal(s)
    expect(s.x).toBe(39)
  })
})
