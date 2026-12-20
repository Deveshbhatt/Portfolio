import { useLayoutEffect, useRef } from 'react';
import { ResumeLink } from '../components/ResumeLink.jsx';

// Space between words at 100px, matching the 0.22em gap in site.css.
const GAP = 22;

/** Sizes the name to fill the width: one line on wide screens, one word per line on phones. */
function useFittedName(name) {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const heading = ref.current;
    const fit = () => {
      const { clientWidth: width } = heading;
      const stacked = window.innerWidth < 760;
      heading.dataset.stacked = stacked;
      heading.style.fontSize = '100px';
      const widest = Math.max(...[...heading.children].map((line) => line.offsetWidth));
      const oneLine = [...heading.children].reduce((sum, word) => sum + word.offsetWidth + GAP, -GAP);
      const natural = stacked ? widest : oneLine;
      const lines = stacked ? heading.children.length : 1;
      const tallest = (window.innerHeight * (stacked ? 0.46 : 0.36)) / lines;
      heading.style.fontSize = `${Math.min((100 * width) / natural, tallest / 0.8).toFixed(1)}px`;
      // Keeps the intro below the name on very small screens.
      heading.parentElement.style.setProperty('--name-bottom', `${heading.offsetTop + heading.offsetHeight}px`);
    };
    fit();
    // Measure again once the real font has replaced the fallback.
    document.fonts?.load('800 100px "Anek Latin"').then(fit, () => {});
    // Watches the width, so it also notices a scrollbar appearing.
    const observer = new ResizeObserver(fit);
    observer.observe(heading.parentElement);
    return () => observer.disconnect();
  }, [name]);

  return ref;
}

export function Hero({ content, nextId }) {
  const { profile, hero, resume } = content;
  const nameRef = useFittedName(profile.name);

  // Scrolling sets the name behind the mountains, like the sun going down.
  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const move = () => {
      const { scrollY, innerHeight } = window;
      if (scrollY > innerHeight || !nameRef.current) return;
      nameRef.current.style.setProperty('--sink', `${(scrollY * 1.3).toFixed(1)}px`);
      // Gone before the intro text scrolls up over it.
      nameRef.current.style.opacity = Math.min(1, Math.max(0, 1.7 - (scrollY / innerHeight) * 4.2)).toFixed(2);
    };
    move();
    window.addEventListener('scroll', move, { passive: true });
    return () => window.removeEventListener('scroll', move);
  }, [nameRef]);

  return (
    <section id="top" className="hero" data-scene="hero">
      <h1 ref={nameRef} className="hero-name" aria-label={profile.name}>
        {profile.name.split(/\s+/).map((word, i) => (
          <span key={`${word}-${i}`} aria-hidden="true">{word}</span>
        ))}
      </h1>
      <div className="hero-body">
        <div>
          <p className="hero-role">{profile.role}</p>
          <p className="hero-intro">{hero.intro}</p>
        </div>
        <div className="hero-side">
          <div className="hero-actions">
            <a className="button" href={nextId ? `#${nextId}` : '#contact'}>{hero.primaryLabel}</a>
            <ResumeLink resume={resume} className="button button-glass">{hero.resumeLabel}</ResumeLink>
          </div>
          {profile.available && profile.availabilityText && (
            <p className="hero-available">{profile.availabilityText}</p>
          )}
        </div>
      </div>
    </section>
  );
}
