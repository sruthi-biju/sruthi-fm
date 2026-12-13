/// <reference types="vitest/config" />
import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { handleAsk } from './api/_lib/ask-core'
import { handleContact } from './api/_lib/contact-core'

/**
 * Drops unapproved project files from the bundle unless VITE_INCLUDE_DRAFTS is "true".
 * Each project JSON carries `"approved": false` until Sruthi signs off on it.
 */
export function draftsFilter(includeDrafts: boolean): Plugin {
  return {
    name: 'sruthi-fm-drafts',
    enforce: 'pre',
    transform(code, id) {
      if (!/content[\\/]projects[\\/][^\\/]+\.json$/.test(id)) return null
      const data = JSON.parse(code)
      if (data.approved || includeDrafts) return null
      return { code: 'null', map: null }
    },
  }
}

/** Dev-only bridge so the server adapters can be exercised with `npm run dev`. */
function devApi(env: Record<string, string>): Plugin {
  return {
    name: 'sruthi-fm-dev-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const route = req.url === '/api/ask' ? handleAsk : req.url === '/api/contact' ? handleContact : null
        if (!route) return next()
        const chunks: Buffer[] = []
        for await (const c of req) chunks.push(c as Buffer)
        const request = new Request('http://localhost' + req.url, {
          method: req.method,
          headers: req.headers as Record<string, string>,
          body: req.method === 'POST' ? Buffer.concat(chunks) : undefined,
        })
        const response = await route(request, env)
        res.statusCode = response.status
        response.headers.forEach((v, k) => res.setHeader(k, v))
        res.end(await response.text())
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [draftsFilter(env.VITE_INCLUDE_DRAFTS === 'true'), react(), devApi(env)],
    build: { target: 'es2020', assetsInlineLimit: 0 },
    test: { environment: 'node', include: ['tests/**/*.test.ts'] },
  }
})
