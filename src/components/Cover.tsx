import type { Project } from '../content/types'
import s from './Cover.module.css'

const PALETTE: Record<string, [string, string, string]> = {
  'humanoid-robot': ['#2b3f6b', '#76ffe0', '#ffe795'],
  daetal: ['#1f4a46', '#ffe795', '#76ffe0'],
  'citizen-inquiry': ['#4a2a5e', '#ff89bd', '#fff3cb'],
  finwoven: ['#3d3170', '#ffe795', '#ff89bd'],
  xed7: ['#ff6a2b', '#16121c', '#fff3cb'],
  'arc-story-design': ['#f4f1ff', '#1e2a78', '#7a6cf0'],
  sonderfolk: ['#25204f', '#ffe795', '#ff89bd'],
  'before-the-basket': ['#1f4a46', '#fff3cb', '#ff89bd'],
  illustration: ['#5a2340', '#fff3cb', '#ffe795'],
}

/** Designed typographic cover used until approved artwork exists. Never presented as project imagery. */
export function Cover({ project, size = 'm' }: { project: Project; size?: 's' | 'm' | 'l' }) {
  const [bg, fg, accent] = PALETTE[project.slug] ?? ['#211939', '#fff3cb', '#76ffe0']
  const label = project.shortTitle ?? project.title
  const mark = project.slug === 'xed7' ? 'xed7' : label.split(/\s+/).map((w) => w[0]).join('').slice(0, 3)
  return (
    <div className={s.cover} data-size={size} style={{ ['--bg' as string]: bg, ['--fg' as string]: fg, ['--ac' as string]: accent }} aria-hidden="true">
      <span className={s.grid} />
      <span className={s.mark}>{mark}</span>
      {size !== 's' && <span className={s.kind}>{project.kind}</span>}
    </div>
  )
}
