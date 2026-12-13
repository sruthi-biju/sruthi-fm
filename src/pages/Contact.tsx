import { ContactTerminal } from '../components/ContactTerminal'
import { site } from '../content'
import { useMeta } from '../lib/useMeta'

export default function Contact() {
  useMeta('Contact', 'Send Sruthi Biju a message through the Sruthi FM studio terminal.')
  return (
    <div className="page">
      <div className="night-bg" />
      <span className="eyebrow">Studio line</span>
      <h1 className="title-xl">Send a message</h1>
      <p style={{ maxWidth: '60ch', marginBottom: 12 }}>{site.cta}</p>
      <p style={{ maxWidth: '60ch', marginBottom: 28, fontFamily: 'var(--font-mono)', fontSize: '1.2rem' }}>
        {site.publicEmail && <><a href={`mailto:${site.publicEmail}`}>{site.publicEmail}</a>{' · '}</>}
        {site.socials.map((l, i) => <span key={l.href}>{i > 0 && ' · '}<a href={l.href} rel="noopener me" target="_blank">{l.label}</a></span>)}
      </p>
      <ContactTerminal />
    </div>
  )
}
