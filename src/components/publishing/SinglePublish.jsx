import { Images, RefreshCw, Send } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { usePolling } from '../../hooks/usePolling.js';
import { getMedia } from '../../services/mediaService.js';
import { checkCompatibility, getHistory, publishSingle } from '../../services/publishingService.js';
import { listTemplates } from '../../services/templateService.js';
import { PLATFORMS, PLATFORM_NAMES, isActive } from '../../utils/constants.js';
import { duration, fileSize } from '../../utils/format.js';
import Button from '../common/Button.jsx';
import EmptyState from '../common/EmptyState.jsx';
import ErrorState from '../common/ErrorState.jsx';
import Field, { Checkbox, TagInput } from '../common/Field.jsx';
import { PageLoader } from '../common/Loader.jsx';
import PlatformIcon from '../common/PlatformIcon.jsx';
import { InstagramFields, YoutubeFields } from '../media/ContentFields.jsx';
import MediaPicker from '../media/MediaPicker.jsx';
import MediaPreview from '../media/MediaPreview.jsx';
import HistoryDetails from './HistoryDetails.jsx';
import IssueList from './IssueList.jsx';
import { DemoFailureOptions, PlatformPicker, YoutubeOptions, defaultYoutubeOptions } from './PublishOptions.jsx';
import PublishingBoard from './PublishingBoard.jsx';
import Step from './Step.jsx';
import { useRetry } from './useRetry.jsx';

export default function SinglePublish({ mediaId, onChoose }) {
  const [picking, setPicking] = useState(false);
  const { data: media, loading, error, reload } = useAsync(async () => (mediaId ? getMedia(mediaId) : null), [mediaId]);
  const picker = picking && <MediaPicker title="Choose a photo or video" onClose={() => setPicking(false)} onPick={async ([id]) => { setPicking(false); onChoose(id); }} />;
  if (loading) return <PageLoader />;
  if (error) return <div className="panel"><ErrorState error={error} onRetry={error.status === 404 ? undefined : reload} /><p className="pb-10 text-center"><Button variant="secondary" onClick={() => onChoose(null)}>Choose other media</Button></p></div>;
  if (!media) {
    return (
      <div className="panel">
        <EmptyState icon={Images} title="Choose something to publish" action={<Button onClick={() => setPicking(true)}>Choose media</Button>}>Pick one photo or video from your library, check the text, and publish it to both platforms with one click.</EmptyState>
        {picker}
      </div>
    );
  }
  return <>{picker}<Composer media={media} onChange={() => setPicking(true)} onReset={() => onChoose(null)} /></>;
}

const content = (source) => ({
  caption: source.caption,
  hashtags: source.hashtags,
  youtubeTitle: source.youtubeTitle,
  youtubeDescription: source.youtubeDescription,
  tags: source.tags ?? source.youtubeTags,
});

function Composer({ media, onChange, onReset }) {
  const { user, isDemo } = useAuth();
  const toast = useToast();
  const isPhoto = media.mediaType === 'photo';
  const [text, setText] = useState(() => ({ ...content(media), youtubeTitle: media.youtubeTitle || (isPhoto ? '' : media.mediaName.replace(/[<>]/g, '').slice(0, 100)) }));
  const [platforms, setPlatforms] = useState(() => {
    const open = PLATFORMS.filter((p) => !(isPhoto && p === 'youtube') && media.publishing[p]?.status !== 'published');
    const saved = open.filter((p) => media.selectedPlatforms.includes(p));
    return saved.length ? saved : open;
  });
  const [youtube, setYoutube] = useState(() => defaultYoutubeOptions(user));
  const [useCover, setUseCover] = useState(false);
  const [tagged, setTagged] = useState([]);
  const [collabs, setCollabs] = useState([]);
  const usernames = (max, set) => (list) => {
    const names = [...new Set(list.map((n) => n.replace(/^@/, '').toLowerCase()))];
    const valid = names.filter((n) => /^[a-z0-9._]{1,30}$/.test(n));
    if (valid.length < names.length) toast.error('That is not a valid Instagram username.');
    if (valid.length > max) toast.error(`Add at most ${max}.`);
    set(valid.slice(0, max));
  };
  const [saveContent, setSaveContent] = useState(true);
  const [fail, setFail] = useState([]);
  const [templateId, setTemplateId] = useState('');
  const [records, setRecords] = useState(null);
  const [open, setOpen] = useState(null);
  const [sending, setSending] = useState(false);
  const templates = useAsync(() => listTemplates(), []);
  const check = useAsync(() => checkCompatibility([media.id], PLATFORMS), [media.id]);
  const issuesFor = (platform) => check.data?.find((c) => c.platform === platform)?.issues.filter((i) => !/^(CAPTION|TOO_MANY|TITLE)/.test(i.code));
  const usable = templates.data?.data.filter((t) => t.supportedMediaTypes.includes(media.mediaType)) || [];
  const patch = (changes) => setText((t) => ({ ...t, ...changes }));

  const blocked = Object.fromEntries(PLATFORMS.map((p) => [p, issuesFor(p)?.find((i) => i.level === 'error' || i.level === 'duplicate')?.message]).filter(([, m]) => m));
  const chosen = platforms.filter((p) => !blocked[p]);

  const running = records?.some((r) => isActive(r.publishingStatus));
  const refresh = async () => {
    try {
      setRecords(await Promise.all(records.map((r) => (isActive(r.publishingStatus) ? getHistory(r.id) : r))));
    } catch { /* the next check tries again */ }
  };
  usePolling(refresh, running, 800);
  const { retry, busyId, dialog } = useRetry((updated) => { setOpen(null); setRecords((list) => list.map((r) => (r.id === updated.id ? updated : r))); });

  // Says how it ended once everything is finished.
  const summary = records && !running ? records.map((r) => r.publishingStatus).join() : '';
  useEffect(() => {
    if (!summary) return;
    const failed = summary.split(',').filter((s) => s === 'failed').length;
    if (!failed) toast.success(isDemo ? 'Demo finished. Nothing was posted.' : 'Published');
    else toast.error(failed === summary.split(',').length ? 'Publishing failed' : 'One platform failed, the other is done');
  }, [summary, isDemo, toast]);

  const publish = async () => {
    setSending(true);
    try {
      const result = await publishSingle({
        mediaId: media.id,
        platforms: chosen,
        content: {
          instagram: { caption: text.caption, hashtags: text.hashtags, useThumbnailAsCover: useCover, collaborators: collabs, userTags: tagged.map((username) => ({ username, x: 0.5, y: 0.5 })) },
          youtube: { title: text.youtubeTitle, description: text.youtubeDescription, tags: text.tags, ...youtube },
        },
        saveContent,
        simulateFailureOn: isDemo ? fail.filter((p) => chosen.includes(p)) : [],
      });
      setRecords(result.records);
      result.skipped.forEach((s) => toast.info(s.reason));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      toast.error(error.message);
      check.reload({ quiet: true });
    } finally {
      setSending(false);
    }
  };

  if (records) {
    return (
      <section className="panel p-5 sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div aria-live="polite"><h2 className="text-lg font-semibold">{running ? 'Publishing' : 'Finished'}</h2><p className="text-sm text-muted">{running ? 'Each platform runs on its own. You can leave this page and it will carry on.' : isDemo ? 'These are demo results. Nothing was posted.' : 'You can open each post or retry a platform that failed.'}</p></div>
          {!running && <div className="flex gap-2"><Button variant="secondary" to="/history">View history</Button><Button onClick={onReset}>Publish something else</Button></div>}
        </div>
        <PublishingBoard records={records} platforms={records.map((r) => r.platform)} onOpen={setOpen} onRetry={retry} busyId={busyId} />
        {open && <HistoryDetails record={open} onClose={() => setOpen(null)} onRetry={retry} retrying={busyId === open.id} />}
        {dialog}
      </section>
    );
  }

  return (
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
      <div className="space-y-5 xl:sticky xl:top-20">
        <Step number={1} title="Media" action={<Button variant="secondary" size="sm" icon={RefreshCw} onClick={onChange}>Change</Button>}>
          <MediaPreview media={media} className="max-h-[42dvh]" />
          <p className="mt-3 font-medium break-words">{media.mediaName}</p>
          <p className="text-sm text-muted">{isPhoto ? 'Photo' : `Video, ${duration(media.duration)}`}, {media.width} × {media.height}, {fileSize(media.fileSize)}</p>
        </Step>
      </div>
      <div className="space-y-5">
        <Step number={2} title="Platforms"><PlatformPicker value={chosen} onChange={setPlatforms} disabled={blocked} /></Step>
        <Step number={3} title="Content">
          {usable.length > 0 && (
            <Field label="Start from a template" hint="Fills in the text below. The template itself is not changed." className="mb-6">
              <select className="input" value={templateId} onChange={(e) => { setTemplateId(e.target.value); const t = usable.find((u) => u.id === e.target.value); if (t) patch(content(t)); }}>
                <option value="">Write it myself</option>{usable.map((t) => <option key={t.id} value={t.id}>{t.templateName}</option>)}
              </select>
            </Field>
          )}
          {!chosen.length && <p className="text-muted">Choose a platform to write its text.</p>}
          <div className="space-y-7">
            {chosen.includes('instagram') && (
              <section>
                <h3 className="mb-3 flex items-center gap-2 font-semibold"><PlatformIcon platform="instagram" size={18} />Instagram {isPhoto ? 'photo' : 'Reel'}</h3>
                <InstagramFields value={text} onChange={patch} />
                <div className="mt-4 space-y-4">
                  <Field label="Tag people" hint="Press Enter after each username.">
                    <TagInput value={tagged} onChange={usernames(20, setTagged)} prefix="@" splitOnSpace placeholder="username" />
                  </Field>
                  <Field label="Collaborators" count={collabs.length} max={3} hint="They get an invite and must accept it before the post shows on their profile.">
                    <TagInput value={collabs} onChange={usernames(3, setCollabs)} prefix="@" splitOnSpace placeholder="username" />
                  </Field>
                </div>
                {!isPhoto && <div className="mt-4"><Checkbox label="Use the assigned thumbnail as the Reel cover" hint={media.thumbnailId ? 'Instagram crops covers to 9:16.' : 'Assign a thumbnail to this video first.'} checked={useCover} disabled={!media.thumbnailId} onChange={setUseCover} /></div>}
                <div className="mt-4"><IssueList issues={issuesFor('instagram')} /></div>
              </section>
            )}
            {chosen.includes('youtube') && (
              <section>
                <h3 className="mb-3 flex items-center gap-2 font-semibold"><PlatformIcon platform="youtube" size={18} />YouTube video</h3>
                <YoutubeFields value={text} onChange={patch} />
                <div className="mt-5"><YoutubeOptions value={youtube} onChange={setYoutube} /></div>
                <div className="mt-4"><IssueList issues={issuesFor('youtube')} /></div>
              </section>
            )}
          </div>
        </Step>
        <Step number={4} title="Review and publish">
          <div className="space-y-5">
            <DemoFailureOptions platforms={chosen} value={fail} onChange={setFail} />
            <Checkbox label="Save this text to the media item" checked={saveContent} onChange={setSaveContent} />
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
              <p className="text-muted">{chosen.length ? <>Goes to <strong className="font-semibold text-ink">{chosen.map((p) => PLATFORM_NAMES[p]).join(' and ')}</strong> now.</> : 'Choose at least one platform.'}</p>
              <Button size="lg" icon={Send} loading={sending} disabled={!chosen.length || check.loading || (chosen.includes('youtube') && !text.youtubeTitle.trim())} onClick={publish}>{isDemo ? 'Publish Now (demo)' : 'Publish Now'}</Button>
            </div>
            {chosen.includes('youtube') && !text.youtubeTitle.trim() && <p className="text-sm text-bad">Add a YouTube title to publish.</p>}
          </div>
        </Step>
      </div>
    </div>
  );
}
