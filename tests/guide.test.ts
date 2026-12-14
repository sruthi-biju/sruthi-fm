import { describe, expect, it } from 'vitest'
import { localAnswer, MISSING, SUGGESTIONS } from '../src/lib/localGuide'
import humanoid from '../src/content/projects/humanoid-robot.json'
import xed7 from '../src/content/projects/xed7.json'
import arc from '../src/content/projects/arc-story-design.json'
import finwoven from '../src/content/projects/finwoven.json'
import atlas from '../src/content/projects/career-atlas.json'
import hintboxd from '../src/content/projects/hintboxd.json'
import type { Project } from '../src/content/types'

const projects = [humanoid, xed7, arc, finwoven, atlas, hintboxd] as Project[]

describe('local guide', () => {
  it('answers the three suggested questions with the right project', () => {
    const [fin, map, fox] = SUGGESTIONS.map((q) => localAnswer(q, projects))
    expect(fin.links[0].href).toBe('/tech/finwoven')
    expect(fin.answer).toMatch(/correction history/)
    expect(map.links[0].href).toBe('/tech/career-atlas')
    expect(map.answer).toMatch(/search, a mouse/)
    expect(fox.links[0].href).toBe('/branding/xed7')
  })
  it('finds a project from a keyword alone', () => {
    expect(localAnswer('does the robot blink?', projects).links[0].href).toBe('/tech/humanoid-robot')
    expect(localAnswer('the gift quiz app', projects).links[0].href).toBe('/tech/hintboxd')
  })
  it('does not treat "email" as an AI question', () => {
    expect(localAnswer('what is your email?', projects).links[0].href).toBe('/contact')
  })
  it('uses the approved missing-answer copy for unknown questions', () => {
    const a = localAnswer('what is your favourite pizza', projects)
    expect(a.matched).toBe(false)
    expect(a.answer).toBe(MISSING)
    expect(a.links.map((l) => l.href)).toEqual(['/work', '/contact'])
  })
  it('handles small talk and weather without a project', () => {
    expect(localAnswer('hey', projects).answer).toMatch(/Hi, I’m Sruthi! How are you today/)
    expect(localAnswer('whats the weather like?', projects).intent).toBe('weather')
    expect(localAnswer('thank you!', projects).matched).toBe(true)
  })
  it('gives phone, email and LinkedIn when asked for contact', () => {
    const a = localAnswer('can I get her phone number?', projects, { phone: '+91 83019 45116', email: 'a@b.co', linkedin: 'https://www.linkedin.com/in/x/' })
    expect(a.answer).toContain('+91 83019 45116')
    expect(a.links.map((l) => l.href)).toEqual(['tel:+918301945116', 'mailto:a@b.co', 'https://www.linkedin.com/in/x/', '/contact'])
  })
})
