import { useEffect, useRef } from 'react';

export function ConfirmDialog({ title, children, action, onConfirm, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog ref={ref} className="confirm" aria-labelledby="confirm-title" onCancel={(event) => { event.preventDefault(); onClose(); }}>
      <h2 id="confirm-title">{title}</h2>
      <p>{children}</p>
      <div>
        <button type="button" className="quiet-button" onClick={onClose} autoFocus>Cancel</button>
        <button type="button" className="button" onClick={onConfirm}>{action}</button>
      </div>
    </dialog>
  );
}
