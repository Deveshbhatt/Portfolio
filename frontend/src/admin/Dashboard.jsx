import { ExternalLink, LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useAdmin } from './AdminContext.jsx';
import { BlockScreen } from './components/BlockScreen.jsx';
import { CollectionScreen } from './components/CollectionScreen.jsx';
import { LoginScreen } from './components/LoginScreen.jsx';
import { MessagesScreen } from './components/MessagesScreen.jsx';
import { ResumeScreen } from './components/ResumeScreen.jsx';
import { blocks, collections, menu } from './config.js';

const ids = menu.flatMap((group) => group.items.map((item) => item.id));
const TAB = 'portfolio-admin-tab';

export function Dashboard({ onSignOut }) {
  const { data, loadError, toast, dirty, setDirty, reload } = useAdmin();
  const [tab, setTab] = useState(() => {
    const saved = sessionStorage.getItem(TAB);
    return ids.includes(saved) ? saved : 'projects';
  });
  const [menuOpen, setMenuOpen] = useState(false);

  const mayLeave = () => !dirty || window.confirm('Leave without saving? Your changes on this page will be lost.');

  function open(id) {
    setMenuOpen(false);
    if (id === tab || !mayLeave()) return;
    setDirty(false);
    sessionStorage.setItem(TAB, id);
    setTab(id);
    window.scrollTo(0, 0);
  }

  let screen;
  if (loadError && !data) {
    screen = (
      <div className="admin-empty">
        <p>{loadError}</p>
        <button type="button" className="button" onClick={reload}>Try again</button>
      </div>
    );
  } else if (!data) screen = <p className="admin-empty" role="status">Loading your content. This can take up to a minute if the server was asleep.</p>;
  else if (collections[tab]) screen = <CollectionScreen key={tab} name={tab} />;
  else if (blocks[tab]) screen = <BlockScreen key={tab} name={tab} />;
  else if (tab === 'messages') screen = <MessagesScreen />;
  else if (tab === 'resume') screen = <ResumeScreen />;
  else screen = <LoginScreen />;

  return (
    <div className="admin">
      <header className="admin-bar">
        <button type="button" className="icon-button admin-menu-button" aria-expanded={menuOpen} aria-controls="admin-menu" aria-label={menuOpen ? 'Close menu' : 'Open menu'} onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
        <strong>Website manager</strong>
        <a href="/" target="_blank" rel="noreferrer">View website <ExternalLink size={16} aria-hidden="true" /></a>
        <button type="button" onClick={() => mayLeave() && onSignOut()}><LogOut size={16} aria-hidden="true" /> Sign out</button>
      </header>

      <nav id="admin-menu" className={`admin-menu ${menuOpen ? 'is-open' : ''}`} aria-label="Admin">
        {menu.map((group) => (
          <div key={group.title}>
            <h2>{group.title}</h2>
            {group.items.map(({ id, label, icon: Icon }) => (
              <button key={id} type="button" aria-current={tab === id ? 'page' : undefined} onClick={() => open(id)}>
                <Icon size={18} aria-hidden="true" />
                {label}
                {id === 'messages' && data?.unread > 0 && (
                  <span className="admin-count">{data.unread}<span className="sr-only"> unread</span></span>
                )}
              </button>
            ))}
          </div>
        ))}
      </nav>

      <main className="admin-main">{screen}</main>

      <div className="admin-toast" role="status">
        {toast && <p className={`is-${toast.kind}`}>{toast.message}</p>}
      </div>
    </div>
  );
}
