import { useEffect } from 'react'

const GLYPHS = '▓▒░#@%&*+=<>/\\|01'
const REVEAL = 'main .page > :not(.night-bg):not([class*="bg"]), main section, main figure, main [data-reveal], main ol > li, main ul[class] > li'

/**
 * Site-wide motion, applied after each route change:
 * - sections fade and rise into view as you scroll,
 * - the page title tunes in from radio static,
 * - buttons lean toward the pointer, and cards get a soft spotlight.
 * Skipped entirely when motion is paused or the visitor prefers reduced motion.
 */
export function useMotion(path: string, enabled: boolean) {
  useEffect(() => {
    const main = document.getElementById('main')
    if (!main || path === '/') return
    if (!enabled || typeof IntersectionObserver === 'undefined') {
      main.querySelectorAll<HTMLElement>('[data-rv]').forEach((el) => (el.dataset.rv = '1'))
      return
    }
    let io: IntersectionObserver | null = null
    const raf = requestAnimationFrame(() => {
      const els = [...main.querySelectorAll<HTMLElement>(REVEAL)].filter((el) => !el.closest('[data-rv]') || el.dataset.rv)
      io = new IntersectionObserver((entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue
          ;(e.target as HTMLElement).dataset.rv = '1'
          io?.unobserve(e.target)
        }
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 })
      const seen = new Map<Element, number>()
      for (const el of els) {
        if (el.dataset.rv === '1') continue
        const parent = el.parentElement!
        const i = seen.get(parent) ?? 0
        seen.set(parent, i + 1)
        el.style.setProperty('--rv-d', `${Math.min(i, 6) * 60}ms`)
        el.dataset.rv = '0'
        io.observe(el)
      }
      scramble(main.querySelector('h1'))
    })
    return () => { cancelAnimationFrame(raf); io?.disconnect() }
  }, [path, enabled])

  useEffect(() => {
    if (!enabled || !matchMedia('(pointer: fine)').matches) return
    const move = (e: PointerEvent) => {
      const t = e.target as Element | null
      const btn = t?.closest?.<HTMLElement>('.btn')
      if (btn) {
        const r = btn.getBoundingClientRect()
        btn.style.setProperty('--tx', `${((e.clientX - r.left) / r.width - 0.5) * 6}px`)
        btn.style.setProperty('--ty', `${((e.clientY - r.top) / r.height - 0.5) * 6}px`)
      }
      const card = t?.closest?.<HTMLElement>('[data-spot]')
      if (card) {
        const r = card.getBoundingClientRect()
        card.style.setProperty('--mx', `${e.clientX - r.left}px`)
        card.style.setProperty('--my', `${e.clientY - r.top}px`)
      }
    }
    const out = (e: PointerEvent) => {
      const btn = (e.target as Element | null)?.closest?.<HTMLElement>('.btn')
      if (btn && !btn.contains(e.relatedTarget as Node)) { btn.style.removeProperty('--tx'); btn.style.removeProperty('--ty') }
    }
    document.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerout', out, { passive: true })
    return () => { document.removeEventListener('pointermove', move); document.removeEventListener('pointerout', out) }
  }, [enabled])
}

/** Decode a heading from static. Only text node values change, so React's nodes stay put. */
function scramble(h: Element | null) {
  if (!h) return
  const walker = document.createTreeWalker(h, NodeFilter.SHOW_TEXT)
  const nodes: { n: Text; final: string }[] = []
  while (walker.nextNode()) {
    const n = walker.currentNode as Text
    if (n.nodeValue?.trim()) nodes.push({ n, final: n.nodeValue })
  }
  if (!nodes.length) return
  h.setAttribute('aria-label', nodes.map((x) => x.final).join(''))
  const start = performance.now()
  const dur = 520
  const tick = (now: number) => {
    const p = Math.min(1, (now - start) / dur)
    for (const { n, final } of nodes) {
      const keep = Math.floor(final.length * p)
      n.nodeValue = final.slice(0, keep) + [...final.slice(keep)].map((c) => (c === ' ' ? ' ' : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join('')
    }
    if (p < 1) requestAnimationFrame(tick)
    else { nodes.forEach(({ n, final }) => (n.nodeValue = final)); h.removeAttribute('aria-label') }
  }
  requestAnimationFrame(tick)
}
