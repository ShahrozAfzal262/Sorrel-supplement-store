import { useEffect, useRef } from 'react';

// Drives a native <dialog>: focus trap, Escape and backdrop click included.
export function useDialog(open, onClose) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);
  return {
    ref,
    onClose,
    onClick: (ev) => ev.target === ref.current && ref.current.close(),
  };
}
