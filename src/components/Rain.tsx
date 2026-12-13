import { useEffect, useRef } from 'react'

interface Props { active: boolean; className?: string; density?: number; color?: string }

/** Two-depth canvas rain. Stops its loop whenever `active` is false or on unmount. */
export function Rain({ active, className, density = 1, color = '164, 178, 255' }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  const drops = useRef<{ x: number; y: number; l: number; v: number; far: boolean }[]>([])

  useEffect(() => {
    const c = ref.current!
    const g = c.getContext('2d')
    if (!g) return
    let w = 0
    let h = 0
    const seed = () => {
      const n = Math.round(((w * h) / 9000) * density)
      drops.current = Array.from({ length: n }, () => {
        const far = Math.random() < 0.62
        return { x: Math.random() * w, y: Math.random() * h, l: far ? 6 + Math.random() * 6 : 12 + Math.random() * 10, v: far ? 2.2 + Math.random() : 4.5 + Math.random() * 2, far }
      })
    }
    const resize = () => {
      w = c.clientWidth
      h = c.clientHeight
      c.width = w
      c.height = h
      seed()
      draw()
    }
    const draw = () => {
      g.clearRect(0, 0, w, h)
      for (const d of drops.current) {
        g.fillStyle = d.far ? `rgba(${color}, 0.22)` : `rgba(${color}, 0.42)`
        const steps = Math.round(d.l / 3)
        for (let i = 0; i < steps; i++) g.fillRect(Math.round(d.x - i * 0.6), Math.round(d.y - i * 3), d.far ? 1 : 2, 3)
      }
    }
    const ro = new ResizeObserver(resize)
    ro.observe(c)
    resize()
    if (!active) return () => ro.disconnect()
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(48, now - last) / 16.7
      last = now
      for (const d of drops.current) {
        d.y += d.v * dt
        d.x -= d.v * 0.18 * dt
        if (d.y - d.l > h) {
          d.y = -Math.random() * 40
          d.x = Math.random() * (w + 40)
        }
      }
      draw()
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [active, density, color])

  return <canvas ref={ref} className={className} aria-hidden="true" />
}
