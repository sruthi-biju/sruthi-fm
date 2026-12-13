export type Env = Record<string, string | undefined>

export const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } })

const buckets = new Map<string, { n: number; reset: number }>()
/** Best-effort in-memory limiter. Use the host's edge rate limiting in production too. */
export function rateLimited(key: string, limit: number, windowMs: number, now = Date.now()) {
  const b = buckets.get(key)
  if (!b || b.reset < now) {
    buckets.set(key, { n: 1, reset: now + windowMs })
    return false
  }
  b.n++
  return b.n > limit
}
export const clientKey = (req: Request) =>
  (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || req.headers.get('x-real-ip') || 'anon'

export async function readJson(req: Request, maxBytes: number): Promise<unknown | Response> {
  if (req.method !== 'POST') return json(405, { error: 'method_not_allowed' })
  const len = Number(req.headers.get('content-length') ?? 0)
  if (len > maxBytes) return json(413, { error: 'too_large' })
  const text = await req.text()
  if (text.length > maxBytes) return json(413, { error: 'too_large' })
  try {
    return JSON.parse(text)
  } catch {
    return json(400, { error: 'invalid_json' })
  }
}
