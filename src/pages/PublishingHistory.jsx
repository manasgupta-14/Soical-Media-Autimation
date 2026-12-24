import { Eye, ExternalLink, History, RotateCcw, SearchX, Send, TriangleAlert, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Button, { IconButton } from '../components/common/Button.jsx';
import DateRangeFilter, { EMPTY_RANGE } from '../components/common/DateRangeFilter.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import ErrorState from '../components/common/ErrorState.jsx';
import { RowsSkeleton } from '../components/common/Loader.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import Pagination from '../components/common/Pagination.jsx';
import PlatformIcon from '../components/common/PlatformIcon.jsx';
import SearchBar from '../components/common/SearchBar.jsx';
import StatusBadge from '../components/common/StatusBadge.jsx';
import MediaThumb from '../components/media/MediaThumb.jsx';
import HistoryDetails from '../components/publishing/HistoryDetails.jsx';
import { useRetry } from '../components/publishing/useRetry.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { useDebounce } from '../hooks/useDebounce.js';
import { useFormat } from '../hooks/useFormat.js';
import { usePolling } from '../hooks/usePolling.js';
import { getHistory, listHistory } from '../services/publishingService.js';
import { PLATFORM_NAMES, isActive } from '../utils/constants.js';
import { toRange } from '../utils/dates.js';

const NONE = { platform: '', status: '', mediaType: '', kind: '' };
const typeName = (r) => (r.carouselCount ? 'Carousel' : r.mediaType === 'video' ? 'Video' : 'Photo');

export default function PublishingHistory() {
  const { timezone } = useAuth();
  const format = useFormat();
  const [params, setParams] = useSearchParams();
  const [filters, setFilters] = useState(NONE);
  const [range, setRange] = useState(EMPTY_RANGE);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(null);
  const term = useDebounce(search);
  const query = useMemo(() => ({ ...filters, ...toRange(range, timezone), search: term, page, limit: 25 }), [filters, range, timezone, term, page]);
  const { data, loading, error, reload } = useAsync(() => listHistory(query), [query]);
  const records = data?.data || [];
  const current = open && (records.find((r) => r.id === open.id) || open);
  usePolling(() => reload({ quiet: true }), records.some((r) => isActive(r.publishingStatus)), 1500);
  const { retry, busyId, dialog } = useRetry(() => { setOpen(null); reload({ quiet: true }); });

  const linked = params.get('open');
  useEffect(() => {
    if (!linked) return;
    getHistory(linked).then(setOpen).catch(() => {});
    setParams({}, { replace: true });
  }, [linked, setParams]);

  const filtered = Boolean(term) || range.preset !== 'all' || Object.values(filters).some(Boolean);
  const change = (next) => { setFilters((f) => ({ ...f, ...next })); setPage(1); };
  const select = (key, label, options) => <select className="input w-auto" value={filters[key]} onChange={(e) => change({ [key]: e.target.value })} aria-label={label}>{options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>;

  return (
    <>
      <PageHeader title="Publishing History" description={`Times are shown in ${timezone.replaceAll('_', ' ')}.`} />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <SearchBar value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search by media name" className="w-full sm:w-60" />
        {select('platform', 'Platform', [['', 'Both platforms'], ['instagram', 'Instagram'], ['youtube', 'YouTube']])}
        {select('status', 'Status', [['', 'Any status'], ['published', 'Published'], ['failed', 'Failed'], ['pending', 'Pending'], ['processing', 'Publishing']])}
        {select('mediaType', 'Media type', [['', 'Photos and videos'], ['photo', 'Photos'], ['video', 'Videos']])}
        {select('kind', 'Real or demo', [['', 'Real and demo'], ['real', 'Real only'], ['demo', 'Demo only']])}
        <DateRangeFilter value={range} onChange={(r) => { setRange(r); setPage(1); }} />
        {filtered && <Button variant="ghost" icon={X} onClick={() => { setFilters(NONE); setRange(EMPTY_RANGE); setSearch(''); setPage(1); }}>Clear filters</Button>}
      </div>
      <div className="panel overflow-hidden">
        {error ? <ErrorState error={error} onRetry={reload} /> : loading && !data ? <RowsSkeleton count={8} /> : !records.length ? (
          filtered ? <EmptyState icon={SearchX} title="Nothing matches these filters">Try a wider date range or clear the filters.</EmptyState> : <EmptyState icon={History} title="No publishing history yet" action={<Button to="/publish" icon={Send}>Publish media</Button>}>Every publication is recorded here, one line for each platform.</EmptyState>
        ) : (
          <div className={`overflow-x-auto transition-opacity ${loading ? 'opacity-60' : ''}`}>
            <table className="w-full min-w-[1080px] text-left text-sm">
              <thead className="border-b border-line text-muted"><tr className="[&>th]:px-3 [&>th]:py-3 [&>th]:font-medium"><th className="!pl-5">Media</th><th>Type</th><th>Platform</th><th>Template</th><th>Status</th><th>Published date</th><th>Time</th><th>Post ID</th><th className="!pr-5 text-right">Actions</th></tr></thead>
              <tbody className="divide-y divide-line">
                {records.map((r) => (
                  <tr key={r.id} className="hover:bg-canvas [&>td]:px-3 [&>td]:py-2.5">
                    <td className="!pl-5"><div className="flex items-center gap-3"><MediaThumb src={r.thumbnailUrl} type={r.mediaType} carousel={r.carouselCount > 0} className="size-11 rounded-lg" /><span className="max-w-52 truncate font-medium" title={r.mediaName}>{r.mediaName}</span></div></td>
                    <td>{typeName(r)}</td>
                    <td><span className="flex items-center gap-2"><PlatformIcon platform={r.platform} />{PLATFORM_NAMES[r.platform]}</span></td>
                    <td className="max-w-32 truncate">{r.templateName || <span className="text-muted">None</span>}</td>
                    <td><StatusBadge status={r.publishingStatus} isDemo={r.isDemo} />{r.deletedAt && <span className="ml-1 text-xs font-medium text-red-700">Deleted</span>}</td>
                    <td className="whitespace-nowrap">{format.date(r.publishedAt) || <span className="text-muted">Not published</span>}</td>
                    <td className="whitespace-nowrap">{format.time(r.publishedAt)}</td>
                    <td className="max-w-36 truncate" title={r.externalPostId || undefined}>{r.externalPostId || <span className="text-muted">None</span>}</td>
                    <td className="!pr-5">
                      <div className="flex justify-end gap-0.5">
                        {r.publishedUrl && <a href={r.publishedUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 font-medium text-wine-600 hover:bg-wine-50">Open post<ExternalLink size={15} aria-hidden /></a>}
                        {r.retryable && <Button variant="ghost" size="sm" icon={RotateCcw} loading={busyId === r.id} onClick={() => retry(r)} className="!h-9 !text-wine-600">Retry</Button>}
                        {r.publishingStatus === 'failed' ? <IconButton icon={TriangleAlert} label="View error" onClick={() => setOpen(r)} className="!text-bad" /> : <IconButton icon={Eye} label="View details" onClick={() => setOpen(r)} />}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <div className="mt-5"><Pagination meta={data?.meta} onPage={setPage} noun="records" /></div>
      {current && <HistoryDetails record={current} onClose={() => setOpen(null)} onRetry={retry} retrying={busyId === current.id} />}
      {dialog}
    </>
  );
}
