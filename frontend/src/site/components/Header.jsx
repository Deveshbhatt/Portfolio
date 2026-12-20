import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ResumeLink } from './ResumeLink.jsx';

const shortName = (name) => {
  const words = name.split(/\s+/);
  return words.length > 2 ? `${words[0]} ${words.at(-1)}` : name;
};

export function Header({ profile, links, resume }) {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const check = () => setSolid(window.scrollY > window.innerHeight * 0.82);
    check();
    window.addEventListener('scroll', check, { passive: true });
    return () => window.removeEventListener('scroll', check);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => event.key === 'Escape' && setOpen(false);
    const wide = window.matchMedia('(min-width: 1000px)');
    const onWide = () => wide.matches && setOpen(false);
    document.addEventListener('keydown', onKey);
    wide.addEventListener('change', onWide);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      wide.removeEventListener('change', onWide);
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <header className={`header ${solid || open ? 'is-solid' : ''}`}>
      <a className="header-name" href="#top" onClick={() => setOpen(false)}>{shortName(profile.name)}</a>
      <button
        type="button"
        className="menu-button"
        aria-expanded={open}
        aria-controls="site-menu"
        aria-label={open ? 'Close menu' : 'Open menu'}
        onClick={() => setOpen(!open)}
      >
        {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
      </button>
      <nav id="site-menu" className={open ? 'is-open' : ''} aria-label="Main">
        {links.map((link) => (
          <a key={link.id} href={`#${link.id}`} onClick={() => setOpen(false)}>{link.label}</a>
        ))}
        <ResumeLink resume={resume} className="header-resume">Resume</ResumeLink>
      </nav>
    </header>
  );
}
