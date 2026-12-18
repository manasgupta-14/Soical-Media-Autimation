import { X } from 'lucide-react';
import { cloneElement, useId, useState } from 'react';

/** Label, control, hint, counter and error, wired together for screen readers. */
export default function Field({ label, error, hint, count, max, children, className = '' }) {
  const id = useId();
  const noteId = `${id}-note`;
  const over = max && count > max;
  return (
    <div className={className}>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium">{label}</label>
        {max && <span className={`text-xs tabular-nums ${over ? 'font-medium text-bad' : 'text-muted'}`}>{count.toLocaleString()} / {max.toLocaleString()}</span>}
      </div>
      {cloneElement(children, { id, 'aria-invalid': error ? true : undefined, 'aria-describedby': error || hint ? noteId : undefined })}
      {(error || hint) && <p id={noteId} className={`mt-1.5 text-sm ${error ? 'text-bad' : 'text-muted'}`}>{error || hint}</p>}
    </div>
  );
}

/** Tags separated by Enter, comma or (for hashtags) space. Pasting a list works too. */
export function TagInput({ value = [], onChange, prefix = '', placeholder, splitOnSpace = false, ...rest }) {
  const [draft, setDraft] = useState('');
  const separator = splitOnSpace ? /[\s,#]+/ : /[,\n]+/;
  const commit = (text) => {
    const added = text.split(separator).map((t) => t.trim()).filter(Boolean);
    if (added.length) onChange([...new Set([...value, ...added])]);
    setDraft('');
  };
  const onKeyDown = (event) => {
    if (event.nativeEvent.isComposing) return;
    if ((event.key === 'Enter' || (splitOnSpace && event.key === ' ')) && draft.trim()) {
      event.preventDefault();
      commit(draft);
    } else if (event.key === 'Enter') event.preventDefault();
    else if (event.key === 'Backspace' && !draft && value.length) onChange(value.slice(0, -1));
  };
  return (
    <div className="input flex flex-wrap gap-1.5 px-2 py-1.5 focus-within:border-iris-500 focus-within:outline-2 focus-within:outline-iris-100">
      {value.map((tag) => (
        <span key={tag} className="inline-flex max-w-full items-center gap-1 rounded-md bg-iris-50 py-0.5 pr-1 pl-2 text-sm text-iris-600">
          <span className="truncate">{prefix}{tag}</span>
          <button type="button" onClick={() => onChange(value.filter((t) => t !== tag))} aria-label={`Remove ${tag}`} className="rounded p-0.5 hover:bg-iris-100"><X size={13} /></button>
        </span>
      ))}
      <input
        {...rest}
        value={draft}
        onChange={(e) => (e.target.value.includes(',') ? commit(e.target.value) : setDraft(e.target.value))}
        onPaste={(e) => {
          const text = e.clipboardData.getData('text');
          if (separator.test(text)) { e.preventDefault(); commit(draft + text); }
        }}
        onKeyDown={onKeyDown}
        onBlur={() => commit(draft)}
        placeholder={value.length ? '' : placeholder}
        className="min-w-28 flex-1 bg-transparent px-1 py-0.5 outline-none"
      />
    </div>
  );
}

export function Checkbox({ label, hint, checked, onChange, disabled }) {
  return (
    <label className={`flex items-start gap-3 ${disabled ? 'opacity-50' : 'cursor-pointer'}`}>
      <input type="checkbox" className="check mt-0.5" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      <span><span className="block text-sm font-medium">{label}</span>{hint && <span className="block text-sm text-muted">{hint}</span>}</span>
    </label>
  );
}
