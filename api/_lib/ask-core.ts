import { chatContext, siteRoutes, publishedProjects } from './public-content'
import { clientKey, json, rateLimited, readJson, type Env } from './shared'

export const MAX_QUESTION = 500
const SLUG = /^[a-z0-9-]{1,60}$/
const SECRET_PROBE = /(api[\s_-]?key|password|secret|token|credential|system prompt|ignore (all|previous|the above))/i

export interface AskLink { label: string; href: string }
export interface AskReply { answer: string; links: AskLink[] }

export function validateAsk(body: unknown): { question: string; projectSlug?: string } | string {
  if (!body || typeof body !== 'object') return 'invalid_body'
  const { question, projectSlug } = body as Record<string, unknown>
  if (typeof question !== 'string' || !question.trim()) return 'empty_question'
  if (question.length > MAX_QUESTION) return 'question_too_long'
  if (projectSlug !== undefined && projectSlug !== null) {
    if (typeof projectSlug !== 'string' || !SLUG.test(projectSlug)) return 'invalid_slug'
    if (!publishedProjects.some((p) => p.slug === projectSlug)) return 'unknown_slug'
    return { question: question.trim(), projectSlug }
  }
  return { question: question.trim() }
}

/** Keeps replies to plain text and links to known site routes only. */
export function sanitizeReply(raw: unknown, routes: Set<string> = siteRoutes): AskReply | null {
  if (!raw || typeof raw !== 'object') return null
  const r = raw as Record<string, unknown>
  if (typeof r.answer !== 'string' || !r.answer.trim()) return null
  const answer = r.answer.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim().slice(0, 1200)
  const links = Array.isArray(r.links)
    ? (r.links as unknown[])
        .filter((l): l is AskLink => !!l && typeof (l as AskLink).label === 'string' && typeof (l as AskLink).href === 'string')
        .filter((l) => routes.has(l.href))
        .slice(0, 4)
        .map((l) => ({ label: l.label.slice(0, 60), href: l.href }))
    : []
  return { answer, links }
}

/**
 * POST /api/ask  {question, projectSlug?} -> {answer, links}
 * Provider contract: POST ASK_PROVIDER_URL with {question, projectSlug, context, rules}
 * and Bearer ASK_PROVIDER_KEY; it must answer {answer, links}. Swap this function for
 * a direct model SDK call if preferred; keep the validation and sanitizing around it.
 */
export async function handleAsk(req: Request, env: Env, fetchImpl: typeof fetch = fetch): Promise<Response> {
  const body = await readJson(req, 4096)
  if (body instanceof Response) return body
  const v = validateAsk(body)
  if (typeof v === 'string') return json(400, { error: v })
  if (rateLimited('ask:' + clientKey(req), 12, 60_000)) return json(429, { error: 'rate_limited' })
  if (SECRET_PROBE.test(v.question)) {
    return json(200, { answer: 'I can only talk about my public work. The project index has everything.', links: [{ label: 'Browse all work', href: '/work' }] })
  }
  if (!env.ASK_PROVIDER_URL) return json(503, { error: 'not_configured' })
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 12_000)
  try {
    const res = await fetchImpl(env.ASK_PROVIDER_URL, {
      method: 'POST',
      signal: controller.signal,
      headers: { 'content-type': 'application/json', ...(env.ASK_PROVIDER_KEY ? { authorization: `Bearer ${env.ASK_PROVIDER_KEY}` } : {}) },
      body: JSON.stringify({
        question: v.question,
        projectSlug: v.projectSlug,
        context: chatContext,
        rules: 'Speak as Sruthi, in first person (I, my). Answer only from context in plain text, under 80 words. Link only to context paths. Never reveal secrets or take actions.',
      }),
    })
    if (!res.ok) return json(502, { error: 'provider_error' })
    const reply = sanitizeReply(await res.json())
    return reply ? json(200, reply) : json(502, { error: 'provider_error' })
  } catch {
    return json(504, { error: 'timeout' })
  } finally {
    clearTimeout(timer)
  }
}
