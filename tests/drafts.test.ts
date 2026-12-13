import { describe, expect, it } from 'vitest'
import { draftsFilter } from '../vite.config'

const run = (include: boolean, json: object) => {
  const plugin = draftsFilter(include)
  const t = plugin.transform as (code: string, id: string) => { code: string } | null
  return t.call({} as never, JSON.stringify(json), '/x/src/content/projects/a.json')
}

describe('draft content filter', () => {
  it('drops unapproved projects from production bundles', () => {
    expect(run(false, { approved: false })?.code).toBe('null')
  })
  it('keeps approved projects and drafts when previewing', () => {
    expect(run(false, { approved: true })).toBeNull()
    expect(run(true, { approved: false })).toBeNull()
  })
})
