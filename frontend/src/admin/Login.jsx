import { useState } from 'react';
import { request } from '../lib/api.js';

export function Login({ notice, onToken }) {
  const [busy, setBusy] = useState(false);
  const [slow, setSlow] = useState(false);
  const [error, setError] = useState('');

  async function signIn(event) {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.currentTarget));
    if (!body.code || !body.password) return setError('Enter both the admin code and the password');
    setBusy(true);
    setError('');
    const timer = setTimeout(() => setSlow(true), 5000);
    try {
      const { token } = await request('/auth/login', { method: 'POST', body });
      onToken(token);
    } catch (problem) {
      setError(problem.message);
      setBusy(false);
    } finally {
      clearTimeout(timer);
      setSlow(false);
    }
    return undefined;
  }

  return (
    <main className="login">
      <form onSubmit={signIn} noValidate>
        <h1>Sign in to manage the website</h1>
        {notice && <p className="login-notice">{notice}</p>}
        <label htmlFor="code">Admin code</label>
        <input id="code" name="code" autoComplete="username" autoCapitalize="none" autoFocus />
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" />
        <button type="submit" className="button" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <p className="admin-error" role="alert">{error}</p>
        {slow && <p role="status">The server is waking up. This can take up to a minute.</p>}
        <a href="/">Back to the website</a>
      </form>
    </main>
  );
}
