import { useEffect } from 'react'

/**
 * Site-wide pointer effect. Headings and text are never animated:
 * - cards get a soft spotlight under the pointer.
 * Skipped entirely when motion is paused or the visitor prefers reduced motion.
 */
export function useMotion(_path: string, enabled: boolean) {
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
