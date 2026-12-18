import { ChevronLeft, ChevronRight } from 'lucide-react';
import Button from './Button.jsx';

export default function Pagination({ meta, onPage, noun = 'items' }) {
  if (!meta || meta.total === 0) return null;
  const first = (meta.page - 1) * meta.limit + 1;
  const last = Math.min(meta.page * meta.limit, meta.total);
  return (
    <nav className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted" aria-label="Pages">
      <p className="tabular-nums">{first}–{last} of {meta.total.toLocaleString()} {noun}</p>
      {meta.pages > 1 && (
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" icon={ChevronLeft} disabled={meta.page <= 1} onClick={() => onPage(meta.page - 1)}>Previous</Button>
          <span className="px-1 tabular-nums">Page {meta.page} of {meta.pages}</span>
          <Button variant="secondary" size="sm" disabled={meta.page >= meta.pages} onClick={() => onPage(meta.page + 1)}>Next<ChevronRight size={17} aria-hidden /></Button>
        </div>
      )}
    </nav>
  );
}
