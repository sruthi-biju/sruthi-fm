import { useEffect, useRef, useState } from 'react'
import { site } from '../content'
import { useStation } from '../lib/station'
import { Icon } from './Icon'
import s from './ContactTerminal.module.css'

type Status = 'idle' | 'sending' | 'sent' | 'handed' | 'error' | 'copied'
type Post = 'idle' | 'fold' | 'fly' | 'carry' | 'away' | 'return' | 'home'
const STEPS: [Post, number][] = [['fold', 750], ['fly', 850], ['carry', 3000], ['away', 5000], ['return', 3000], ['home', 0]]

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function ContactTerminal() {
  const { play, animate } = useStation()
  const [form, setForm] = useState({ name: '', email: '', message: '', website: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [status, setStatus] = useState<Status>('idle')
  const [note, setNote] = useState('')
  const sending = useRef(false)
  const mode = site.contactMode === 'web3forms' ? (site.web3formsKey ? 'web3forms' : site.publicEmail ? 'email' : 'none') : site.contactMode === 'email' && !site.publicEmail ? 'none' : site.contactMode
  const [post, setPost] = useState<Post>('idle')
  const card = useRef<HTMLDivElement>(null)
  const cat = useRef<HTMLDivElement>(null)
  const timers = useRef<number[]>([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  /** Fold the postcard, hand it to the cat, and let the cat deliver it. */
  const deliver = () => {
    timers.current.forEach(clearTimeout)
    if (!animate) { setPost('home'); return }
    const c = card.current?.getBoundingClientRect()
    const k = cat.current?.getBoundingClientRect()
    if (c && k) {
      card.current!.style.setProperty('--dx', `${k.left + k.width * 0.72 - (c.left + c.width / 2)}px`)
      card.current!.style.setProperty('--dy', `${k.top + k.height * 0.55 - (c.top + c.height / 2)}px`)
    }
    let at = 0
    for (const [step, ms] of STEPS) {
      timers.current.push(window.setTimeout(() => { setPost(step); if (step === 'carry') play('soft') }, at))
      at += ms
    }
  }

  const reset = () => {
    timers.current.forEach(clearTimeout)
    setPost('idle')
    setStatus('idle')
    setNote('')
    setForm({ name: '', email: '', message: '', website: '' })
  }

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.name.trim()) e.name = 'Add your name.'
    if (!EMAIL.test(form.email.trim())) e.email = 'Add an email address Sruthi can reply to.'
    if (form.message.trim().length < 10) e.message = 'Write at least a sentence (10 characters).'
    setErrors(e)
    const first = Object.keys(e)[0]
    if (first) document.getElementById(`ct-${first}`)?.focus()
    return !first
  }

  const draft = () => `${form.message.trim()}\n\n— ${form.name.trim()} <${form.email.trim()}>`

  const copy = async (text: string, what: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setStatus('copied')
      setNote(`${what} copied to your clipboard.`)
      play('confirm')
    } catch {
      setNote('Copy didn’t work in this browser. Select the text and copy it by hand.')
    }
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (sending.current || status === 'sent') return
    if (!validate()) {
      play('error')
      return
    }
    if (mode === 'web3forms') return sendWeb3()
    if (mode !== 'api') return
    sending.current = true
    setStatus('sending')
    setNote('')
    try {
      const res = await fetch('/api/contact', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(form) })
      if (res.status === 202) {
        setStatus('sent')
        play('success')
        deliver()
      } else {
        const body = await res.json().catch(() => ({}))
        if (res.status === 422 && body.fields) setErrors(body.fields)
        setStatus('error')
        setNote(res.status === 429 ? 'Too many messages in a short time. Please try again in a few minutes.' : res.status === 503 ? 'Message delivery isn’t switched on yet. Your text is still here. Copy it and try again later.' : 'The message didn’t go through. Your text is still here, so you can try again.')
        play('error')
      }
    } catch {
      setStatus('error')
      setNote('You seem to be offline. Your text is still here, so you can try again.')
      play('error')
    } finally {
      sending.current = false
    }
  }

  const sendWeb3 = async () => {
    sending.current = true
    setStatus('sending')
    setNote('')
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({ access_key: site.web3formsKey, subject: `New postcard from ${form.name.trim()} via Sruthi FM`, from_name: 'Sruthi FM', name: form.name.trim(), email: form.email.trim(), message: form.message.trim(), botcheck: form.website }),
      })
      const body = (await res.json().catch(() => ({}))) as { success?: boolean }
      if (res.ok && body.success) {
        setStatus('sent')
        play('success')
        deliver()
      } else {
        setStatus('error')
        setNote('The postcard didn’t go through. Your text is still here, so you can try again.')
        play('error')
      }
    } catch {
      setStatus('error')
      setNote('You seem to be offline. Your text is still here, so you can try again.')
      play('error')
    } finally {
      sending.current = false
    }
  }

  const field = (k: 'name' | 'email' | 'message', label: string, type = 'text', ph = '') => (
    <div className={s.field}>
      <label htmlFor={`ct-${k}`}>{label} <span className={s.req} aria-hidden="true">*</span></label>
      {k === 'message' ? (
        <textarea id={`ct-${k}`} rows={4} placeholder={ph} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `ct-${k}-err` : undefined} maxLength={4000} required />
      ) : (
        <input id={`ct-${k}`} type={type} placeholder={ph} value={form[k]} autoComplete={k === 'name' ? 'name' : 'email'} onChange={(e) => setForm({ ...form, [k]: e.target.value })} aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `ct-${k}-err` : undefined} maxLength={k === 'name' ? 100 : 254} required />
      )}
      {errors[k] && <span id={`ct-${k}-err`} className={s.err}>{errors[k]}</span>}
    </div>
  )

  return (
    <div className={s.card} ref={card} data-post={post} data-sent={status === 'sent' || status === 'handed' || undefined}>
      <div className={s.envelope} aria-hidden="true"><span className={s.flap} /><span className={s.seal} /></div>
      <div className={s.paper}>
        <form className={s.form} onSubmit={submit} noValidate aria-describedby="ct-mode">
          {status === 'sent' || status === 'handed' ? (
            <div className={s.done} role="status">
              <p className={s.doneTitle}>{status === 'sent' ? 'Postcard sent!' : 'Postcard ready to post!'}</p>
              {status === 'sent' ? (
                <p>Thanks, {form.name.trim()}. Your message reached Sruthi, and she’ll reply to {form.email.trim()}.</p>
              ) : (
                <p>Thanks, {form.name.trim()}. Your email app opened with the postcard filled in. Press send there and it goes straight to Sruthi.</p>
              )}
              <p className={s.catNote}>{post === 'away' ? 'The mail cat is out on delivery…' : post === 'home' ? 'The mail cat is back at its post.' : 'Handing it to the mail cat…'}</p>
              <button type="button" className={s.copy} onClick={reset}>Write another</button>
            </div>
          ) : (
            <>
              {field('name', 'Name', 'text', 'Your name')}
              {field('email', 'Email', 'email', 'you@example.com')}
              {field('message', 'Message', 'text', 'Write your message…')}
              <div className={s.hp} aria-hidden="true">
                <label htmlFor="ct-website">Leave this empty</label>
                <input id="ct-website" tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} />
              </div>
              <div className={s.actions}>
                {(mode === 'api' || mode === 'web3forms') && (
                  <button type="submit" className={s.send} disabled={status === 'sending'} aria-busy={status === 'sending'}>
                    <Icon name="send" size={18} /> {status === 'sending' ? 'Sending…' : 'Send'} <span aria-hidden="true">→</span>
                  </button>
                )}
                {mode === 'email' && (
                  <>
                    <a className={s.send} href={`mailto:${site.publicEmail}?subject=${encodeURIComponent('Hello from Sruthi FM')}&body=${encodeURIComponent(draft())}`} onClick={(e) => { if (!validate()) { e.preventDefault(); play('error') } else { play('confirm'); setStatus('handed'); deliver() } }}>
                      <Icon name="send" size={18} /> Send <span aria-hidden="true">→</span>
                    </a>
                    <button type="button" className={s.copy} onClick={() => copy(site.publicEmail, 'Address')}>Copy address</button>
                  </>
                )}
                {mode === 'none' && (
                  <button type="button" className={s.send} onClick={() => { if (validate()) void copy(draft(), 'Your message') }}>Copy my message</button>
                )}
              </div>
              <p id="ct-mode" className={s.mode}>
                {(mode === 'api' || mode === 'web3forms') && 'Your postcard goes straight to Sruthi’s inbox.'}
                {mode === 'email' && 'Send opens your own email app with the postcard filled in.'}
                {mode === 'none' && 'Direct delivery isn’t connected yet. Copy your message and keep it for later.'}
              </p>
              <p className={s.note} role="status" aria-live="polite">{note}</p>
            </>
          )}
        </form>
        <div className={s.back} aria-hidden="true">
          <div className={s.stampRow}>
            <svg className={s.waves} viewBox="0 0 120 50"><path d="M0 10 q10 -8 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 M0 25 q10 -8 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 M0 40 q10 -8 20 0 t20 0 t20 0 t20 0 t20 0 t20 0" /></svg>
            <span className={s.stamp}><img className="sprite" src="/art/smile-256.webp?v=2" alt="" width={120} height={120} /></span>
          </div>
          <span className={s.line}>Sruthi Biju</span>
          <span className={s.line}>Studio 88.4</span>
          <span className={s.line}>Kochi, Kerala</span>
          <svg className={s.postmark} viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="46" /><circle cx="50" cy="50" r="38" />
            <path d="M30 74 q2 -18 8 -30 M38 44 q-10 -4 -16 2 M38 44 q-4 -10 -14 -10 M38 44 q8 -8 16 -4 M38 44 q10 0 14 8" />
            <path d="M58 74 q0 -14 6 -24 M64 50 q-8 -4 -13 1 M64 50 q-2 -9 -10 -9 M64 50 q7 -6 13 -2 M64 50 q8 1 10 8" />
            <path d="M22 76 h56" />
          </svg>
        </div>
      </div>
      <div className={s.cat} ref={cat} aria-hidden="true">
        <img className="sprite" src={post === 'carry' ? '/art/mail.webp?v=2' : post === 'return' ? '/art/walk.webp?v=2' : '/art/sleep.webp?v=2'} alt="" width={512} height={512} />
      </div>
    </div>
  )
}
