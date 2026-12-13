import { handleContact } from './_lib/contact-core'
export const config = { runtime: 'edge' }
export default (req: Request) => handleContact(req, (globalThis as { process?: { env: Record<string, string> } }).process?.env ?? {})
