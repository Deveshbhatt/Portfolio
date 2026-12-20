import { ArrowDown, ArrowLeft, ArrowUp, Eye, EyeOff, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useAdmin } from '../AdminContext.jsx';
import { collections } from '../config.js';
import { ConfirmDialog } from './ConfirmDialog.jsx';
import { EditForm } from './EditForm.jsx';

const capital = (word) => word[0].toUpperCase() + word.slice(1);

export function CollectionScreen({ name }) {
  const { data, call, setContent, notify, dirty, setDirty } = useAdmin();
  const { label, singular, intro, detail, fields, empty } = collections[name];
  const items = data.content[name];
  const [editing, setEditing] = useState(null); // an item, 'new', or null
  const [deleting, setDeleting] = useState(null);
  const [moving, setMoving] = useState(false);

  const path = `/admin/collections/${name}`;

  function show(next) {
    setEditing(next);
    window.scrollTo(0, 0);
  }

  function leaveForm() {
    if (dirty && !window.confirm('Leave without saving? Your changes will be lost.')) return;
    setDirty(false);
    show(null);
  }

  async function save(value) {
    if (editing === 'new') {
      const created = await call(path, { method: 'POST', body: value });
      setContent(name, [...items, created]);
      notify(`${capital(singular)} added`);
    } else {
      const saved = await call(`${path}/${editing.id}`, { method: 'PUT', body: value });
      setContent(name, items.map((item) => (item.id === saved.id ? saved : item)));
      notify(`${capital(singular)} saved`);
    }
    show(null);
  }

  async function togglePublished(item) {
    try {
      const saved = await call(`${path}/${item.id}`, { method: 'PUT', body: { ...item, published: !item.published } });
      setContent(name, items.map((old) => (old.id === saved.id ? saved : old)));
      notify(saved.published ? `“${item.title}” is now on the website` : `“${item.title}” is now hidden`);
    } catch (error) {
      notify(error.message, 'bad');
    }
  }

  async function move(index, step) {
    const next = [...items];
    [next[index], next[index + step]] = [next[index + step], next[index]];
    setMoving(true);
    setContent(name, next);
    try {
      await call(`${path}/order`, { method: 'PUT', body: { ids: next.map((item) => item.id) } });
      notify('Order saved');
    } catch (error) {
      setContent(name, items);
      notify(error.message, 'bad');
    } finally {
      setMoving(false);
    }
  }

  async function remove() {
    const item = deleting;
    setDeleting(null);
    try {
      await call(`${path}/${item.id}`, { method: 'DELETE' });
      setContent(name, items.filter((old) => old.id !== item.id));
      notify(`“${item.title}” deleted`);
    } catch (error) {
      notify(error.message, 'bad');
    }
  }

  if (editing) {
    return (
      <>
        <button type="button" className="plain-button back-button" onClick={leaveForm}>
          <ArrowLeft size={18} aria-hidden="true" /> All {label.toLowerCase()}
        </button>
        <h1>{editing === 'new' ? `New ${singular}` : editing.title}</h1>
        <EditForm
          fields={fields}
          initial={editing === 'new' ? empty : editing}
          save={save}
          saveLabel={editing === 'new' ? `Add ${singular}` : 'Save changes'}
          onCancel={leaveForm}
        />
      </>
    );
  }

  return (
    <>
      <div className="admin-head">
        <h1>{label}</h1>
        <button type="button" className="button" onClick={() => show('new')}><Plus size={18} aria-hidden="true" /> Add {singular}</button>
      </div>
      {intro && <p className="admin-intro">{intro}</p>}
      {items.length === 0 ? (
        <p className="admin-empty">Nothing here yet. Add the first {singular} to show this section on the website.</p>
      ) : (
        <ul className="item-list">
          {items.map((item, i) => (
            <li key={item.id} className={item.published ? '' : 'is-hidden'}>
              <div className="item-order">
                <button type="button" className="icon-button" disabled={i === 0 || moving} onClick={() => move(i, -1)} aria-label={`Move ${item.title} up`}><ArrowUp size={16} aria-hidden="true" /></button>
                <button type="button" className="icon-button" disabled={i === items.length - 1 || moving} onClick={() => move(i, 1)} aria-label={`Move ${item.title} down`}><ArrowDown size={16} aria-hidden="true" /></button>
              </div>
              <div className="item-text">
                <h2>{item.title}</h2>
                <p>{detail(item)}</p>
                {!item.published && <p className="item-state">Hidden from the website</p>}
              </div>
              <div className="item-actions">
                <button type="button" className="quiet-button" onClick={() => show(item)}><Pencil size={16} aria-hidden="true" /> Edit<span className="sr-only"> {item.title}</span></button>
                <button type="button" className="icon-button" onClick={() => togglePublished(item)} aria-label={`${item.published ? 'Hide' : 'Show'} ${item.title}`} title={item.published ? 'Hide from the website' : 'Show on the website'}>
                  {item.published ? <Eye size={18} aria-hidden="true" /> : <EyeOff size={18} aria-hidden="true" />}
                </button>
                <button type="button" className="icon-button" onClick={() => setDeleting(item)} aria-label={`Delete ${item.title}`} title="Delete"><Trash2 size={18} aria-hidden="true" /></button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {deleting && (
        <ConfirmDialog title={`Delete “${deleting.title}”?`} action="Delete" onConfirm={remove} onClose={() => setDeleting(null)}>
          This cannot be undone. To take it off the website for now, hide it instead.
        </ConfirmDialog>
      )}
    </>
  );
}
