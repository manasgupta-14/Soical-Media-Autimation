import { Images, ListPlus, Send, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useSelection } from '../../context/SelectionContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { listMedia } from '../../services/mediaService.js';
import { checkCompatibility, publishBulk, publishCarousel } from '../../services/publishingService.js';
import { PLATFORMS, PLATFORM_NAMES } from '../../utils/constants.js';
import { plural } from '../../utils/format.js';
import Button, { IconButton } from '../common/Button.jsx';
import ConfirmDialog from '../common/ConfirmDialog.jsx';
import EmptyState from '../common/EmptyState.jsx';
import ErrorState from '../common/ErrorState.jsx';
import { RowsSkeleton } from '../common/Loader.jsx';
import PlatformIcon from '../common/PlatformIcon.jsx';
import { InstagramFields } from '../media/ContentFields.jsx';
import MediaPicker from '../media/MediaPicker.jsx';
import MediaThumb from '../media/MediaThumb.jsx';
import { blocks } from './IssueList.jsx';
import { DemoFailureOptions, PlatformPicker, YoutubeOptions, defaultYoutubeOptions } from './PublishOptions.jsx';
import Step from './Step.jsx';

async function loadSelected(ids) {
  const items = [];
  for (let i = 0; i < ids.length; i += 100) {
    const { data } = await listMedia({ ids: ids.slice(i, i + 100).join(','), limit: 100 });
    items.push(...data);
  }
  return ids.map((id) => items.find((m) => m.id === id)).filter(Boolean);
}

export default function BulkPublish({ onStarted }) {
  const { user, isDemo } = useAuth();
  const { ids, set, remove, clear } = useSelection();
  const toast = useToast();
  const navigate = useNavigate();
  const [platforms, setPlatforms] = useState(PLATFORMS);
  const [youtube, setYoutube] = useState(() => defaultYoutubeOptions(user));
  const [carousel, setCarousel] = useState(false);
  const [text, setText] = useState({ caption: '', hashtags: [] });
  const [fail, setFail] = useState([]);
  const [picking, setPicking] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const key = ids.join();
  const { data: items, loading, error, reload } = useAsync(() => loadSelected(ids), [key]);
  const check = useAsync(async () => (ids.length ? checkCompatibility(ids, PLATFORMS) : []), [key]);

  // Media deleted since it was selected is dropped quietly.
  useEffect(() => { if (items && items.length < ids.length) set(items.map((m) => m.id)); }, [items]); // eslint-disable-line react-hooks/exhaustive-deps

  const issues = useMemo(() => new Map((check.data || []).map((c) => [`${c.mediaId}:${c.platform}`, c.issues])), [check.data]);
  const canCarousel = platforms.length === 1 && platforms[0] === 'instagram' && ids.length >= 2 && ids.length <= 10;
  const asCarousel = carousel && canCarousel;
  const tasks = asCarousel ? 1 : ids.length * platforms.length;
  const problems = asCarousel ? 0 : ids.reduce((sum, id) => sum + platforms.filter((p) => blocks(issues.get(`${id}:${p}`))).length, 0);

  const picker = picking && <MediaPicker multiple title="Choose media to publish" initial={ids} confirmLabel="Use selection" onClose={() => setPicking(false)} onPick={async (next) => { set(next); setPicking(false); }} />;
  if (!ids.length) {
    return <div className="panel"><EmptyState icon={Images} title="Choose the items to publish" action={<><Button onClick={() => setPicking(true)}>Choose media</Button><Button variant="secondary" to="/media">Open Media Library</Button></>}>Select several photos and videos, then publish them all with one click.</EmptyState>{picker}</div>;
  }
  if (error) return <div className="panel"><ErrorState error={error} onRetry={reload} /></div>;

  const start = async () => {
    const simulateFailureOn = isDemo ? fail.filter((p) => platforms.includes(p)) : [];
    if (asCarousel) {
      const { records } = await publishCarousel({ mediaIds: ids, content: text, simulateFailureOn });
      clear();
      toast.info('Publishing the carousel');
      navigate(`/history?open=${records[0].id}`);
    } else {
      const job = await publishBulk({ mediaIds: ids, platforms, youtube, simulateFailureOn });
      onStarted(job.jobId);
    }
  };

  return (
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <div className="space-y-5">
        <Step number={1} title={plural(ids.length, 'selected item')} action={<div className="flex gap-1"><Button variant="ghost" size="sm" onClick={clear}>Deselect all</Button><Button variant="secondary" size="sm" icon={ListPlus} onClick={() => setPicking(true)}>Change selection</Button></div>}>
          {loading && !items ? <RowsSkeleton count={Math.min(ids.length, 5)} /> : (
            <ul className="-mx-2 max-h-[60dvh] divide-y divide-line overflow-y-auto">
              {items.map((media) => (
                <li key={media.id} className="flex items-start gap-3 px-2 py-3">
                  <MediaThumb src={media.thumbnailUrl} type={media.mediaType} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{media.mediaName}</p>
                    <ul className="mt-0.5 space-y-0.5 text-sm">
                      {platforms.map((p) => {
                        const list = issues.get(`${media.id}:${p}`) || [];
                        const main = list.find((i) => i.level === 'duplicate') || list.find((i) => i.level === 'error') || (!asCarousel && list.find((i) => i.level === 'warning'));
                        const bad = main && main.level !== 'warning';
                        return <li key={p} className={`flex gap-2 ${bad ? 'text-bad' : 'text-muted'}`}><PlatformIcon platform={p} size={14} className="mt-[3px]" labelled />{check.loading ? 'Checking' : main ? main.message : 'Ready'}</li>;
                      })}
                    </ul>
                  </div>
                  <IconButton icon={X} label={`Remove ${media.mediaName}`} onClick={() => remove([media.id])} />
                </li>
              ))}
            </ul>
          )}
        </Step>
      </div>
      <div className="space-y-5">
        <Step number={2} title="Platforms">
          <PlatformPicker value={platforms} onChange={setPlatforms} />
          {canCarousel && (
            <fieldset className="mt-5 space-y-3"><legend className="mb-2 text-sm font-medium">Post them as</legend>
              {[[false, `${ids.length} separate posts`], [true, 'One carousel post']].map(([value, label]) => <label key={label} className="flex cursor-pointer items-center gap-3"><input type="radio" name="carousel" className="check" checked={carousel === value} onChange={() => setCarousel(value)} />{label}</label>)}
            </fieldset>
          )}
          {asCarousel && <div className="mt-5"><InstagramFields value={text} onChange={(changes) => setText((t) => ({ ...t, ...changes }))} /></div>}
          {platforms.includes('youtube') && <div className="mt-5"><p className="mb-3 text-sm font-medium">For every YouTube video</p><YoutubeOptions value={youtube} onChange={setYoutube} /></div>}
          {!asCarousel && <p className="mt-5 text-sm text-muted">Each item uses its own saved caption, title and tags.</p>}
        </Step>
        <Step number={3} title="Review and publish">
          <dl className="space-y-2">
            {[['Total selected media', ids.length], ['Selected platforms', platforms.length], ['Total publishing tasks', tasks]].map(([label, value], i) => <div key={label} className={`flex items-baseline justify-between ${i === 2 ? 'border-t border-line pt-2 font-semibold' : 'text-muted'}`}><dt>{label}</dt><dd className={`tabular-nums ${i === 2 ? 'text-2xl text-wine-700' : 'text-ink'}`}>{value}</dd></div>)}
          </dl>
          {problems > 0 && <p className="mt-3 text-sm text-bad">{plural(problems, 'task')} will fail or be skipped, for the reasons shown beside each item. The rest will still go out.</p>}
          <div className="mt-5 space-y-5">
            <DemoFailureOptions platforms={platforms} value={fail} onChange={setFail} />
            <Button size="lg" icon={Send} className="w-full" disabled={!platforms.length || check.loading || problems === tasks} onClick={() => setConfirming(true)}>{isDemo ? 'Publish Selected (demo)' : 'Publish Selected'}</Button>
          </div>
        </Step>
      </div>
      {picker}
      {confirming && (
        <ConfirmDialog danger={false} title={isDemo ? 'Run this as a demo?' : `Publish ${plural(tasks, 'post')} now?`} confirmLabel={isDemo ? 'Run demo' : 'Publish now'} onClose={() => setConfirming(false)} onConfirm={start}>
          {asCarousel ? `One carousel with ${ids.length} items goes to Instagram.` : `${plural(ids.length, 'item')} to ${platforms.map((p) => PLATFORM_NAMES[p]).join(' and ')}, ${plural(tasks, 'task')} in total.`}{' '}
          {isDemo ? 'Nothing will be posted.' : 'They go out immediately and people will be able to see them, depending on your privacy settings.'}
        </ConfirmDialog>
      )}
    </div>
  );
}
