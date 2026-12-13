import { knownRoutes, projects, site } from '../content'
import { localAnswer, type GuideAnswer } from './localGuide'

export class AskError extends Error {
  constructor(public kind: 'offline' | 'timeout' | 'rate' | 'unavailable' | 'cancelled' | 'bad') {
    super(kind)
  }
}

/** Replaceable adapter. Local mode never leaves the browser. */
export async function ask(question: string, projectSlug: string | undefined, signal: AbortSignal): Promise<GuideAnswer> {
  if (site.askMode !== 'connected') return localAnswer(question, projects)
  if (!navigator.onLine) throw new AskError('offline')
  const timeout = AbortSignal.timeout?.(15_000)
  const combined = timeout && 'any' in AbortSignal ? (AbortSignal as unknown as { any: (s: AbortSignal[]) => AbortSignal }).any([signal, timeout]) : signal
  let res: Response
  try {
    res = await fetch('/api/ask', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ question, projectSlug }), signal: combined })
  } catch (e) {
    if (signal.aborted) throw new AskError('cancelled')
    throw new AskError((e as Error).name === 'TimeoutError' ? 'timeout' : 'offline')
  }
  if (res.status === 429) throw new AskError('rate')
  if (!res.ok) throw new AskError(res.status >= 500 ? 'unavailable' : 'bad')
  const data = (await res.json()) as { answer?: string; links?: { label: string; href: string }[] }
  if (!data.answer) throw new AskError('unavailable')
  const routes = new Set(knownRoutes())
  return { answer: data.answer, links: (data.links ?? []).filter((l) => routes.has(l.href)), matched: true }
}
