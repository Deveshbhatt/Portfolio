import { ImagePlus, Plus, Trash2 } from 'lucide-react';
import { useId, useState } from 'react';
import { assetUrl } from '../../lib/api.js';
import { useAdmin } from '../AdminContext.jsx';
import { shrinkImage } from './shrinkImage.js';

/** Sends one picture to the API and returns its address. */
function useImageUpload(onDone) {
  const { call, notify } = useAdmin();
  const [busy, setBusy] = useState(false);

  async function upload(event) {
    const input = event.target;
    const [file] = input.files;
    if (!file) return;
    setBusy(true);
    try {
      const body = new FormData();
      body.append('file', await shrinkImage(file));
      const { url } = await call('/admin/images', { method: 'POST', body });
      onDone(url);
      notify('Image uploaded. Save to publish it.');
    } catch (error) {
      notify(error.message, 'bad');
    } finally {
      input.value = '';
      setBusy(false);
    }
  }
  return { busy, upload };
}

function UploadButton({ id, busy, upload, children }) {
  return (
    <label className={`upload-button ${busy ? 'is-busy' : ''}`}>
      <ImagePlus size={18} aria-hidden="true" />
      {busy ? 'Uploading…' : children}
      <input id={id} type="file" accept="image/png,image/jpeg,image/webp,image/avif,image/gif" onChange={upload} disabled={busy} />
    </label>
  );
}

function ImageField({ id, value, onChange }) {
  const { busy, upload } = useImageUpload(onChange);
  return (
    <div className="image-field">
      {value && <img src={assetUrl(value)} alt="" />}
      <div>
        <UploadButton id={id} busy={busy} upload={upload}>{value ? 'Replace image' : 'Upload image'}</UploadButton>
        {value && <button type="button" className="plain-button" onClick={() => onChange('')}>Remove</button>}
      </div>
    </div>
  );
}

function ImagesField({ id, value, onChange }) {
  const { busy, upload } = useImageUpload((url) => onChange([...value, url]));
  return (
    <div className="images-field">
      {value.map((url, i) => (
        <figure key={url}>
          <img src={assetUrl(url)} alt="" />
          <button type="button" className="icon-button" aria-label={`Remove screenshot ${i + 1}`} onClick={() => onChange(value.filter((_, n) => n !== i))}>
            <Trash2 size={16} aria-hidden="true" />
          </button>
        </figure>
      ))}
      {value.length < 12 && <UploadButton id={id} busy={busy} upload={upload}>Add image</UploadButton>}
    </div>
  );
}

// Keeps exactly what was typed, so commas and empty lines do not vanish mid-word.
function ListField({ as: Tag, separator, joiner, value, onChange, ...props }) {
  const [draft, setDraft] = useState(value.join(joiner));
  return (
    <Tag
      {...props}
      value={draft}
      onChange={(event) => {
        setDraft(event.target.value);
        onChange(event.target.value.split(separator).map((item) => item.trim()).filter(Boolean));
      }}
    />
  );
}

function RowsField({ field, value, onChange, errors, path }) {
  return (
    <div className="rows-field">
      {value.map((row, i) => (
        // Rows have no id of their own and are only added or removed, never sorted.
        <div key={i} className="rows-item">
          <Fields
            fields={field.fields}
            value={row}
            errors={errors}
            path={`${path}.${i}.`}
            onChange={(next) => onChange(value.map((old, n) => (n === i ? next : old)))}
          />
          <button type="button" className="plain-button" onClick={() => onChange(value.filter((_, n) => n !== i))}>Remove</button>
        </div>
      ))}
      <button type="button" className="quiet-button" onClick={() => onChange([...value, { ...field.empty }])}>
        <Plus size={18} aria-hidden="true" /> {field.addLabel}
      </button>
    </div>
  );
}

function Control({ field, id, value, onChange, error, errors, path, describedBy }) {
  const common = { id, 'aria-invalid': Boolean(error), 'aria-describedby': describedBy };
  const typed = (event) => onChange(event.target.value);
  switch (field.type) {
    case 'textarea':
      return <textarea {...common} rows={field.rows ?? 3} value={value} onChange={typed} />;
    case 'lines':
      return <ListField {...common} as="textarea" rows={5} separator={/\n/} joiner={'\n'} value={value} onChange={onChange} />;
    case 'tags':
      return <ListField {...common} as="textarea" rows={2} separator="," joiner=", " value={value} onChange={onChange} />;
    case 'image':
      return <ImageField id={id} value={value} onChange={onChange} />;
    case 'images':
      return <ImagesField id={id} value={value} onChange={onChange} />;
    case 'colour':
      return <input {...common} type="color" value={value || '#2a3570'} onChange={typed} />;
    case 'rows':
      return <RowsField field={field} value={value} onChange={onChange} errors={errors} path={path} />;
    default:
      return <input {...common} type="text" inputMode={field.inputMode} placeholder={field.placeholder} value={value} onChange={typed} />;
  }
}

function Field({ field, value, onChange, errors, path }) {
  const id = useId();
  const error = errors[path];
  const describedBy = [field.hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;

  if (field.type === 'toggle') {
    return (
      <label className="toggle-field">
        <input type="checkbox" role="switch" checked={value} onChange={(event) => onChange(event.target.checked)} />
        <span>{field.label}{field.hint && <small>{field.hint}</small>}</span>
      </label>
    );
  }
  if (field.type === 'group') {
    return (
      <fieldset className="field-group">
        <legend>{field.title}</legend>
        <Fields fields={field.fields} value={value} onChange={onChange} errors={errors} path={`${path}.`} />
      </fieldset>
    );
  }
  const Label = field.type === 'rows' ? 'p' : 'label';
  return (
    <div className="admin-field">
      <Label className="field-label" {...(Label === 'label' && { htmlFor: id })}>{field.label}{field.required && <span> (required)</span>}</Label>
      {field.hint && <p className="field-hint" id={`${id}-hint`}>{field.hint}</p>}
      <Control field={field} id={id} value={value} onChange={onChange} error={error} errors={errors} path={path} describedBy={describedBy} />
      {error && <p className="admin-error" id={`${id}-error`}>{error}</p>}
    </div>
  );
}

const blank = { toggle: false, lines: [], tags: [], images: [], rows: [], group: {} };

export function Fields({ fields, value, onChange, errors, path = '' }) {
  return fields.map((field) => (
    <Field
      key={field.name}
      field={field}
      value={value[field.name] ?? blank[field.type] ?? ''}
      errors={errors}
      path={`${path}${field.name}`}
      onChange={(next) => onChange({ ...value, [field.name]: next })}
    />
  ));
}
