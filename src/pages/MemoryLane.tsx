import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { StoryViewer } from '../components/StoryViewer'
import { findStory, shops } from '../content/lane'
import { useMeta } from '../lib/useMeta'
import { useStation } from '../lib/station'
import s from './MemoryLane.module.css'

const WORLD = 3072
const SHOP_W = 384
const SPEED = 300 // world px per second
const center = (slot: number) => slot * SHOP_W + SHOP_W / 2
const STAMPS = 'sfm-lane-stamps'
const readStamps = () => { try { return new Set<string>(JSON.parse(localStorage.getItem(STAMPS) ?? '[]')) } catch { return new Set<string>() } }

type Pose = 'front' | 'back' | 'side' | 'walk'

/**
 * Kochi After Hours: walk Sruthi down a street of eight shops, one per milestone.
 * Arrow keys or the on-screen buttons walk; Enter or Up goes into the nearest shop.
 */
export default function MemoryLane() {
  useMeta('Memory Lane', 'Walk down a Kochi street where each shop holds a milestone from Sruthi’s journey.')
  const [params] = useSearchParams()
  const start = findStory(params.get('shop'))?.shop?.slot ?? 0
  const { animate, play } = useStation()
  const [x, setX] = useState(center(start) - 90)
  const [face, setFace] = useState<1 | -1>(1)
  const [pose, setPose] = useState<Pose>('side')
  const [frame, setFrame] = useState(0)
  const [open, setOpen] = useState<number | null>(null)
  const [stamps, setStamps] = useState(readStamps)
  const [vw, setVw] = useState(800)
  const view = useRef<HTMLDivElement>(null)
  const xRef = useRef(x)
  xRef.current = x
  const dir = useRef(0)
  const target = useRef<{ x: number; then?: () => void } | null>(null)
  const [scale, setScale] = useState(1)

  useEffect(() => {
    const el = view.current
    if (!el) return
    const ro = new ResizeObserver(() => { setVw(el.clientWidth); setScale(el.clientHeight / 512) })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const near = shops.reduce((best, st, i) => (Math.abs(center(st.shop!.slot) - x) < Math.abs(center(shops[best].shop!.slot) - x) ? i : best), 0)
  const atDoor = Math.abs(center(shops[near].shop!.slot) - x) < 110

  const enter = useCallback((i: number) => {
    dir.current = 0
    target.current = null
    setPose('back')
    play('confirm')
    window.setTimeout(() => {
      setOpen(i)
      setStamps((prev) => {
        const n = new Set(prev).add(shops[i].id)
        try { localStorage.setItem(STAMPS, JSON.stringify([...n])) } catch { /* private mode */ }
        return n
      })
    }, animate ? 350 : 0)
  }, [animate, play])

  const walkTo = useCallback((i: number, go = false) => {
    const tx = center(shops[i].shop!.slot)
    if (!animate) { setX(tx); setFace(tx >= xRef.current ? 1 : -1); if (go) enter(i); return }
    target.current = { x: tx, then: go ? () => enter(i) : undefined }
  }, [animate, enter])

  // Movement loop
  useEffect(() => {
    let raf = 0
    let last = performance.now()
    let acc = 0
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      let d = dir.current
      const t = target.current
      if (!d && t) {
        const gap = t.x - xRef.current
        if (Math.abs(gap) < 6) { setX(t.x); target.current = null; setPose('front'); t.then?.() }
        else d = Math.sign(gap)
      }
      if (d) {
        const nx = Math.max(60, Math.min(WORLD - 60, xRef.current + d * SPEED * dt))
        setX(nx)
        setFace(d > 0 ? 1 : -1)
        setPose('walk')
        acc += dt
        if (acc > 0.12) { acc = 0; setFrame((f) => (f + 1) % 4) }
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])

  // Keyboard
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (open !== null || (e.target as HTMLElement).closest('input, textarea')) return
      if (e.key === 'ArrowRight' || e.key === 'd') { dir.current = 1; target.current = null; e.preventDefault() }
      else if (e.key === 'ArrowLeft' || e.key === 'a') { dir.current = -1; target.current = null; e.preventDefault() }
      else if ((e.key === 'ArrowUp' || e.key === 'Enter') && !(e.target as HTMLElement).closest('button, a')) { if (atDoor) enter(near); else walkTo(near, true); e.preventDefault() }
    }
    const up = (e: KeyboardEvent) => {
      if ((e.key === 'ArrowRight' || e.key === 'd') && dir.current > 0) { dir.current = 0; setPose('side') }
      if ((e.key === 'ArrowLeft' || e.key === 'a') && dir.current < 0) { dir.current = 0; setPose('side') }
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up) }
  }, [open, atDoor, near, enter, walkTo])

  const hold = (d: number) => ({
    onPointerDown: (e: React.PointerEvent) => { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); dir.current = d; target.current = null },
    onPointerUp: () => { dir.current = 0; setPose('side') },
    onPointerCancel: () => { dir.current = 0; setPose('side') },
    onClick: (e: React.MouseEvent) => { if (e.detail === 0) { const i = Math.max(0, Math.min(shops.length - 1, near + d)); walkTo(i) } },
  })

  const worldPx = WORLD * scale
  const cam = Math.max(0, Math.min(worldPx - vw, x * scale - vw / 2))
  const col = pose === 'front' ? 0 : pose === 'back' ? 1 : pose === 'side' ? 2 : [0, 1, 2, 1][frame]
  const row = pose === 'walk' ? 1 : 0
  const cur = shops[near]
  const done = stamps.size >= shops.length

  return (
    <div className={`page ${s.page}`}>
      <div className="night-bg" />
      <nav className={s.crumb} aria-label="Breadcrumb"><Link to="/about"><Icon name="back" size={16} /> sruthi.biju</Link><span>/ Kochi after hours</span></nav>
      <header className={s.head}>
        <h1 className="title-l">Memory Lane</h1>
        <p className={s.intro}>Eight shops on one rainy Kochi street, one for each stop on my way here. Walk along, step inside, and collect a stamp from every shop.</p>
      </header>

      <div className={s.view} ref={view}>
        <div className={s.world} style={{ width: worldPx, transform: `translate3d(${-cam}px,0,0)` }}>
          <img className={s.street} src="/lane/street.webp" alt="" width={3072} height={512} draggable={false} />
          {shops.map((st, i) => (
            <button key={st.id} type="button" className={s.shop} style={{ left: st.shop!.slot * SHOP_W * scale, width: SHOP_W * scale }}
              onClick={() => walkTo(i, true)} aria-label={`Walk to ${st.shop!.name}: ${st.title}, ${st.when}`} data-near={i === near && atDoor || undefined}>
              <span className={s.sign} data-stamped={stamps.has(st.id) || undefined}>{st.shop!.name}{stamps.has(st.id) && <i aria-hidden="true">✓</i>}</span>
            </button>
          ))}
          <div className={s.hero} style={{ left: x * scale, height: 512 * scale * 0.42, transform: `translateX(-50%) scaleX(${face})` }} aria-hidden="true">
            <span className={s.sprite} style={{ backgroundPosition: `${col * 50}% ${row * 100}%` }} />
          </div>
        </div>
        {atDoor && open === null && (
          <p className={s.prompt} aria-hidden="true">Press <kbd>Enter</kbd> or tap the door</p>
        )}
      </div>

      <div className={s.panel}>
        <div className={s.now} aria-live="polite">
          <strong>{cur.shop!.name} · {cur.title}</strong>
          <small>{cur.when}</small>
        </div>
        <span className={s.count}>{done ? 'Street complete! ★' : `${stamps.size} / ${shops.length} stamps`}</span>
      </div>
      <div className={s.chips} role="group" aria-label="Jump to a shop">
        {shops.map((st, i) => (
          <button key={st.id} type="button" onClick={() => walkTo(i)} aria-current={i === near && atDoor ? 'location' : undefined} data-stamped={stamps.has(st.id) || undefined} aria-label={`${i + 1}. ${st.shop!.name}`}>
            {i + 1}
          </button>
        ))}
      </div>
      <div className={s.controls}>
        <button type="button" className={s.pad} aria-label="Walk left" {...hold(-1)}><Icon name="back" size={22} /></button>
        <button type="button" className="btn" onClick={() => (atDoor ? enter(near) : walkTo(near, true))}>Enter {cur.shop!.name}</button>
        <button type="button" className={s.pad} aria-label="Walk right" {...hold(1)}><Icon name="arrow" size={22} /></button>
      </div>
      <p className={s.help}>Keyboard: arrow keys walk, Enter goes inside. Prefer reading? <Link to="/about?view=timeline">See the timeline as a list</Link>. The storefronts are illustrations, not real addresses.</p>

      {open !== null && (
        <StoryViewer list={shops} index={open} mode="post" onIndex={(i) => { setOpen(i); setX(center(shops[i].shop!.slot)) }} onClose={() => { setOpen(null); setPose('front') }} />
      )}
    </div>
  )
}
