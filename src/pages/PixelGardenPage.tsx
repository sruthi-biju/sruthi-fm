import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { PixelPlant } from '../components/PixelPlant'
import type { WindMode } from '../lib/plant'
import { useMeta } from '../lib/useMeta'
import { useStation } from '../lib/station'
import s from './PixelGardenPage.module.css'

const WINDS: { id: WindMode; label: string }[] = [
  { id: 'calm', label: 'Calm' },
  { id: 'breeze', label: 'Breeze' },
  { id: 'storm', label: 'Storm' },
]

export default function PixelGardenPage() {
  useMeta('Pixel garden', 'Three pixel plants on the Sruthi FM rooftop. Shake them, pull a branch, and change the wind.')
  const [wind, setWind] = useState<WindMode>('breeze')
  const [dir, setDir] = useState(1)
  const { animate, setPaused } = useStation()
  return (
    <div className={`page ${s.page}`}>
      <div className="night-bg" />
      <Link to="/side-quests" className={s.crumb}><Icon name="back" size={16} /> Side quests</Link>
      <header className={s.head}>
        <h1 className="title-xl">Pixel garden</h1>
        <p className={s.intro}>A cherry tree, a bush and a maple on the station roof. Click a tree to shake it, grab a branch and pull, or turn up the wind. Leaves let go from the outside in, and they grow back.</p>
      </header>
      <div className={s.controls} role="group" aria-label="Wind">
        <span className={s.label}>Wind</span>
        <div className={s.seg} role="radiogroup" aria-label="Wind strength">
          {WINDS.map((w) => (
            <label key={w.id} className={s.opt}>
              <input type="radio" name="wind" value={w.id} checked={wind === w.id} onChange={() => setWind(w.id)} />
              <span>{w.label}</span>
            </label>
          ))}
        </div>
        <button type="button" className="btn small ghost" onClick={() => setDir((d) => -d)} aria-label={`Wind blows ${dir > 0 ? 'right' : 'left'}. Switch direction`}>
          {dir > 0 ? <>Blowing right <Icon name="arrow" size={16} /></> : <><Icon name="back" size={16} /> Blowing left</>}
        </button>
      </div>
      {!animate && (
        <p className="draft-note">Motion is paused, so the garden is holding still. <button type="button" className={s.inline} onClick={() => setPaused(false)}>Resume motion</button></p>
      )}
      <div className={s.beds}>
        <PixelPlant kind="cherry" wind={wind} dir={dir} seed={11} />
        <PixelPlant kind="bush" wind={wind} dir={dir} seed={4} />
        <PixelPlant kind="maple" wind={wind} dir={dir} seed={23} />
      </div>
      <p className={s.keys}>Keyboard: Tab to a plant, then Enter shakes it and the arrow keys push a gust.</p>
    </div>
  )
}
