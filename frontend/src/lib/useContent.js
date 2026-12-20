import { useEffect, useState } from 'react';
import bundled from '../data/content.json';
import { request } from './api.js';

const KEY = 'portfolio-content-v1';

function firstContent() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved?.profile?.name) return saved;
  } catch {
    // Storage can be blocked or damaged. The bundled copy covers both.
  }
  return bundled;
}

/** Shows saved content at once, then swaps in the latest from the API when it arrives. */
export function useContent() {
  const [content, setContent] = useState(firstContent);

  useEffect(() => {
    let active = true;
    request('/content')
      .then((fresh) => {
        if (!active || !fresh?.profile?.name) return;
        const text = JSON.stringify(fresh);
        setContent((current) => (JSON.stringify(current) === text ? current : fresh));
        try {
          localStorage.setItem(KEY, text);
        } catch {
          // Saving is only a speed-up.
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return content;
}
