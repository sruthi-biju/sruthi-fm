import type { Category, Project } from './types'

const modules = import.meta.glob<Project | null>('./projects/*.json', { eager: true, import: 'default' })

export const projects: Project[] = Object.values(modules)
  .filter((p): p is Project => !!p)
  .sort((a, b) => catRank(a.category) - catRank(b.category) || a.order - b.order)

function catRank(c: Category) {
  return c === 'tech' ? 0 : c === 'branding' ? 1 : 2
}

export const hasDrafts = projects.some((p) => !p.approved)

export const byCategory = (c: Category) => projects.filter((p) => p.category === c)
export const findProject = (c: Category, slug?: string) => projects.find((p) => p.category === c && p.slug === slug)
export const projectPath = (p: Pick<Project, 'category' | 'slug'>) => `/${p.category}/${p.slug}`
export const displayTitle = (p: Project) => p.shortTitle ?? p.title

export const categoryLabel: Record<Category, string> = {
  tech: 'Tech',
  branding: 'Branding',
  'side-quests': 'Side quests',
}

export function nextInCategory(p: Project) {
  const list = byCategory(p.category)
  const i = list.findIndex((x) => x.slug === p.slug)
  return list.length > 1 ? list[(i + 1) % list.length] : undefined
}

export const site = {
  name: 'Sruthi FM',
  owner: 'Sruthi Biju',
  frequency: '88.4',
  tagline: 'I build robots and AI tools, and design brand identities.',
  aboutIntro:
    'I’m Sruthi Biju. I studied Robotics and Automation, and I spend as much time thinking about how a robot blinks as how a logo looks on a T-shirt.',
  publicEmail: (import.meta.env.VITE_PUBLIC_EMAIL ?? '').trim(),
  contactMode: (import.meta.env.VITE_CONTACT_MODE ?? 'none') as 'none' | 'email' | 'api',
  askMode: (import.meta.env.VITE_ASK_MODE ?? 'local') as 'local' | 'connected',
  resumeUrl: (import.meta.env.VITE_RESUME_URL ?? '').trim(),
  siteUrl: (import.meta.env.VITE_SITE_URL ?? '').trim(),
}

/** Every route the guide and server adapter may link to. */
export function knownRoutes(): string[] {
  return [
    '/', '/work', '/tech', '/branding', '/side-quests', '/side-quests/dead-air', '/about', '/contact',
    ...projects.map(projectPath),
  ]
}
