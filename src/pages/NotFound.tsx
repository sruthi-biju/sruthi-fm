import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useMeta } from '../lib/useMeta'
import { useStation } from '../lib/station'
import s from './NotFound.module.css'

export default function NotFound() {
  useMeta('Off frequency', 'Nothing is broadcasting on this frequency.')
  const { animate } = useStation()
  const [f, setF] = useState(0)
  useEffect(() => {
    if (!animate) return
    const id = window.setInterval(() => setF((x) => (x + 1) % 4), 150)
    return () => window.clearInterval(id)
  }, [animate])
  const frame = ['step1', 'step2', 'step3', 'step2'][f]
  return (
    <div className={`page ${s.page}`}>
      <div className="night-bg" />
      <div className={s.box}>
        <p className={s.code}>404 · ??.? FM</p>
        <h1 className="title-xl">Off frequency</h1>
        <p>Only static on this dial position. The page may have moved or never existed.</p>
        <div className={s.btns}>
          <Link to="/" className="btn">Back to the studio</Link>
          <Link to="/work" className="btn teal">Browse work</Link>
        </div>
      </div>
      <div className={s.walk} aria-hidden="true" data-animate={animate || undefined}>
        <img className="sprite" src={`/art/${frame}.webp`} alt="" width={512} height={512} />
      </div>
    </div>
  )
}
