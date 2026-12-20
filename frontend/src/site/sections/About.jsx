import { assetUrl } from '../../lib/api.js';
import { SectionHead } from '../components/SectionHead.jsx';

export function About({ content, section }) {
  const { about, profile } = content;
  return (
    <section id="about" className="panel about">
      <SectionHead section={section} />
      <div className={`about-main ${profile.photo ? 'has-photo' : ''}`}>
        {profile.photo && <img className="about-photo" src={assetUrl(profile.photo)} alt={profile.name} loading="lazy" />}
        <div className="about-body">
          {about.body.split(/\n\s*\n/).filter(Boolean).map((text) => <p key={text}>{text}</p>)}
        </div>
        <dl className="about-facts">
          {about.educationTitle && (
            <div>
              <dt>Education</dt>
              <dd>{about.educationTitle}</dd>
              <dd>{about.educationDetail}</dd>
            </div>
          )}
          {profile.location && (
            <div>
              <dt>Based in</dt>
              <dd>{profile.location}</dd>
            </div>
          )}
          {about.softSkills.length > 0 && (
            <div>
              <dt>How I work</dt>
              <dd>{about.softSkills.join(', ')}</dd>
            </div>
          )}
        </dl>
      </div>
      {about.strengths.length > 0 && (
        <ul className="strengths">
          {about.strengths.map((item) => (
            <li key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
