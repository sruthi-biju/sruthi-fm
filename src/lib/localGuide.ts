import type { Project } from '../content/types'

export interface GuideLink { label: string; href: string }
export interface GuideAnswer { answer: string; links: GuideLink[]; matched: boolean }

export const SUGGESTIONS = ['How does Finwoven handle a correction?', 'Can I explore Career Atlas without a camera?', 'Which project features a fox tailor?']

export const OPENING = 'Hi, I’m Mini Sruthi. I can show you the robot, find a brand identity or explain how a project works. Where should we start?'
export const MISSING = 'I don’t have a confirmed answer for that yet. You can browse Sruthi’s work or send her a question directly.'

/** Words that point at one project even when its name isn't used. */
const KEYWORDS: [string, string[]][] = [
  ['humanoid-robot', ['robot', 'robotic', 'blink', 'face track', 'servo', 'shankara', 'ieee paper', 'publication']],
  ['xed7', ['fox', 'tailor', 'streetwear', 'xed7', 't-shirt', 'tshirt']],
  ['arc-story-design', ['architect', 'photograph', 'monogram']],
  ['finwoven', ['bank', 'correction', 'audit', 'neo4j', 'customer record']],
  ['citizen-inquiry', ['civic', 'municipal', 'permit', 'resident', 'malayalam', 'hindi', 'casework']],
  ['career-atlas', ['career', 'gesture', 'camera', '3d map', 'stream guide']],
  ['hintboxd', ['gift', 'quiz', 'quizpop', 'present', 'surprise']],
  ['daetal', ['bookmark', 'saved link', 'save link', 'library', 'notes app']],
  ['nsap-classifier', ['pension', 'nsap', 'autoai', 'lightgbm', 'classifier']],
  ['sonderfolk', ['sonderfolk', 'pakkanar', 'legend', 'reel', 'folklore', 'animation', 'video']],
]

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
  if (has(q, ['contact', 'reach', 'email', 'hire', 'mail', 'message', 'talk to', 'linkedin', 'github', 'instagram'])) {
    return { answer: 'The contact page has Sruthi’s email, GitHub, LinkedIn and Instagram, and a form that opens your email app.', links: [{ label: 'Open contact', href: '/contact' }], matched: true }
  }
  for (const [slug, words] of KEYWORDS) {
    if (!has(q, words)) continue
    const p = projects.find((x) => x.slug === slug)
    if (!p) continue
    return { answer: p.chatAnswer ?? p.summary, links: [{ label: `Open ${p.shortTitle ?? p.title}`, href: `/${p.category}/${p.slug}` }], matched: true }
  }
  if (has(q, ['brand', 'logo', 'identity', 'design'])) {
    const brand = projects.filter((p) => p.category === 'branding')
    return {
      answer: brand.length
        ? `There are ${brand.length} identity projects on the Branding station: ${brand.map((p) => p.title).join(' and ')}.`
        : 'The Branding station is being prepared.',
      links: [{ label: 'Tune to Branding', href: '/branding' }, ...brand.map((p) => ({ label: p.title, href: `/branding/${p.slug}` }))],
      matched: true,
    }
  }
  if (has(q, ['ai', 'software', 'tech', 'code', 'build', 'tool'])) {
    const tech = projects.filter((p) => p.category === 'tech')
    return {
      answer: `The Tech station has ${tech.length} projects, from a humanoid robot to generative AI, graph and machine learning builds.`,
      links: [{ label: 'Tune to Tech', href: '/tech' }],
      matched: true,
    }
  }
  if (has(q, ['game', 'dead air', 'play', 'side quest', 'garden', 'tree', 'claw'])) {
    return {
      answer: 'Side quests hold Sonderfolk’s animated stories, a pixel garden you can shake and a small rooftop game called Dead Air.',
      links: [{ label: 'Open Side quests', href: '/side-quests' }, { label: 'Play Dead Air', href: '/side-quests/dead-air' }, { label: 'Pixel garden', href: '/side-quests/pixel-garden' }],
      matched: true,
    }
  }
  if (has(q, ['who', 'about', 'study', 'studied', 'background', 'tcs', 'job', 'work at', 'college', 'drdo'])) {
    return { answer: 'Sruthi is an AI engineer at TCS with roots in robotics. She designs generative AI solutions, creates brand identities and tells stories through short videos.', links: [{ label: 'About Sruthi', href: '/about' }], matched: true }
  }
  return {
    answer: MISSING,
    links: [{ label: 'Browse all work', href: '/work' }, { label: 'Contact', href: '/contact' }],
    matched: false,
  }
}
