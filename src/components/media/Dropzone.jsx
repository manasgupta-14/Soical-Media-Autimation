import { Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import Button from '../common/Button.jsx';

export default function Dropzone({ accept, multiple, onFiles, title, hint, buttonLabel = 'Choose files', compact }) {
  const input = useRef(null);
  const depth = useRef(0);
  const [over, setOver] = useState(false);
  const leave = () => { depth.current = 0; setOver(false); };
  return (
    <div
      onDragEnter={(e) => { e.preventDefault(); depth.current += 1; setOver(true); }}
      onDragOver={(e) => e.preventDefault()}
      onDragLeave={() => { depth.current -= 1; if (depth.current <= 0) leave(); }}
      onDrop={(e) => { e.preventDefault(); leave(); const files = [...e.dataTransfer.files]; if (files.length) onFiles(multiple ? files : files.slice(0, 1)); }}
      className={`flex flex-col items-center rounded-2xl border-2 border-dashed px-6 text-center transition-colors ${compact ? 'py-7' : 'py-12 sm:py-16'} ${over ? 'border-wine-600 bg-wine-50' : 'border-[#d6ccd5] bg-white'}`}
    >
      <span className={`grid size-14 place-items-center rounded-2xl transition-transform ${over ? '-translate-y-1 bg-wine-600 text-white' : 'bg-wine-50 text-wine-600'}`}><Upload size={25} aria-hidden /></span>
      <p className="mt-4 text-lg font-semibold">{over ? 'Drop to add' : title}</p>
      <p className="mt-1 max-w-md text-sm text-muted">{hint}</p>
      <Button className="mt-5" variant={compact ? 'secondary' : 'primary'} onClick={() => input.current.click()}>{buttonLabel}</Button>
      <input ref={input} type="file" accept={accept} multiple={multiple} className="hidden" onChange={(e) => { const files = [...e.target.files]; e.target.value = ''; if (files.length) onFiles(files); }} />
    </div>
  );
}
