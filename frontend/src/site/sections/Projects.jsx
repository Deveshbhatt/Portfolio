import { useState } from 'react';
import { Plate } from '../components/Plate.jsx';
import { ProjectDialog } from '../components/ProjectDialog.jsx';
import { SectionHead } from '../components/SectionHead.jsx';

export function Projects({ content, section }) {
  const [open, setOpen] = useState(null);
  const featured = content.projects.filter((p) => p.featured);
  const others = content.projects.filter((p) => !p.featured);

  return (
    <section id="projects" className="panel projects">
      <SectionHead section={section} />
      {featured.map((project) => (
        <article key={project.id} className="feature">
          <Plate project={project} onOpen={() => setOpen(project)} />
          <div className="feature-text">
            <h3>{project.title}</h3>
            <p className="feature-kind">{project.category}</p>
            <p>{project.summary}</p>
            <div className="feature-links">
              <button type="button" className="button" onClick={() => setOpen(project)}>
                See the details<span className="sr-only"> of {project.title}</span>
              </button>
              {project.liveUrl && (
                <a className="text-link" href={project.liveUrl} target="_blank" rel="noreferrer">
                  Visit the site<span className="sr-only"> of {project.title}, opens in a new tab</span>
                </a>
              )}
            </div>
          </div>
        </article>
      ))}
      {others.length > 0 && (
        <div className="project-grid">
          {others.map((project) => (
            <article key={project.id} className="project-card">
              <Plate project={{ ...project, gallery: [] }} onOpen={() => setOpen(project)} />
              <h3>{project.title}</h3>
              <p className="feature-kind">{project.category}</p>
              <p>{project.summary}</p>
            </article>
          ))}
        </div>
      )}
      {open && <ProjectDialog project={open} onClose={() => setOpen(null)} />}
    </section>
  );
}
