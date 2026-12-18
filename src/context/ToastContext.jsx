import { CircleCheck, CircleX, Info, X } from 'lucide-react';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

const ToastContext = createContext(null);
export const useToast = () => useContext(ToastContext);

const STYLES = {
  success: { icon: CircleCheck, tone: 'text-good' },
  error: { icon: CircleX, tone: 'text-bad' },
  info: { icon: Info, tone: 'text-iris-600' },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(0);
  const dismiss = useCallback((id) => setToasts((list) => list.filter((t) => t.id !== id)), []);

  const toast = useMemo(() => {
    const show = (type) => (message) => {
      nextId.current += 1;
      const id = nextId.current;
      setToasts((list) => [...list.slice(-3), { id, type, message }]);
      setTimeout(() => dismiss(id), type === 'error' ? 8000 : 4500);
    };
    return { success: show('success'), error: show('error'), info: show('info') };
  }, [dismiss]);

  // Shown as a popover so messages also appear above an open dialog.
  const layer = useRef(null);
  useEffect(() => {
    if (!layer.current?.showPopover) return;
    if (layer.current.matches(':popover-open')) layer.current.hidePopover();
    if (toasts.length) layer.current.showPopover();
  }, [toasts]);

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div ref={layer} popover="manual" className="pointer-events-none fixed inset-x-4 top-auto bottom-20 z-[70] m-0 w-auto sm:bottom-24 flex-col items-end gap-2 overflow-visible bg-transparent p-1 [&:popover-open]:flex" aria-live="polite">
        {toasts.map(({ id, type, message }) => {
          const { icon: Icon, tone } = STYLES[type];
          return (
            <div key={id} role={type === 'error' ? 'alert' : 'status'} className="pointer-events-auto flex w-full max-w-sm animate-rise items-start gap-3 rounded-xl border border-line bg-white p-3.5 shadow-float">
              <Icon size={20} className={`mt-px shrink-0 ${tone}`} aria-hidden />
              <p className="min-w-0 flex-1 text-sm break-words">{message}</p>
              <button type="button" onClick={() => dismiss(id)} className="text-muted hover:text-ink" aria-label="Dismiss"><X size={17} /></button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}
