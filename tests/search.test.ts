import { describe, expect, it } from 'vitest'
import { filterProjects, parseFilter } from '../src/lib/search'
import type { Project } from '../src/content/types'

const p = (slug: string, category: Project['category'], title: string, tags: string[] = []): Project => ({
  slug, category, title, order: 1, kind: 'k', summary: `${title} summary`, tags, approved: true, chatApproved: true,
})
const list = [p('humanoid-robot', 'tech', 'Humanoid Facial Robot', ['robotics']), p('xed7', 'branding', 'xed7', ['streetwear']), p('sonderfolk', 'side-quests', 'Sonderfolk')]

describe('project search', () => {
  it('filters by category', () => {
    expect(filterProjects(list, '', 'tech').map((x) => x.slug)).toEqual(['humanoid-robot'])
    expect(filterProjects(list, '', 'all')).toHaveLength(3)
  })
  it('searches titles, summaries and tags case-insensitively', () => {
    expect(filterProjects(list, 'ROBOTICS', 'all').map((x) => x.slug)).toEqual(['humanoid-robot'])
    expect(filterProjects(list, 'street', 'all').map((x) => x.slug)).toEqual(['xed7'])
  })
  it('returns nothing for unmatched queries', () => {
    expect(filterProjects(list, 'zzz', 'all')).toEqual([])
  })
  it('falls back to all for unknown categories', () => {
    expect(parseFilter('bogus')).toBe('all')
    expect(parseFilter('branding')).toBe('branding')
  })
})
