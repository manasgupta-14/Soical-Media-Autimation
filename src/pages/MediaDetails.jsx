import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, ExternalLink, Image, RotateCcw, Send, Stamp, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Button from '../components/common/Button.jsx';
import ConfirmDialog from '../components/common/ConfirmDialog.jsx';
import ErrorState from '../components/common/ErrorState.jsx';
import Field from '../components/common/Field.jsx';
import { PageLoader } from '../components/common/Loader.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import PlatformIcon from '../components/common/PlatformIcon.jsx';
import StatusBadge from '../components/common/StatusBadge.jsx';
import { InstagramFields, YoutubeFields } from '../components/media/ContentFields.jsx';
import MediaPreview from '../components/media/MediaPreview.jsx';
import MediaThumb from '../components/media/MediaThumb.jsx';
import ThumbnailPicker from '../components/media/ThumbnailPicker.jsx';
import HistoryDetails from '../components/publishing/HistoryDetails.jsx';
import { useRetry } from '../components/publishing/useRetry.jsx';
import ApplyTemplateDialog from '../components/templates/ApplyTemplateDialog.jsx';
import { useSelection } from '../context/SelectionContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { useFormat } from '../hooks/useFormat.js';
import { usePolling } from '../hooks/usePolling.js';
import { deleteMedia, getMedia, updateMedia } from '../services/mediaService.js';
import { listHistory } from '../services/publishingService.js';
import { PLATFORM_NAMES, isActive } from '../utils/constants.js';
import { duration, fileSize } from '../utils/format.js';
import { mediaSchema } from '../utils/schemas.js';

const FORM_KEYS = ['mediaName', 'caption', 'hashtags', 'youtubeTitle', 'youtubeDescription', 'tags'];
const pick = (media) => Object.fromEntries(FORM_KEYS.map((key) => [key, media[key]]));

function EditForm({ media, onSaved }) {
  const toast = useToast();
  const { register, handleSubmit, watch, setValue, reset, formState: { errors: raw, isDirty, isSubmitting } } = useForm({ resolver: zodResolver(mediaSchema), defaultValues: pick(media) });
  const values = watch();
  const errors = Object.fromEntries(Object.entries(raw).map(([key, e]) => [key, e.message || e.root?.message || 'Check this field.']));
  const patch = (changes) => Object.entries(changes).forEach(([key, v]) => setValue(key, v, { shouldDirty: true, shouldValidate: Boolean(raw[key]) }));
  useEffect(() => { reset(pick(media)); }, [media.updatedAt]); // eslint-disable-line react-hooks/exhaustive-deps

  const save = async (form) => {
    try {
      onSaved(await updateMedia(media.id, form));
      toast.success('Changes saved');
    } catch (error) {
      toast.error(error.message);
    }
  };
  return (
    <form onSubmit={handleSubmit(save)} noValidate className="panel">
      <div className="space-y-7 p-5 sm:p-6">
        <Field label="Media name" error={errors.mediaName}><input className="input" {...register('mediaName')} /></Field>
        <section><h2 className="mb-3 flex items-center gap-2 font-semibold"><PlatformIcon platform="instagram" size={18} />Instagram</h2><InstagramFields value={values} onChange={patch} errors={errors} /></section>
        <section>
          <h2 className="mb-3 flex items-center gap-2 font-semibold"><PlatformIcon platform="youtube" size={18} />YouTube</h2>
          {media.mediaType === 'photo' ? <p className="text-sm text-muted">YouTube’s API does not accept photos, so there is nothing to fill in here.</p> : <YoutubeFields value={values} onChange={patch} errors={errors} titlePlaceholder={media.mediaName} />}
        </section>
      </div>
      <div className="sticky bottom-0 flex items-center justify-end gap-2 rounded-b-2xl border-t border-line bg-white px-5 py-3.5 sm:px-6">
        {isDirty && <><span className="mr-auto text-sm text-muted">Unsaved changes</span><Button variant="secondary" onClick={() => reset()}>Undo</Button></>}
        <Button type="submit" loading={isSubmitting} disabled={!isDirty}>Save changes</Button>
      </div>
    </form>
  );
}

export default function MediaDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const format = useFormat();
  const selection = useSelection();
  const [dialog, setDialog] = useState(null);
  const [open, setOpen] = useState(null);
  const { data: media, loading, error, reload, setData } = useAsync(() => getMedia(id), [id]);
  const history = useAsync(() => listHistory({ mediaId: id, limit: 50 }), [id]);
  const records = history.data?.data || [];
  const refresh = () => Promise.all([reload({ quiet: true }), history.reload({ quiet: true })]);
  usePolling(refresh, records.some((r) => isActive(r.publishingStatus)), 1500);
  const { retry, busyId, dialog: retryDialog } = useRetry(() => { setOpen(null); refresh(); });

  if (loading && !media) return <PageLoader />;
  if (error) return <div className="panel"><ErrorState error={error} onRetry={error.status === 404 ? undefined : reload} /><p className="pb-10 text-center"><Link to="/media" className="text-wine-600 hover:underline">Back to Media Library</Link></p></div>;

  const facts = [
    ['Type', media.mediaType === 'video' ? 'Video' : 'Photo'],
    ['Size', fileSize(media.fileSize)],
    ['Dimensions', media.width && `${media.width} × ${media.height}`],
    ['Length', duration(media.duration)],
    ['Original file', media.originalFileName],
    ['Template', media.templateName || 'None'],
    ['Uploaded', format.dateTime(media.createdAt)],
  ].filter(([, value]) => value);

  return (
    <>
      <Link to="/media" className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-wine-600"><ArrowLeft size={16} aria-hidden />Media Library</Link>
      <PageHeader title={media.mediaName}>
        <Button variant="dangerGhost" icon={Trash2} onClick={() => setDialog('delete')}>Delete</Button>
        <Button variant="secondary" icon={Stamp} onClick={() => setDialog('template')}>Apply template</Button>
        <Button icon={Send} to={`/publish?media=${media.id}`}>Publish</Button>
      </PageHeader>
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div className="space-y-5">
          <MediaPreview media={media} />
          <section className="panel p-5">
            <h2 className="mb-3 font-semibold">Publishing</h2>
            {history.error ? <p className="text-sm text-bad">{history.error.message}</p> : !records.length ? <p className="text-sm text-muted">Not published to any platform yet.</p> : (
              <ul className="divide-y divide-line">
                {records.map((r) => (
                  <li key={r.id} className="flex flex-wrap items-center gap-x-3 gap-y-1.5 py-2.5 first:pt-0 last:pb-0">
                    <PlatformIcon platform={r.platform} size={18} labelled />
                    <button type="button" onClick={() => setOpen(r)} className="text-left text-sm hover:underline">{format.dateTime(r.publishedAt || r.createdAt)}</button>
                    <span className="ml-auto flex items-center gap-1">
                      <StatusBadge status={r.publishingStatus} isDemo={r.isDemo} />
                      {r.publishedUrl && <a href={r.publishedUrl} target="_blank" rel="noopener noreferrer" aria-label={`Open ${PLATFORM_NAMES[r.platform]} post`} className="p-2 text-wine-600"><ExternalLink size={16} /></a>}
                      {r.retryable && <Button variant="ghost" size="sm" icon={RotateCcw} loading={busyId === r.id} onClick={() => retry(r)}>Retry</Button>}
                    </span>
                    {r.errorMessage && <p className="w-full text-sm text-bad">{r.errorMessage}</p>}
                  </li>
                ))}
              </ul>
            )}
          </section>
          {media.mediaType === 'video' && (
            <section className="panel p-5">
              <div className="flex items-center justify-between gap-3"><h2 className="font-semibold">Thumbnail</h2><Button variant="secondary" size="sm" icon={Image} onClick={() => setDialog('thumbnail')}>Change</Button></div>
              <MediaThumb src={media.thumbnailUrl} type="video" className="mt-3 aspect-video w-full rounded-xl" fit="contain" />
              <p className="mt-2 text-sm text-muted">{media.thumbnailId ? 'Your own thumbnail. It is sent to YouTube, and to Instagram only if you choose it as the Reel cover when publishing.' : 'A frame from the video, used in this app only. Choose your own to send one to YouTube.'}</p>
            </section>
          )}
          <section className="panel p-5">
            <h2 className="mb-2 font-semibold">File details</h2>
            <dl className="divide-y divide-line text-sm">{facts.map(([label, value]) => <div key={label} className="flex justify-between gap-6 py-2"><dt className="shrink-0 text-muted">{label}</dt><dd className="min-w-0 text-right break-words">{value}</dd></div>)}</dl>
          </section>
        </div>
        <EditForm key={media.id} media={media} onSaved={setData} />
      </div>

      {dialog === 'template' && <ApplyTemplateDialog mediaIds={[media.id]} title="Apply a template" onClose={() => setDialog(null)} onApplied={() => { setDialog(null); reload({ quiet: true }); }} />}
      {dialog === 'thumbnail' && <ThumbnailPicker current={media.thumbnailId} onClose={() => setDialog(null)} onPick={async (thumbnailId) => { setData(await updateMedia(media.id, { thumbnailId })); toast.success('Thumbnail changed'); setDialog(null); }} />}
      {dialog === 'delete' && (
        <ConfirmDialog title={`Delete “${media.mediaName}”?`} confirmLabel="Delete media" onClose={() => setDialog(null)} onConfirm={async () => { await deleteMedia(media.id); selection.remove([media.id]); toast.success('Media deleted'); navigate('/media', { replace: true }); }}>
          The original file is removed from this server and cannot be recovered. Posts already on Instagram or YouTube stay online, and the publishing history is kept.
        </ConfirmDialog>
      )}
      {open && <HistoryDetails record={open} onClose={() => setOpen(null)} onRetry={retry} retrying={busyId === open.id} />}
      {retryDialog}
    </>
  );
}
