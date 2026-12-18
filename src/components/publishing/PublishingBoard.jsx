import { ExternalLink, RotateCcw } from 'lucide-react';
import { PLATFORM_NAMES } from '../../utils/constants.js';
import { IconButton } from '../common/Button.jsx';
import PlatformIcon from '../common/PlatformIcon.jsx';
import { describeStatus } from '../common/StatusBadge.jsx';
import MediaThumb from '../media/MediaThumb.jsx';

/** One row per media item, one lane per platform. Every cell is its own task. */
export default function PublishingBoard({ records, skipped = [], platforms, onOpen, onRetry, busyId }) {
  const rows = [];
  for (const record of records) {
    let row = rows.find((r) => r.mediaId === record.mediaId);
    if (!row) rows.push((row = { ...record, cells: {} }));
    row.cells[record.platform] = record;
  }
  for (const skip of skipped) {
    let row = rows.find((r) => r.mediaId === skip.mediaId);
    if (!row) rows.push((row = { mediaId: skip.mediaId, mediaName: skip.mediaName, thumbnailUrl: skip.thumbnailUrl, mediaType: skip.mediaType, cells: {} }));
    row.cells[skip.platform] = { skipped: skip.reason };
  }
  const columns = platforms.length === 2 ? 'sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,1fr)]' : 'sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]';
  return (
    <div>
      <div className={`mb-2 hidden gap-2 px-1 text-sm text-muted sm:grid ${columns}`} aria-hidden>
        <span />{platforms.map((p) => <span key={p} className="flex items-center gap-2 px-3 font-medium"><PlatformIcon platform={p} />{PLATFORM_NAMES[p]}</span>)}
      </div>
      <ul className="space-y-2 max-sm:space-y-5">
        {rows.map((row) => (
          <li key={row.mediaId} className={`grid gap-2 ${columns}`}>
            <div className="flex min-w-0 items-center gap-3 px-1">
              <MediaThumb src={row.thumbnailUrl} type={row.mediaType} carousel={row.carouselCount > 0} /><span className="truncate font-medium">{row.mediaName}</span>
            </div>
            {platforms.map((platform) => <Cell key={platform} platform={platform} record={row.cells[platform]} onOpen={onOpen} onRetry={onRetry} busy={busyId === row.cells[platform]?.id} />)}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Cell({ platform, record, onOpen, onRetry, busy }) {
  const base = 'flex min-h-14 items-center gap-2 rounded-xl px-3 py-2 text-sm';
  const name = <PlatformIcon platform={platform} labelled className="sm:hidden" />;
  if (!record) return <div className={`${base} bg-canvas text-muted`}>{name}Not selected</div>;
  if (record.skipped) return <div className={`${base} border border-dashed border-line text-muted`}>{name}<span>Skipped. {record.skipped}</span></div>;
  const { label, icon: Icon, tone, spin } = describeStatus(record.publishingStatus, record.isDemo);
  return (
    <div className={`${base} transition-colors duration-300 ${tone}`}>
      {name}
      <Icon size={16} strokeWidth={2.5} className={`shrink-0 ${spin ? 'animate-spin' : ''}`} aria-hidden />
      <button type="button" onClick={() => onOpen(record)} className="min-w-0 flex-1 rounded text-left hover:underline">
        <span className="font-semibold">{label}</span>
        {record.errorMessage && <span className="line-clamp-2 text-[13px] leading-snug text-ink/75">{record.errorMessage}</span>}
      </button>
      {record.publishedUrl && <a href={record.publishedUrl} target="_blank" rel="noopener noreferrer" aria-label={`Open ${PLATFORM_NAMES[platform]} post`} title="Open post" className="grid size-9 place-items-center rounded-lg hover:bg-white/60"><ExternalLink size={17} /></a>}
      {record.retryable && <IconButton icon={RotateCcw} label={`Retry ${PLATFORM_NAMES[platform]}`} disabled={busy} onClick={() => onRetry(record)} className="!text-bad hover:!bg-white/70" />}
    </div>
  );
}
