import { useEffect } from 'react'

const REVEAL = 'main section, main figure, main [data-reveal]'

/**
 * Site-wide motion, applied after each route change:
 * - sections fade gently into view as you scroll,
 * - cards get a soft spotlight under the pointer.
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
        el.style.setProperty('--rv-d', `${Math.min(i, 3) * 80}ms`)
        el.dataset.rv = '0'
        io.observe(el)
      }
    })
    return () => { cancelAnimationFrame(raf); io?.disconnect() }
  }, [path, enabled])

  useEffect(() => {
    if (!enabled || !matchMedia('(pointer: fine)').matches) return
    const move = (e: PointerEvent) => {
      const t = e.target as Element | null
      const card = t?.closest?.<HTMLElement>('[data-spot]')
      if (card) {
        const r = card.getBoundingClientRect()
        card.style.setProperty('--mx', `${e.clientX - r.left}px`)
        card.style.setProperty('--my', `${e.clientY - r.top}px`)
      }
    }
    document.addEventListener('pointermove', move, { passive: true })
    return () => { document.removeEventListener('pointermove', move) }
  }, [enabled])
}
