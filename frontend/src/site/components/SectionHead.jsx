export function SectionHead({ section }) {
  return (
    <div className="section-head">
      <h2>{section.heading}</h2>
      {section.intro && <p>{section.intro}</p>}
    </div>
  );
}
