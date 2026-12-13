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
  tagline: 'I build AI solutions, design brands and tell stories.',
  supporting: 'I’m Sruthi Biju, an AI engineer at TCS. I started in robotics. These days I work on generative AI and solution architecture.',
  altTagline: 'From teaching a robot to blink to teaching AI when to ask a question.',
  shortBio: 'I’m Sruthi, an AI engineer with roots in robotics. I design generative AI solutions, create brand identities and tell stories through short videos.',
  aboutIntro:
    'I started in robotics, where one of the questions our team had to answer was when a robot should blink. These days I work in generative AI, and I find myself asking a different version of that question. When should an assistant answer, and when should it ask for more context?',
  about: [
    'I’m an AI Engineer at TCS. In our AI enablement programme, I take a use case from a stakeholder, design a solution, build a proof of concept and present it back to them.',
    'College also gave me a lot of practice in front of people. I volunteered with IEEE and our campus communities, led design teams and helped organise technical events. I’ve trained and spoken to audiences of more than 500 people.',
    'I’ve worked on branding for SIVA Robotics & Innovations, Bytenora, XED7 and Arc Story Design. Away from the engineering work, I make short videos, collect stories and read about psychology and mental wellbeing.',
  ],
  phone: '+91 83019 45116',
  linkedin: 'https://www.linkedin.com/in/sruthibiju-/',
  cta: 'Have a project in mind? Tell me what you want someone to notice first.',
  socials: [
    { label: 'GitHub', href: 'https://github.com/sruthi-biju' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/sruthibiju-/' },
    { label: 'Instagram · Sonderfolk', href: 'https://www.instagram.com/sonderfolk_/' },
  ],
  timeline: [
    { when: '2022', label: 'Robotics at ASIET', detail: 'I started my Robotics and Automation degree in Kalady. Three small Arduino builds showed me how a few lines of code could make something move.' },
    { when: '2024', label: 'Community work', detail: 'I became technical lead of The Robotics Society at ASIET and joint secretary of our IEEE student branch. I helped run technical events and an assistive technology makeathon.' },
    { when: 'Dec 2024 to Apr 2026', label: 'A face that responds', detail: 'I led research and documentation for an eight-person team building a 26-degree-of-freedom humanoid face. The project led to an IEEE conference paper.' },
    { when: 'Jan 2025 to Mar 2026', label: 'Design leadership', detail: 'As design lead for IEEE RAS Kerala Chapter and Hack Club ASIET, I worked on visual identities and outreach and mentored student designers.' },
    { when: 'Aug 2025 to Jan 2026', label: 'DRDO CAIR', detail: 'I spent six months in Bengaluru studying how groups of simulated aerial vehicles coordinate as conditions change.' },
    { when: 'Jun 2026', label: 'Graduation', detail: 'I graduated from Adi Shankara Institute of Engineering and Technology with a B.Tech in Robotics and Automation and an 8.98/10 CGPA.' },
    { when: '23 Jul 2026', label: 'Joining TCS', detail: 'I joined Tata Consultancy Services as a Systems Engineer.' },
    { when: 'Dec 2026', label: 'AI engineering', detail: 'My role is now AI Engineer. During AI enablement training I design and build proofs of concept for stakeholder use cases, then present the results to the people who brought us the problem.' },
  ],
  publicEmail: (import.meta.env.VITE_PUBLIC_EMAIL ?? '').trim(),
  contactMode: (import.meta.env.VITE_CONTACT_MODE ?? 'none') as 'none' | 'email' | 'api' | 'web3forms',
  /** Web3Forms access key. Public by design: it only lets visitors send mail to Sruthi. */
  web3formsKey: (import.meta.env.VITE_WEB3FORMS_KEY ?? '').trim(),
  askMode: (import.meta.env.VITE_ASK_MODE ?? 'local') as 'local' | 'connected',
  siteUrl: (import.meta.env.VITE_SITE_URL ?? '').trim(),
}

/** Every route the guide and server adapter may link to. */
export function knownRoutes(): string[] {
  return [
    '/', '/work', '/tech', '/branding', '/side-quests', '/side-quests/dead-air', '/side-quests/pixel-garden', '/about', '/about/walk', '/contact',
    ...projects.map(projectPath),
  ]
}
