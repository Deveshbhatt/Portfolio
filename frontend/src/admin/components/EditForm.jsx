import { useEffect, useRef, useState } from 'react';
import { useAdmin } from '../AdminContext.jsx';
import { Fields } from './fields.jsx';

/** A form drawn from a field list. `save` sends the value and may throw an ApiError. */
export function EditForm({ fields, initial, save, saveLabel, onCancel }) {
  const { dirty, setDirty, notify } = useAdmin();
  const [value, setValue] = useState(initial);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const formRef = useRef(null);

  useEffect(() => () => setDirty(false), [setDirty]);

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setErrors({});
    try {
      await save(value);
      setDirty(false);
    } catch (error) {
      setErrors(error.fields ?? {});
      notify(error.message, 'bad');
      requestAnimationFrame(() => formRef.current?.querySelector('[aria-invalid="true"]')?.focus());
    } finally {
      setBusy(false);
    }
  }

  return (
    <form ref={formRef} className="edit-form" onSubmit={submit} noValidate>
      <Fields
        fields={fields}
        value={value}
        errors={errors}
        onChange={(next) => {
          setValue(next);
          setDirty(true);
        }}
      />
      <div className="form-actions">
        <button type="submit" className="button" disabled={busy}>{busy ? 'Saving…' : saveLabel}</button>
        {onCancel && <button type="button" className="quiet-button" onClick={onCancel}>Cancel</button>}
        {dirty && <p>You have unsaved changes</p>}
      </div>
    </form>
  );
}
