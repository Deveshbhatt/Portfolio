import { ExternalLink, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { assetUrl } from '../../lib/api.js';

export function ProjectDialog({ project, onClose }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
      dialog.close();
    };
  }, []);

  const images = [project.coverImage, ...project.gallery].filter(Boolean);

  return (
    <dialog
      ref={ref}
      className="project-dialog"
      aria-labelledby="project-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => event.target === ref.current && onClose()}
    >
      <div className="project-sheet">
        <div className="project-sheet-head">
          <div>
            <h2 id="project-title">{project.title}</h2>
            <p>{[project.category, project.year].filter(Boolean).join(', ')}</p>
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Close project">
            <X aria-hidden="true" />
          </button>
        </div>
        <div className="project-sheet-text">
          <p className="project-lead">{project.description || project.summary}</p>
          {project.highlights.length > 0 && (
            <>
              <h3>What I did</h3>
              <ul className="highlights">{project.highlights.map((item) => <li key={item}>{item}</li>)}</ul>
            </>
          )}
          {project.tech.length > 0 && (
            <>
              <h3>Built with</h3>
              <p>{project.tech.join(', ')}</p>
            </>
          )}
          {(project.liveUrl || project.repoUrl) && (
            <div className="project-links">
              {project.liveUrl && (
                <a className="button" href={project.liveUrl} target="_blank" rel="noreferrer">
                  Visit the site <ExternalLink size={18} aria-hidden="true" />
                </a>
              )}
              {project.repoUrl && (
                <a className="button button-outline" href={project.repoUrl} target="_blank" rel="noreferrer">View the code</a>
              )}
            </div>
          )}
        </div>
        {images.length > 0 && (
          <div className="project-images">
            {images.map((src, i) => (
              <img key={src} src={assetUrl(src)} alt={`${project.title}, screen ${i + 1}`} loading="lazy" />
            ))}
          </div>
        )}
      </div>
    </dialog>
  );
}
