import { SectionHead } from '../components/SectionHead.jsx';

export function Services({ content, section }) {
  return (
    <section id="services" className="panel services">
      <SectionHead section={section} />
      <ul className="service-list">
        {content.services.map((service) => (
          <li key={service.id}>
            <h3>{service.title}</h3>
            <p>{service.description}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
