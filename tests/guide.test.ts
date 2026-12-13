import { describe, expect, it } from 'vitest'
import { localAnswer, SUGGESTIONS } from '../src/lib/localGuide'
import humanoid from '../src/content/projects/humanoid-robot.json'
import xed7 from '../src/content/projects/xed7.json'
import arc from '../src/content/projects/arc-story-design.json'
import type { Project } from '../src/content/types'

const projects = [humanoid, xed7, arc] as Project[]

describe('local guide', () => {
  it('answers the three suggested questions with internal links', () => {
    const [robot, brand, reach] = SUGGESTIONS.map((q) => localAnswer(q, projects))
    expect(robot.links[0].href).toBe('/tech/humanoid-robot')
    expect(robot.answer).toMatch(/track a face and blink/)
    expect(brand.links.map((l) => l.href)).toContain('/branding')
    expect(reach.links[0].href).toBe('/contact')
  })
  it('does not treat "email" as an AI question', () => {
    expect(localAnswer('what is your email?', projects).links[0].href).toBe('/contact')
  })
  it('offers the index and contact for unknown questions', () => {
    const a = localAnswer('what is your favourite pizza', projects)
    expect(a.matched).toBe(false)
    expect(a.links.map((l) => l.href)).toEqual(['/work', '/contact'])
  })
})
