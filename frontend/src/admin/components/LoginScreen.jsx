import { useState } from 'react';
import { useAdmin } from '../AdminContext.jsx';

const fields = [
  { name: 'currentPassword', label: 'Current password', type: 'password', autoComplete: 'current-password' },
  { name: 'newCode', label: 'New admin code', hint: 'Leave empty to keep the current one.', type: 'text', autoComplete: 'off' },
  { name: 'newPassword', label: 'New password', hint: 'At least 10 characters. Leave empty to keep the current one.', type: 'password', autoComplete: 'new-password' },
  { name: 'repeatPassword', label: 'New password again', type: 'password', autoComplete: 'new-password' },
];

export function LoginScreen() {
  const { call, notify, onToken } = useAdmin();
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const { repeatPassword, ...body } = Object.fromEntries(new FormData(form));
    if (body.newPassword !== repeatPassword) return setErrors({ repeatPassword: 'The two new passwords do not match' });
    setErrors({});
    setBusy(true);
    try {
      const { token } = await call('/admin/credentials', { method: 'PUT', body });
      form.reset();
      notify('Login changed. Other devices have been signed out.');
      onToken(token);
    } catch (error) {
      setErrors(error.fields ?? {});
      notify(error.message, 'bad');
    } finally {
      setBusy(false);
    }
    return undefined;
  }

  return (
    <>
      <h1>Change login</h1>
      <p className="admin-intro">Write the new details down before you save. They cannot be shown again.</p>
      <form className="edit-form" onSubmit={submit} noValidate>
        {fields.map(({ name, label, hint, ...props }) => (
          <div key={name} className="admin-field">
            <label className="field-label" htmlFor={name}>{label}</label>
            {hint && <p className="field-hint" id={`${name}-hint`}>{hint}</p>}
            <input id={name} name={name} aria-invalid={Boolean(errors[name])} aria-describedby={hint ? `${name}-hint` : undefined} {...props} />
            {errors[name] && <p className="admin-error">{errors[name]}</p>}
          </div>
        ))}
        <div className="form-actions"><button type="submit" className="button" disabled={busy}>{busy ? 'Saving…' : 'Change login'}</button></div>
      </form>
    </>
  );
}
