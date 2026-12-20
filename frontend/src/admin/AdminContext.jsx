import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { request } from '../lib/api.js';

const AdminContext = createContext(null);
export const useAdmin = () => useContext(AdminContext);

export function AdminProvider({ token, onToken, onSignedOut, children }) {
  const [data, setData] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [toast, setToast] = useState(null);
  const [dirty, setDirty] = useState(false);
  const toastTimer = useRef();

  const notify = useCallback((message, kind = 'ok') => {
    clearTimeout(toastTimer.current);
    setToast({ message, kind });
    toastTimer.current = setTimeout(() => setToast(null), kind === 'ok' ? 3500 : 7000);
  }, []);

  const call = useCallback(
    async (path, options) => {
      try {
        return await request(path, { ...options, token });
      } catch (error) {
        if (error.status === 401) onSignedOut(error.message);
        throw error;
      }
    },
    [token, onSignedOut]
  );

  const reload = useCallback(async () => {
    setLoadError('');
    try {
      setData(await call('/admin/overview'));
    } catch (error) {
      setLoadError(error.message);
    }
  }, [call]);

  useEffect(() => {
    reload();
  }, [reload]);

  // Ask before closing the tab with unsaved edits.
  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (event) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const value = useMemo(
    () => ({
      data,
      loadError,
      toast,
      dirty,
      setDirty,
      notify,
      call,
      reload,
      onToken,
      setContent: (key, next) => setData((d) => ({ ...d, content: { ...d.content, [key]: next } })),
      setUnread: (change) => setData((d) => ({ ...d, unread: Math.max(0, d.unread + change) })),
    }),
    [data, loadError, toast, dirty, notify, call, reload, onToken]
  );

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}
