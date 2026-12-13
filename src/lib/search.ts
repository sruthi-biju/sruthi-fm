import type { Category, Project } from '../content/types'

export type Filter = 'all' | Category
export const filters: Filter[] = ['all', 'tech', 'branding', 'side-quests']

export function parseFilter(v: string | null): Filter {
  return (filters as string[]).includes(v ?? '') ? (v as Filter) : 'all'
}

const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')

/** Matches every whitespace-separated term against title, summary, kind and tags. */
export function filterProjects(list: Project[], q: string, filter: Filter): Project[] {
  const terms = norm(q).split(/\s+/).filter(Boolean)
  return list.filter((p) => {
    if (filter !== 'all' && p.category !== filter) return false
    if (!terms.length) return true
    const hay = norm([p.title, p.shortTitle, p.summary, p.kind, ...p.tags].filter(Boolean).join(' '))
    return terms.every((t) => hay.includes(t))
  })
}
