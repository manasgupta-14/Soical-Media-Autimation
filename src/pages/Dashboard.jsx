import { ExternalLink, Send, Upload } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/common/Button.jsx';
import DateRangeFilter, { EMPTY_RANGE } from '../components/common/DateRangeFilter.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import ErrorState from '../components/common/ErrorState.jsx';
import { RowsSkeleton, Skeleton } from '../components/common/Loader.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import PlatformIcon from '../components/common/PlatformIcon.jsx';
import StatusBadge from '../components/common/StatusBadge.jsx';
import PlatformCard from '../components/dashboard/PlatformCard.jsx';
import StatGroup from '../components/dashboard/StatGroup.jsx';
import MediaThumb from '../components/media/MediaThumb.jsx';
import HistoryDetails from '../components/publishing/HistoryDetails.jsx';
import { useRetry } from '../components/publishing/useRetry.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { useFormat } from '../hooks/useFormat.js';
import { usePolling } from '../hooks/usePolling.js';
import { getRecentActivity, getStats } from '../services/dashboardService.js';
import { PLATFORM_NAMES } from '../utils/constants.js';
import { toRange } from '../utils/dates.js';
import { plural } from '../utils/format.js';

export default function Dashboard() {
  const { timezone, isDemo } = useAuth();
  const format = useFormat();
  const [range, setRange] = useState(EMPTY_RANGE);
  const [platform, setPlatform] = useState('');
  const [open, setOpen] = useState(null);
  const filters = useMemo(() => ({ ...toRange(range, timezone), platform }), [range, timezone, platform]);
  const stats = useAsync(() => getStats(filters), [filters]);
  const recent = useAsync(() => getRecentActivity(filters), [filters]);
  const refresh = () => Promise.all([stats.reload({ quiet: true }), recent.reload({ quiet: true })]);
  usePolling(refresh, stats.data?.inProgress > 0, 2000);
  const { retry, busyId, dialog } = useRetry(() => { setOpen(null); refresh(); });
  const data = stats.data;
  const waiting = stats.loading && !data;

  return (
    <>
      <PageHeader title="Dashboard">
        <DateRangeFilter value={range} onChange={setRange} />
        <select className="input w-auto" value={platform} onChange={(e) => setPlatform(e.target.value)} aria-label="Platform">
          <option value="">Both platforms</option><option value="instagram">Instagram</option><option value="youtube">YouTube</option>
        </select>
      </PageHeader>

      {stats.error ? <div className="panel"><ErrorState error={stats.error} onRetry={stats.reload} /></div> : (
        <div className={`space-y-4 transition-opacity ${stats.loading && data ? 'opacity-60' : ''}`}>
          <div className="grid gap-4 xl:grid-cols-2">
            <StatGroup
              title="Media library"
              loading={waiting}
              items={[
                { label: 'Total media', value: data?.totalMedia },
                { label: 'Total videos', value: data?.totalVideos },
                { label: 'Total photos', value: data?.totalPhotos },
              ]}
            />
            <StatGroup
              title="Publishing"
              loading={waiting}
              note={isDemo ? <span className="hatch rounded bg-warn-soft px-2 py-0.5 text-[13px] font-medium text-warn">Demo results, nothing posted</span> : data?.inProgress > 0 && <span className="text-sm text-iris-600">{data.inProgress} in progress</span>}
              items={[
                { label: isDemo ? 'Total published items (demo)' : 'Total published posts', value: data?.totalPublishedPosts, hint: 'Media published to at least one platform' },
                { label: 'Successful publishing', value: data?.successfulPublishing, tone: 'text-good', hint: 'Each platform counts separately' },
                { label: 'Failed publishing', value: data?.failedPublishing, tone: data?.failedPublishing ? 'text-bad' : 'text-ink', hint: 'Each platform counts separately' },
              ]}
            />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {data ? data.platforms.map((info) => <PlatformCard key={info.platform} info={info} isDemo={isDemo} />) : [0, 1].map((i) => <Skeleton key={i} className="h-36 rounded-2xl" />)}
          </div>
        </div>
      )}

      <section className="panel mt-4 overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
          <h2 className="font-semibold">Recent publishing</h2>
          <Link to="/history" className="text-sm font-medium text-wine-600 hover:underline">View all history</Link>
        </div>
        {recent.error ? <ErrorState error={recent.error} onRetry={recent.reload} /> : recent.loading && !recent.data ? <RowsSkeleton /> : !recent.data.length ? (
          data?.totalMedia === 0 && !filters.from ? (
            <EmptyState icon={Upload} title="Start with a photo or video" action={<Button to="/upload" icon={Upload}>Upload media</Button>}>Once it is in your library you can publish it to both platforms.</EmptyState>
          ) : (
            <EmptyState icon={Send} title="Nothing published here yet" action={<Button to="/publish" icon={Send}>Publish media</Button>}>Publications that match these filters will be listed here.</EmptyState>
          )
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-line text-muted"><tr className="[&>th]:px-3 [&>th]:py-2.5 [&>th]:font-medium"><th className="!pl-6">Media</th><th>Platform</th><th>Status</th><th>Published date</th><th>Published time</th><th className="!pr-6">Post</th></tr></thead>
              <tbody className="divide-y divide-line">
                {recent.data.map((record) => (
                  <tr key={record.id} className="hover:bg-canvas [&>td]:px-3 [&>td]:py-2.5">
                    <td className="!pl-6">
                      <button type="button" onClick={() => setOpen(record)} className="flex items-center gap-3 text-left font-medium hover:text-wine-600">
                        <MediaThumb src={record.thumbnailUrl} type={record.mediaType} carousel={record.carouselCount > 0} className="size-11 rounded-lg" /><span className="max-w-64 truncate">{record.mediaName}</span>
                      </button>
                    </td>
                    <td><span className="flex items-center gap-2"><PlatformIcon platform={record.platform} />{PLATFORM_NAMES[record.platform]}</span></td>
                    <td><StatusBadge status={record.publishingStatus} isDemo={record.isDemo} /></td>
                    <td className="whitespace-nowrap">{format.date(record.publishedAt) || <span className="text-muted">Not published</span>}</td>
                    <td className="whitespace-nowrap">{format.time(record.publishedAt)}</td>
                    <td className="!pr-6">{record.publishedUrl ? <a href={record.publishedUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-medium text-wine-600 hover:underline">View post<ExternalLink size={14} aria-hidden /></a> : <span className="text-muted">{record.isDemo && record.publishedAt ? 'No post (demo)' : 'None'}</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      {data?.inProgress > 0 && <p className="sr-only" role="status">{plural(data.inProgress, 'publication')} in progress</p>}
      {open && <HistoryDetails record={open} onClose={() => setOpen(null)} onRetry={retry} retrying={busyId === open.id} />}
      {dialog}
    </>
  );
}
