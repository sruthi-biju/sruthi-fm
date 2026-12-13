import { useRef, useState } from 'react'
import { site } from '../content'
import { useStation } from '../lib/station'
import s from './ContactTerminal.module.css'

type Status = 'idle' | 'sending' | 'sent' | 'error' | 'copied'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function ContactTerminal() {
  const { play } = useStation()
  const [form, setForm] = useState({ name: '', email: '', message: '', website: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [status, setStatus] = useState<Status>('idle')
  const [note, setNote] = useState('')
  const sending = useRef(false)
  const mode = site.contactMode === 'email' && !site.publicEmail ? 'none' : site.contactMode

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
    if (mode !== 'api') return
    sending.current = true
    setStatus('sending')
    setNote('')
    try {
      const res = await fetch('/api/contact', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(form) })
      if (res.status === 202) {
        setStatus('sent')
        play('success')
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

  const field = (k: 'name' | 'email' | 'message', label: string, type = 'text') => (
    <div className={s.field}>
      <label htmlFor={`ct-${k}`}>{label}</label>
      {k === 'message' ? (
        <textarea id={`ct-${k}`} rows={5} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `ct-${k}-err` : undefined} maxLength={4000} />
      ) : (
        <input id={`ct-${k}`} type={type} value={form[k]} autoComplete={k === 'name' ? 'name' : 'email'} onChange={(e) => setForm({ ...form, [k]: e.target.value })} aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `ct-${k}-err` : undefined} maxLength={k === 'name' ? 100 : 254} />
      )}
      {errors[k] && <span id={`ct-${k}-err`} className={s.err}>{errors[k]}</span>}
    </div>
  )

  return (
    <div className={s.wrap}>
      <div className={s.radio}>
        <div className={s.left} aria-hidden="true">
          <span className={s.plate}>SRUTHI FM</span>
          <span className={s.mini}><img src="/art/kochi-960.webp" alt="" /></span>
          <span className={s.dial} />
          <span className={s.knobs}><i /><i /></span>
        </div>
        <form className={s.screen} onSubmit={submit} noValidate aria-describedby="ct-mode">
          {status === 'sent' ? (
            <div className={s.done} role="status">
              <p className={s.prompt}>&gt; MESSAGE ACCEPTED</p>
              <p>Thanks, {form.name.trim()}. Your message is on its way and Sruthi will reply to {form.email.trim()}.</p>
            </div>
          ) : (
            <>
              <p className={s.prompt}>&gt; NEW TRANSMISSION</p>
              {field('name', 'Name')}
              {field('email', 'Email', 'email')}
              {field('message', 'Message')}
              <div className={s.hp} aria-hidden="true">
                <label htmlFor="ct-website">Leave this empty</label>
                <input id="ct-website" tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} />
              </div>
              <p id="ct-mode" className={s.mode}>
                {mode === 'api' && 'Messages go straight to Sruthi.'}
                {mode === 'email' && 'This opens your own email app with the message filled in.'}
                {mode === 'none' && 'Direct delivery isn’t connected on this preview yet. Copy your message and keep it for when it’s live.'}
              </p>
              <div className={s.actions}>
                {mode === 'api' && (
                  <button type="submit" className="btn" disabled={status === 'sending'} aria-busy={status === 'sending'}>
                    {status === 'sending' ? 'Sending…' : 'Send →'}
                  </button>
                )}
                {mode === 'email' && (
                  <>
                    <a className="btn" href={`mailto:${site.publicEmail}?subject=${encodeURIComponent('Hello from Sruthi FM')}&body=${encodeURIComponent(draft())}`} onClick={(e) => { if (!validate()) e.preventDefault() }}>
                      Open email app
                    </a>
                    <button type="button" className="btn ghost" onClick={() => copy(site.publicEmail, 'Address')}>Copy address</button>
                  </>
                )}
                {mode === 'none' && (
                  <button type="button" className="btn" onClick={() => { if (validate()) void copy(draft(), 'Your message') }}>Copy my message</button>
                )}
              </div>
              <p className={s.note} role="status" aria-live="polite">{note}</p>
            </>
          )}
        </form>
      </div>
      <div className={s.cat} data-sent={status === 'sent' || undefined} aria-hidden="true">
        <img className="sprite" src={status === 'sent' ? '/art/mail.webp' : '/art/sleep.webp'} alt="" width={512} height={512} />
      </div>
    </div>
  )
}
