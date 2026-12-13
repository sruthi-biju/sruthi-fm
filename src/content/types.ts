export type Category = 'tech' | 'branding' | 'side-quests'

export interface MediaItem {
  src: string
  alt: string
  caption?: string
  credit?: string
  width?: number
  height?: number
  /** Poster frame for a video. */
  poster?: string
  /** What the viewer is looking at: Real footage, Mockup, AI-generated render and so on. */
  label?: string
}

export interface ProjectLink { label: string; href: string }

export interface BrandSection { id: string; label: string; plates: string[] }

export interface Project {
  slug: string
  category: Category
  order: number
  title: string
  shortTitle?: string
  kind: string
  summary: string
  tags: string[]
  focus?: string[]
  tools?: string[]
  role?: string
  collaborators?: string[]
  status?: string
  year?: string
  challenge?: string
  contribution?: string
  decisions?: string[]
  outcome?: string
  lessons?: string[]
  howItWorks?: string
  steps?: string[]
  toolsNote?: string
  publication?: { title: string; venue: string; href: string; authors: string }
  featured?: string
  endCard?: string
  media?: MediaItem[]
  links?: ProjectLink[]
  credits?: string[]
  transcript?: string
  icon?: string
  theme?: { bg: string; ink: string; paper: string; accent: string; font: 'display' | 'sans' }
  sections?: BrandSection[]
  chatAnswer?: string
  /** Publication approval. Unapproved files only ship when VITE_INCLUDE_DRAFTS=true. */
  approved: boolean
  /** Whether this project's copy may be sent to a hosted AI guide. */
  chatApproved: boolean
}
