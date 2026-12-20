import { Download } from 'lucide-react';
import { assetUrl } from '../../lib/api.js';

export function ResumeLink({ resume, className, children }) {
  if (!resume) return null;
  return (
    <a className={className} href={assetUrl(resume.url)} download={resume.filename}>
      <Download size={18} aria-hidden="true" />
      {children}
    </a>
  );
}
