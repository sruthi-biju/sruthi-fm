import type { Project } from '../content/types'

export interface GuideLink { label: string; href: string }
export interface GuideAnswer { answer: string; links: GuideLink[]; matched: boolean }

export const SUGGESTIONS = ['What did you build in robotics?', 'Show me your branding work', 'How can I reach you?']

const esc = (w: string) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const has = (q: string, words: string[]) => words.some((w) => new RegExp(`\\b${esc(w)}`).test(q))

export function localAnswer(question: string, projects: Project[]): GuideAnswer {
  const q = question.toLowerCase()
  const titleHit = projects.find((p) => q.includes(p.slug.replace(/-/g, ' ')) || q.includes(p.title.toLowerCase()) || (p.shortTitle && q.includes(p.shortTitle.toLowerCase())))
  if (titleHit) {
    return {
      answer: titleHit.chatAnswer ?? titleHit.summary,
      links: [{ label: `Open ${titleHit.shortTitle ?? titleHit.title}`, href: `/${titleHit.category}/${titleHit.slug}` }],
      matched: true,
    }
  }
  if (has(q, ['robot', 'robotic', 'hardware', 'blink', 'face track', 'jetson', 'pico'])) {
    const robot = projects.find((p) => p.slug === 'humanoid-robot')
    if (robot) {
      return {
        answer: robot.chatAnswer ?? robot.summary,
        links: [{ label: 'Open the robot project', href: '/tech/humanoid-robot' }, { label: 'All tech work', href: '/tech' }],
        matched: true,
      }
    }
  }
  if (has(q, ['brand', 'logo', 'identity', 'design', 'xed7', 'streetwear'])) {
    const brand = projects.filter((p) => p.category === 'branding')
    return {
      answer: brand.length
        ? `There are ${brand.length} identity projects on the Branding station: ${brand.map((p) => p.title).join(' and ')}.`
        : 'The Branding station is being prepared.',
      links: [{ label: 'Tune to Branding', href: '/branding' }, ...brand.map((p) => ({ label: p.title, href: `/branding/${p.slug}` }))],
      matched: true,
    }
  }
  if (has(q, ['contact', 'reach', 'email', 'hire', 'mail', 'message', 'talk to'])) {
    return { answer: 'The contact page has the current way to reach Sruthi.', links: [{ label: 'Open contact', href: '/contact' }], matched: true }
  }
  if (has(q, ['ai', 'software', 'tech', 'code', 'build', 'tool'])) {
    const tech = projects.filter((p) => p.category === 'tech')
    return {
      answer: `The Tech station has ${tech.length} projects, from a humanoid robot to AI and software concepts.`,
      links: [{ label: 'Tune to Tech', href: '/tech' }],
      matched: true,
    }
  }
  if (has(q, ['game', 'dead air', 'play', 'animation', 'video', 'film', 'side quest', 'illustrat'])) {
    return {
      answer: 'Side quests hold the animation, explainers, illustration and a small rooftop game called Dead Air.',
      links: [{ label: 'Open Side quests', href: '/side-quests' }, { label: 'Play Dead Air', href: '/side-quests/dead-air' }],
      matched: true,
    }
  }
  if (has(q, ['who', 'about', 'study', 'studied', 'background'])) {
    return { answer: 'Sruthi studied Robotics and Automation and works across robotics, AI tools and brand identity.', links: [{ label: 'About Sruthi', href: '/about' }], matched: true }
  }
  return {
    answer: 'I don’t have a saved answer for that yet. The project index lists everything, or you can send Sruthi a message.',
    links: [{ label: 'Browse all work', href: '/work' }, { label: 'Contact', href: '/contact' }],
    matched: false,
  }
}
