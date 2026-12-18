import { X } from 'lucide-react';
import { useEffect, useId, useRef } from 'react';
import { IconButton } from './Button.jsx';

const WIDTHS = { sm: 'max-w-md', md: 'max-w-xl', lg: 'max-w-3xl', xl: 'max-w-5xl' };

/** Uses the browser's own dialog, which traps focus, closes on Escape and restores focus. */
export default function Modal({ title, description, onClose, children, footer, width = 'md', locked = false }) {
  const ref = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog.open) dialog.showModal();
    document.documentElement.style.overflow = 'hidden';
    return () => {
      dialog.close();
      if (!document.querySelector('dialog[open]')) document.documentElement.style.overflow = '';
    };
  }, []);

  const close = () => !locked && onClose();
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => { event.preventDefault(); close(); }}
      onMouseDown={(event) => event.target === ref.current && close()}
      className={`m-auto max-h-[92dvh] w-[calc(100%-1.5rem)] ${WIDTHS[width]} animate-rise overflow-hidden rounded-2xl bg-white text-ink shadow-float backdrop:animate-fade backdrop:bg-wine-950/50`}
    >
      <div className="flex max-h-[92dvh] flex-col">
        <header className="flex items-start gap-4 border-b border-line py-4 pr-3 pl-5 sm:pl-6">
          <div className="min-w-0 flex-1 pt-1">
            <h2 id={titleId} className="text-lg leading-snug font-semibold break-words">{title}</h2>
            {description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
          </div>
          <IconButton icon={X} label="Close" onClick={close} disabled={locked} />
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
        {footer && <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-line bg-canvas/60 px-5 py-3.5 sm:px-6">{footer}</footer>}
      </div>
    </dialog>
  );
}
