// Owner-approved public content the hosted guide may see. Drafts and chat-unapproved
// projects are filtered out here, so nothing private reaches a provider.
import humanoid from '../../src/content/projects/humanoid-robot.json'
import daetal from '../../src/content/projects/daetal.json'
import citizen from '../../src/content/projects/citizen-inquiry.json'
import finwoven from '../../src/content/projects/finwoven.json'
import xed7 from '../../src/content/projects/xed7.json'
import arc from '../../src/content/projects/arc-story-design.json'
import sonderfolk from '../../src/content/projects/sonderfolk.json'
import careerAtlas from '../../src/content/projects/career-atlas.json'
import hintboxd from '../../src/content/projects/hintboxd.json'
import nsap from '../../src/content/projects/nsap-classifier.json'
import siva from '../../src/content/projects/siva-robotics.json'
import bytenora from '../../src/content/projects/bytenora.json'

interface Raw { slug: string; category: string; title: string; summary: string; approved: boolean; chatApproved: boolean; chatAnswer?: string }
const all = [humanoid, daetal, citizen, finwoven, xed7, arc, sonderfolk, careerAtlas, hintboxd, nsap, siva, bytenora] as Raw[]

export const publishedProjects = all.filter((p) => p.approved)
export const chatContext = all
  .filter((p) => p.approved && p.chatApproved)
  .map((p) => ({ slug: p.slug, title: p.title, path: `/${p.category}/${p.slug}`, summary: p.summary, note: p.chatAnswer }))

export const siteRoutes = new Set([
  '/', '/work', '/tech', '/branding', '/side-quests', '/side-quests/dead-air', '/side-quests/pixel-garden', '/about', '/about/walk', '/contact',
  ...publishedProjects.map((p) => `/${p.category}/${p.slug}`),
])
