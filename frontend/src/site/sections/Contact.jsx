import { useRef, useState } from 'react';
import { request } from '../../lib/api.js';
import { SectionHead } from '../components/SectionHead.jsx';

function Field({ name, label, error, as: Tag = 'input', ...props }) {
  return (
    <div className="field">
      <label htmlFor={`contact-${name}`}>{label}</label>
      <Tag
        id={`contact-${name}`}
        name={name}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `contact-${name}-error` : undefined}
        {...props}
      />
      {error && <p className="field-error" id={`contact-${name}-error`}>{error}</p>}
    </div>
  );
}

function MessageForm({ email }) {
  const [state, setState] = useState({ status: 'idle', errors: {}, message: '' });
  const slowTimer = useRef();
  const sending = state.status === 'sending';

  async function send(event) {
    event.preventDefault();
    if (sending) return;
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setState({ status: 'sending', errors: {}, message: '' });
    slowTimer.current = setTimeout(
      () => setState((s) => ({ ...s, message: 'Still sending. The server is waking up, which can take up to a minute.' })),
      5000
    );
    try {
      await request('/messages', { method: 'POST', body: data });
      form.reset();
      setState({ status: 'sent', errors: {}, message: 'Message sent. I’ll reply by email.' });
    } catch (error) {
      const hint = error.status === 422 ? error.message : `${error.message} You can also write to ${email}.`;
      setState({ status: 'failed', errors: error.fields, message: hint });
    } finally {
      clearTimeout(slowTimer.current);
    }
  }

  return (
    <form className="contact-form" onSubmit={send} noValidate>
      <div className="field-row">
        <Field name="name" label="Your name" autoComplete="name" error={state.errors.name} />
        <Field name="email" label="Your email" type="email" autoComplete="email" error={state.errors.email} />
      </div>
      <Field name="subject" label="What is it about?" error={state.errors.subject} />
      <Field name="message" label="Your message" as="textarea" rows={5} error={state.errors.message} />
      <div className="trap" aria-hidden="true">
        <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <button type="submit" className="button" disabled={sending}>{sending ? 'Sending…' : 'Send message'}</button>
      <p className={`form-status is-${state.status}`} role="status">{state.message}</p>
    </form>
  );
}

export function Contact({ content, section }) {
  const { contact } = content;
  return (
    <section id="contact" className="contact" data-scene="contact">
      <div className="contact-panel">
        <div className="contact-info">
          <SectionHead section={section} />
          <ul className="contact-links">
            <li><a href={`mailto:${contact.email}`}>{contact.email}</a></li>
            {contact.phone && <li><a href={`tel:${contact.phone.replace(/[^\d+]/g, '')}`}>{contact.phone}</a></li>}
            {contact.whatsapp && (
              <li><a href={`https://wa.me/${contact.whatsapp}`} target="_blank" rel="noreferrer">Chat on WhatsApp</a></li>
            )}
            {contact.links.map((link) => (
              <li key={link.url}><a href={link.url} target="_blank" rel="noreferrer">{link.label}</a></li>
            ))}
          </ul>
        </div>
        <MessageForm email={contact.email} />
      </div>
    </section>
  );
}
