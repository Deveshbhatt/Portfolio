import { assetUrl } from '../../lib/api.js';
import { SectionHead } from '../components/SectionHead.jsx';

export function Certificates({ content, section }) {
  return (
    <section id="certificates" className="panel certificates">
      <SectionHead section={section} />
      <ul className="certificate-grid">
        {content.certificates.map((item) => (
          <li key={item.id}>
            {item.image && (
              <a href={assetUrl(item.image)} target="_blank" rel="noreferrer" aria-label={`Open the ${item.title} certificate`}>
                <img src={assetUrl(item.image)} alt="" loading="lazy" />
              </a>
            )}
            <h3>{item.title}</h3>
            <p>{[item.issuer, item.date].filter(Boolean).join(', ')}</p>
            {item.credentialUrl && (
              <a className="text-link" href={item.credentialUrl} target="_blank" rel="noreferrer">
                Verify<span className="sr-only"> {item.title}</span>
              </a>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
