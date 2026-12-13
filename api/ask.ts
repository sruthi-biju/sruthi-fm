// Deployable handler (Vercel / Netlify / Cloudflare style Web Request -> Response).
import { handleAsk } from './_lib/ask-core'
export const config = { runtime: 'edge' }
export default (req: Request) => handleAsk(req, (globalThis as { process?: { env: Record<string, string> } }).process?.env ?? {})
