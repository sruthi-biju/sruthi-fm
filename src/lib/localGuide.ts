import type { Project } from '../content/types'

export interface GuideLink { label: string; href: string }
/** How Mini Sruthi feels about her reply. Drives her expression and the effects around her. */
export type Mood = 'neutral' | 'happy' | 'excited' | 'loved' | 'sad' | 'curious' | 'laugh'
export interface GuideAnswer { answer: string; links: GuideLink[]; matched: boolean; intent?: 'weather'; mood?: Mood }

export interface ContactInfo { phone?: string; email?: string; linkedin?: string }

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

const SMALL_TALK: [RegExp, string, Mood][] = [
  [/^(hi|hey+|hello|hiya|yo|hola|namaste|good (morning|afternoon|evening))\b/, 'Hey there! Welcome to 88.4. I can show you the robot, find a brand identity or explain how a project works. What sounds fun?', 'excited'],
  [/\bhow are (you|u)\b|\bhow'?s it going\b|\bwhat'?s up\b|\bsup\b/, 'I’m good, thanks! It’s a quiet night at the station and the cat is asleep on the TV. What would you like to see?', 'happy'],
  [/\b(who|what) are (you|u)\b|\bare you (real|human|an? ai|a bot)\b|\byour name\b/, 'I’m Mini Sruthi, the station’s pocket guide. I’m not an AI chatbot. I match your question to answers Sruthi wrote and approved, right here in your browser.', 'curious'],
  [/\b(thanks|thank you|thx|ty|cheers)\b/, 'Anytime! Shout if you want to see something else.', 'loved'],
  [/\b(bye|goodbye|see (you|ya)|good night|gn)\b/, 'Bye for now! The station stays on air whenever you want to come back.', 'sad'],
  [/\bjoke\b|\bmake me laugh\b/, 'Why did the robot go to therapy? It had too many unresolved dependencies. Sruthi’s robot only needed a better blink.', 'laugh'],
  [/\b(what can you do|help|what do you know)\b/, 'I know Sruthi’s projects, her background and how to reach her. Try asking about the robot, xed7, Career Atlas or her contact details.', 'happy'],
  [/\bwhat time\b|\btime is it\b/, 'TIME', 'neutral'],
  [/\b(love|like) (you|this|the site)\b|\b(cool|awesome|nice|amazing|beautiful) (site|website|portfolio)\b/, 'That makes my pixels glow. Thank you! Sruthi built the station herself, so she’ll love hearing it too.', 'loved'],
  [/\b(favou?rite|fav) (colou?r)\b/, 'Probably the coral pink on the station buttons. Or maybe the lime in Bytenora.', 'happy'],
]

function smallTalk(q: string): GuideAnswer | null {
  if (/\bweather\b|\braining\b|\btemperature\b|\bhot outside\b|\bcold outside\b/.test(q)) {
    return { answer: 'I can check Kochi for you.', links: [], matched: true, intent: 'weather', mood: 'curious' }
  }
  for (const [re, a, mood] of SMALL_TALK) {
    if (!re.test(q)) continue
    if (a === 'TIME') {
      const t = new Date().toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' })
      return { answer: `It’s ${t} in Kochi, where the station broadcasts from.`, links: [], matched: true, mood }
    }
    return { answer: a, links: [], matched: true, mood }
  }
  return null
}

export function localAnswer(question: string, projects: Project[], contact: ContactInfo = {}): GuideAnswer {
  const q = question.toLowerCase().trim()
  const titleHit = projects.find((p) => q.includes(p.slug.replace(/-/g, ' ')) || q.includes(p.title.toLowerCase()) || (p.shortTitle && q.includes(p.shortTitle.toLowerCase())))
  if (titleHit) {
    return {
      answer: titleHit.chatAnswer ?? titleHit.summary,
      links: [{ label: `Open ${titleHit.shortTitle ?? titleHit.title}`, href: `/${titleHit.category}/${titleHit.slug}` }],
      matched: true,
    }
  }
  if (has(q, ['contact', 'reach', 'email', 'hire', 'mail', 'message', 'talk to', 'linkedin', 'phone', 'number', 'call', 'whatsapp', 'get in touch'])) {
    const bits = [contact.phone && `phone ${contact.phone}`, contact.email && `email ${contact.email}`, contact.linkedin && 'LinkedIn'].filter(Boolean)
    const links: GuideLink[] = []
    if (contact.phone) links.push({ label: 'Call', href: `tel:${contact.phone.replace(/\s/g, '')}` })
    if (contact.email) links.push({ label: 'Email', href: `mailto:${contact.email}` })
    if (contact.linkedin) links.push({ label: 'LinkedIn', href: contact.linkedin })
    links.push({ label: 'Send a postcard', href: '/contact' })
    return { answer: bits.length ? `You can reach Sruthi by ${bits.join(', ').replace(/, ([^,]*)$/, ' or $1')}.` : 'The contact page has the current way to reach Sruthi.', links, matched: true, mood: 'happy' }
  }
  const chat = smallTalk(q)
  if (chat) return chat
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
    mood: 'sad',
  }
}
