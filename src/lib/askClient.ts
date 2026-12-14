import { knownRoutes, projects, site } from '../content'
import { localAnswer, type GuideAnswer } from './localGuide'

export class AskError extends Error {
  constructor(public kind: 'offline' | 'timeout' | 'rate' | 'unavailable' | 'cancelled' | 'bad') {
    super(kind)
  }
}

/** Replaceable adapter. Local mode never leaves the browser. */
export async function ask(question: string, projectSlug: string | undefined, signal: AbortSignal): Promise<GuideAnswer> {
  if (site.askMode !== 'connected') {
    const a = localAnswer(question, projects, { phone: site.phone, email: site.publicEmail, linkedin: site.linkedin })
    return a.intent === 'weather' ? kochiWeather(signal) : a
  }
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

const WMO: [number, string][] = [[0, 'clear skies'], [3, 'a few clouds'], [48, 'fog'], [57, 'drizzle'], [67, 'rain'], [77, 'snow (in Kochi?!)'], [82, 'rain showers'], [99, 'a thunderstorm']]

/** Current Kochi weather from Open-Meteo. Sends only Kochi's coordinates, never the question. */
async function kochiWeather(signal: AbortSignal): Promise<GuideAnswer> {
  const fallback = { answer: 'I couldn’t reach the weather service just now. In Kochi it’s usually warm, and in monsoon season it’s very, very wet.', links: [], matched: true, mood: 'curious' as const }
  try {
    const res = await fetch('https://api.open-meteo.com/v1/forecast?latitude=9.93&longitude=76.26&current=temperature_2m,weather_code', { signal })
    if (!res.ok) return fallback
    const d = (await res.json()) as { current?: { temperature_2m?: number; weather_code?: number } }
    const t = d.current?.temperature_2m
    const code = d.current?.weather_code ?? 0
    if (typeof t !== 'number') return fallback
    const sky = WMO.find(([max]) => code <= max)?.[1] ?? 'mixed skies'
    return { answer: `Right now in Kochi it’s ${Math.round(t)}°C with ${sky}. I can only check Kochi, where the station is. For anywhere else, a weather app knows more than I do.`, links: [], matched: true, mood: code >= 51 ? 'sad' : 'happy' }
  } catch (e) {
    if (signal.aborted) throw new AskError('cancelled')
    return fallback
  }
}
