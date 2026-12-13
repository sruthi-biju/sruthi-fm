import { clientKey, json, rateLimited, readJson, type Env } from './shared'

const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/

export interface ContactInput { name: string; email: string; message: string; website?: string }

export type ContactCheck = { ok: true; value: ContactInput } | { ok: false; errors: Record<string, string> }

export function validateContact(body: unknown): ContactCheck {
  const b = (body && typeof body === 'object' ? body : {}) as Record<string, unknown>
  const errors: Record<string, string> = {}
  const name = typeof b.name === 'string' ? b.name.trim() : ''
  const email = typeof b.email === 'string' ? b.email.trim() : ''
  const message = typeof b.message === 'string' ? b.message.trim() : ''
  if (!name || name.length > 100) errors.name = 'Please add your name (up to 100 characters).'
  if (!EMAIL.test(email)) errors.email = 'Please add an email address Sruthi can reply to.'
  if (message.length < 10 || message.length > 4000) errors.message = 'Messages need 10 to 4000 characters.'
  if (Object.keys(errors).length) return { ok: false, errors }
  return { ok: true, value: { name, email, message, website: typeof b.website === 'string' ? b.website : '' } }
}

/**
 * POST /api/contact {name,email,message,website} -> 202 {ok:true}
 * Sends to the fixed CONTACT_RECIPIENT through CONTACT_PROVIDER_URL (e.g. a transactional
 * mail API or form relay). Responds ok only when the provider accepts the message.
 */
export async function handleContact(req: Request, env: Env, fetchImpl: typeof fetch = fetch): Promise<Response> {
  const body = await readJson(req, 10_000)
  if (body instanceof Response) return body
  const v = validateContact(body)
  if (!v.ok) return json(422, { error: 'invalid', fields: v.errors })
  const input = v.value
  if (input.website) return json(202, { ok: true }) // honeypot: pretend success, send nothing
  if (rateLimited('contact:' + clientKey(req), 3, 10 * 60_000)) return json(429, { error: 'rate_limited' })
  if (!env.CONTACT_PROVIDER_URL || !env.CONTACT_RECIPIENT) return json(503, { error: 'not_configured' })
  try {
    const res = await fetchImpl(env.CONTACT_PROVIDER_URL, {
      method: 'POST',
      signal: AbortSignal.timeout(10_000),
      headers: { 'content-type': 'application/json', ...(env.CONTACT_PROVIDER_KEY ? { authorization: `Bearer ${env.CONTACT_PROVIDER_KEY}` } : {}) },
      body: JSON.stringify({
        to: env.CONTACT_RECIPIENT,
        reply_to: input.email,
        subject: `Sruthi FM message from ${input.name}`,
        text: `${input.message}\n\n— ${input.name} <${input.email}>`,
      }),
    })
    return res.ok ? json(202, { ok: true }) : json(502, { error: 'provider_error' })
  } catch {
    return json(504, { error: 'timeout' })
  }
}
