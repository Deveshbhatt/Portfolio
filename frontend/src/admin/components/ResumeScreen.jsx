import { FileUp } from 'lucide-react';
import { useState } from 'react';
import { assetUrl } from '../../lib/api.js';
import { useAdmin } from '../AdminContext.jsx';
import { ConfirmDialog } from './ConfirmDialog.jsx';

export function ResumeScreen() {
  const { data, call, setContent, notify } = useAdmin();
  const [busy, setBusy] = useState(false);
  const [removing, setRemoving] = useState(false);
  const { resume } = data.content;

  async function upload(event) {
    const input = event.target;
    const [file] = input.files;
    if (!file) return;
    setBusy(true);
    try {
      const body = new FormData();
      body.append('file', file);
      setContent('resume', await call('/admin/resume', { method: 'POST', body }));
      notify('Resume published');
    } catch (error) {
      notify(error.message, 'bad');
    } finally {
      input.value = '';
      setBusy(false);
    }
  }

  async function remove() {
    setRemoving(false);
    try {
      await call('/admin/resume', { method: 'DELETE' });
      setContent('resume', null);
      notify('Resume removed');
    } catch (error) {
      notify(error.message, 'bad');
    }
  }

  return (
    <>
      <h1>Resume file</h1>
      <p className="admin-intro">
        {resume
          ? 'This is the file visitors get from the resume buttons. A new upload replaces it straight away.'
          : 'No resume is published, so the resume buttons are hidden on the website.'}
      </p>
      {resume && (
        <p className="resume-file">
          <a href={assetUrl(resume.url)}>{resume.filename}</a>
          <span>{Math.max(1, Math.round(resume.size / 1024))} KB, uploaded {new Date(resume.updatedAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</span>
        </p>
      )}
      <div className="form-actions">
        <label className={`upload-button ${busy ? 'is-busy' : ''}`}>
          <FileUp size={18} aria-hidden="true" />
          {busy ? 'Uploading…' : resume ? 'Replace with a new PDF' : 'Upload a PDF'}
          <input type="file" accept="application/pdf" onChange={upload} disabled={busy} />
        </label>
        {resume && <button type="button" className="plain-button" onClick={() => setRemoving(true)}>Remove</button>}
      </div>
      {removing && (
        <ConfirmDialog title="Remove the resume?" action="Remove" onConfirm={remove} onClose={() => setRemoving(false)}>
          The resume buttons disappear from the website until you upload another file.
        </ConfirmDialog>
      )}
    </>
  );
}
