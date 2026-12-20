import { useEffect } from 'react';
import { useContent } from '../lib/useContent.js';
import '../styles/site.css';
import { Header } from './components/Header.jsx';
import { Backdrop } from './scene/Backdrop.jsx';
import { About } from './sections/About.jsx';
import { Certificates } from './sections/Certificates.jsx';
import { Contact } from './sections/Contact.jsx';
import { Hero } from './sections/Hero.jsx';
import { Journey } from './sections/Journey.jsx';
import { Projects } from './sections/Projects.jsx';
import { Services } from './sections/Services.jsx';
import { Skills } from './sections/Skills.jsx';

const ORDER = [
  ['projects', Projects, (c) => c.projects.length > 0],
  ['services', Services, (c) => c.services.length > 0],
  ['about', About, () => true],
  ['skills', Skills, (c) => c.skills.length > 0],
  ['certificates', Certificates, (c) => c.certificates.length > 0],
  ['journey', Journey, (c) => c.journey.length > 0],
  ['contact', Contact, () => true],
];

export default function SiteApp() {
  const content = useContent();
  const { seo, sections } = content;
  // A section shows when it is switched on and has something in it.
  const shown = ORDER.filter(([key, , hasContent]) => sections[key]?.visible && hasContent(content));

  useEffect(() => {
    document.title = seo.title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', seo.description);
  }, [seo]);

  // The page renders after load, so follow a #section link once the sections exist.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView();
  }, []);

  const links = shown
    .filter(([key]) => sections[key].navLabel)
    .map(([key]) => ({ id: key, label: sections[key].navLabel }));

  return (
    <>
      <a className="skip-link" href="#content">Skip to content</a>
      <Header profile={content.profile} links={links} resume={content.resume} />
      <Backdrop steps={sections.journey?.visible ? content.journey.length : 0} />
      <main>
        <Hero content={content} nextId={shown[0]?.[0]} />
        <div id="content" tabIndex={-1}>
          {shown.map(([key, Section]) => (
            <Section key={key} content={content} section={sections[key]} />
          ))}
        </div>
      </main>
      <footer className="footer">
        <p>© {new Date().getFullYear()} {content.profile.name}</p>
        <p>{content.contact.footerText}</p>
      </footer>
    </>
  );
}
