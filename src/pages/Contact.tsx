import { ContactTerminal } from '../components/ContactTerminal'
import { useMeta } from '../lib/useMeta'

export default function Contact() {
  useMeta('Contact', 'Send Sruthi Biju a message through the Sruthi FM studio terminal.')
  return (
    <div className="page">
      <div className="night-bg" />
      <span className="eyebrow">Studio line</span>
      <h1 className="title-xl">Send a message</h1>
      <p style={{ maxWidth: '60ch', marginBottom: 28 }}>Questions about a project, a role or a collaboration. The mail cat delivers once the message is accepted.</p>
      <ContactTerminal />
    </div>
  )
}
