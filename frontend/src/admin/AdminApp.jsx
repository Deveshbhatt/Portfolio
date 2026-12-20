import { useCallback, useState } from 'react';
import '../styles/admin.css';
import { AdminProvider } from './AdminContext.jsx';
import { Dashboard } from './Dashboard.jsx';
import { Login } from './Login.jsx';

// Kept for this browser tab only. Closing the tab signs out.
const KEY = 'portfolio-admin';

export default function AdminApp() {
  const [token, setToken] = useState(() => sessionStorage.getItem(KEY));
  const [notice, setNotice] = useState('');

  const save = useCallback((next) => {
    sessionStorage.setItem(KEY, next);
    setNotice('');
    setToken(next);
  }, []);

  const signOut = useCallback((message = '') => {
    sessionStorage.removeItem(KEY);
    setNotice(message);
    setToken(null);
  }, []);

  if (!token) return <Login notice={notice} onToken={save} />;
  return (
    <AdminProvider token={token} onToken={save} onSignedOut={signOut}>
      <Dashboard onSignOut={() => signOut()} />
    </AdminProvider>
  );
}
