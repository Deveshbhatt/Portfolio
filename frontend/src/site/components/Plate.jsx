import { useRef } from 'react';
import { assetUrl } from '../../lib/api.js';
import { Contours } from './Contours.jsx';

/** A screenshot that stands in 3D space and leans towards the pointer. */
export function Plate({ project, onOpen }) {
  const ref = useRef(null);
  const second = project.gallery[0];

  const lean = (event) => {
    if (event.pointerType === 'touch') return;
    const box = event.currentTarget.getBoundingClientRect();
    ref.current.style.setProperty('--ry', `${(((event.clientX - box.left) / box.width) * 2 - 1) * 9}deg`);
    ref.current.style.setProperty('--rx', `${(((event.clientY - box.top) / box.height) * 2 - 1) * -7}deg`);
  };
  const settle = () => {
    ref.current.style.setProperty('--ry', '0deg');
    ref.current.style.setProperty('--rx', '0deg');
  };

  return (
    <button
      type="button"
      className={`plate ${second ? 'has-second' : ''}`}
      style={{ '--accent': project.accent || undefined }}
      onPointerMove={lean}
      onPointerLeave={settle}
      onClick={onOpen}
      aria-label={`Open ${project.title}`}
    >
      <span className="plate-scroll">
        <span ref={ref} className="plate-lean">
          <span className="plate-screen">
            {project.coverImage ? (
              <img src={assetUrl(project.coverImage)} alt="" width="1440" height="900" loading="lazy" decoding="async" />
            ) : (
              <Contours seed={project.title} />
            )}
          </span>
          {second && (
            <span className="plate-second">
              <img src={assetUrl(second)} alt="" width="1440" height="900" loading="lazy" decoding="async" />
            </span>
          )}
        </span>
      </span>
    </button>
  );
}
