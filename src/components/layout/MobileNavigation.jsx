import { useEffect, useRef } from 'react';
import Sidebar from './Sidebar.jsx';

export default function MobileNavigation({ onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog.open) dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label="Menu"
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onMouseDown={(e) => e.target === ref.current && onClose()}
      className="m-0 h-dvh max-h-none w-72 max-w-[85vw] animate-slide overflow-hidden backdrop:animate-fade backdrop:bg-wine-950/60 lg:hidden"
    >
      <Sidebar onNavigate={onClose} />
    </dialog>
  );
}
