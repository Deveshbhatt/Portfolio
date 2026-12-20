import { Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useAdmin } from '../AdminContext.jsx';
import { ConfirmDialog } from './ConfirmDialog.jsx';

const when = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

export function MessagesScreen() {
  const { call, notify, setUnread } = useAdmin();
  const [messages, setMessages] = useState(null);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(null);

  const load = useCallback(() => {
    setError('');
    call('/admin/messages').then(setMessages).catch((problem) => setError(problem.message));
  }, [call]);
  useEffect(load, [load]);

  async function setRead(message, read) {
    try {
      await call(`/admin/messages/${message.id}`, { method: 'PATCH', body: { read } });
      setMessages((all) => all.map((m) => (m.id === message.id ? { ...m, read } : m)));
      setUnread(read ? -1 : 1);
    } catch (problem) {
      notify(problem.message, 'bad');
    }
  }

  async function remove() {
    const message = deleting;
    setDeleting(null);
    try {
      await call(`/admin/messages/${message.id}`, { method: 'DELETE' });
      setMessages((all) => all.filter((m) => m.id !== message.id));
      if (!message.read) setUnread(-1);
      notify('Message deleted');
    } catch (problem) {
      notify(problem.message, 'bad');
    }
  }

  return (
    <>
      <h1>Messages</h1>
      <p className="admin-intro">Sent from the contact form on the website.</p>
      {error && (
        <div className="admin-empty">
          <p>{error}</p>
          <button type="button" className="button" onClick={load}>Try again</button>
        </div>
      )}
      {!messages && !error && <p className="admin-empty" role="status">Loading messages…</p>}
      {messages?.length === 0 && <p className="admin-empty">No messages yet. New enquiries will appear here.</p>}
      {messages?.length > 0 && (
        <ul className="message-list">
          {messages.map((message) => (
            <li key={message.id} className={message.read ? '' : 'is-unread'}>
              <div className="message-head">
                <h2>{message.subject || 'No subject'}</h2>
                <p>{message.name}, <a href={`mailto:${message.email}`}>{message.email}</a></p>
                <p><time dateTime={message.createdAt}>{when.format(new Date(message.createdAt))}</time>{!message.read && ', unread'}</p>
              </div>
              <p className="message-body">{message.message}</p>
              <div className="message-actions">
                <a className="button" href={`mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.subject || 'Your message'}`)}`}>Reply by email</a>
                <button type="button" className="quiet-button" onClick={() => setRead(message, !message.read)}>{message.read ? 'Mark as unread' : 'Mark as read'}</button>
                <button type="button" className="icon-button" onClick={() => setDeleting(message)} aria-label={`Delete message from ${message.name}`}><Trash2 size={18} aria-hidden="true" /></button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {deleting && (
        <ConfirmDialog title={`Delete the message from ${deleting.name}?`} action="Delete" onConfirm={remove} onClose={() => setDeleting(null)}>
          This cannot be undone.
        </ConfirmDialog>
      )}
    </>
  );
}
