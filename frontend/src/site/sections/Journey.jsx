import { SectionHead } from '../components/SectionHead.jsx';

export function Journey({ content, section }) {
  return (
    <section id="journey" className="journey" data-scene="journey">
      <SectionHead section={section} />
      <ol>
        {content.journey.map((step) => (
          <li key={step.id} data-step>
            <div className="journey-step">
              {step.period && <p className="journey-period">{step.period}</p>}
              <h3>{step.title}</h3>
              {step.place && <p className="journey-place">{step.place}</p>}
              <p>{step.description}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
