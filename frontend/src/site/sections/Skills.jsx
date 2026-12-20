import { SectionHead } from '../components/SectionHead.jsx';

export function Skills({ content, section }) {
  return (
    <section id="skills" className="panel skills">
      <SectionHead section={section} />
      <div className="skill-groups">
        {content.skills.map((group) => (
          <div key={group.id} className="skill-group">
            <h3>{group.title}</h3>
            <ul>{group.skills.map((skill) => <li key={skill}>{skill}</li>)}</ul>
          </div>
        ))}
      </div>
    </section>
  );
}
