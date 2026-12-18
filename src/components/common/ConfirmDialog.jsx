import { useState } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import Button from './Button.jsx';
import Modal from './Modal.jsx';

/** Asks first, runs the action, and stays open if it fails. */
export default function ConfirmDialog({ title, children, confirmLabel, cancelLabel = 'Cancel', danger = true, onConfirm, onClose }) {
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const confirm = async () => {
    setBusy(true);
    try {
      await onConfirm();
      onClose();
    } catch (error) {
      toast.error(error.message);
      setBusy(false);
    }
  };
  return (
    <Modal
      title={title}
      width="sm"
      onClose={onClose}
      locked={busy}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={busy}>{cancelLabel}</Button>
          <Button variant={danger ? 'danger' : 'primary'} onClick={confirm} loading={busy}>{confirmLabel}</Button>
        </>
      }
    >
      <div className="text-muted">{children}</div>
    </Modal>
  );
}
