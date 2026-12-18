import { Check, Proportions, RefreshCw, SearchX, Trash2, Upload, Video, X } from 'lucide-react';
import { useRef, useState } from 'react';
import Button from '../components/common/Button.jsx';
import ConfirmDialog from '../components/common/ConfirmDialog.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import ErrorState from '../components/common/ErrorState.jsx';
import { CardGridSkeleton } from '../components/common/Loader.jsx';
import Modal from '../components/common/Modal.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import PlatformIcon from '../components/common/PlatformIcon.jsx';
import SearchBar from '../components/common/SearchBar.jsx';
import Dropzone from '../components/media/Dropzone.jsx';
import MediaPicker from '../components/media/MediaPicker.jsx';
import MediaThumb from '../components/media/MediaThumb.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { useDebounce } from '../hooks/useDebounce.js';
import { useFormat } from '../hooks/useFormat.js';
import { assignThumbnail, deleteThumbnail, listThumbnails, replaceThumbnail, uploadThumbnail } from '../services/mediaService.js';
import { ACCEPTED_IMAGES, PLATFORMS, PLATFORM_NAMES } from '../utils/constants.js';
import { fileSize, plural } from '../utils/format.js';

const Fit = ({ platform, fit, full }) => (
  <li className={`flex items-start gap-2 ${full ? 'text-sm' : 'text-[13px]'}`} title={fit.message}>
    <PlatformIcon platform={platform} size={15} className="mt-0.5 text-muted" />
    {full ? <span className="flex-1">{fit.message}</span> : <span className="sr-only">{PLATFORM_NAMES[platform]}: {fit.message}</span>}
    {fit.ok ? <Check size={16} strokeWidth={2.5} className="text-good" aria-hidden /> : <X size={16} strokeWidth={2.5} className="text-warn" aria-hidden />}
  </li>
);

export default function ThumbnailManager() {
  const { system } = useAuth();
  const toast = useToast();
  const format = useFormat();
  const [search, setSearch] = useState('');
  const [busy, setBusy] = useState(false);
  const [openId, setOpenId] = useState(null);
  const [dialog, setDialog] = useState(null);
  const replaceInput = useRef(null);
  const term = useDebounce(search);
  const { data, loading, error, reload } = useAsync(() => listThumbnails({ search: term }), [term]);
  const open = data?.find((t) => t.id === openId);

  const upload = async (files) => {
    setBusy(true);
    let done = 0;
    for (const file of files) {
      try {
        await uploadThumbnail(file);
        done += 1;
      } catch (problem) {
        toast.error(`${file.name}: ${problem.message}`);
      }
    }
    if (done) toast.success(`${plural(done, 'thumbnail')} uploaded`);
    setBusy(false);
    reload({ quiet: true });
  };
  const replace = async (file) => {
    setBusy(true);
    try {
      await replaceThumbnail(open.id, file);
      toast.success('Thumbnail replaced');
      await reload({ quiet: true });
    } catch (problem) {
      toast.error(problem.message);
    }
    setBusy(false);
  };

  return (
    <>
      <PageHeader title="Thumbnail Manager" description="YouTube thumbnails and Instagram Reel covers. The two use different shapes, so each is checked separately." />
      <Dropzone compact accept={ACCEPTED_IMAGES} multiple onFiles={upload} title={busy ? 'Uploading' : 'Drag thumbnail images here'} hint={`JPG, PNG or WebP up to ${fileSize(system.limits.thumbnailBytes)}. Use 1280 × 720 for YouTube and 1080 × 1920 for Reel covers.`} buttonLabel="Choose images" />
      {(data?.length > 0 || term) && <SearchBar value={search} onChange={setSearch} placeholder="Search thumbnails" className="mt-5 w-full sm:w-72" />}
      <div className="mt-4">
        {error ? <div className="panel"><ErrorState error={error} onRetry={reload} /></div> : loading && !data ? <CardGridSkeleton ratio="aspect-video" /> : !data.length ? (
          <div className="panel">{term ? <EmptyState icon={SearchX} title="No thumbnails match that name" /> : <EmptyState icon={Proportions} title="No thumbnails yet">Upload an image above, then assign it to one or more videos.</EmptyState>}</div>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 2xl:grid-cols-4">
            {data.map((t) => (
              <li key={t.id} className="panel overflow-hidden">
                <button type="button" onClick={() => setOpenId(t.id)} className="block w-full text-left -outline-offset-2 transition-colors hover:bg-canvas">
                  <MediaThumb src={t.fileUrl} className="aspect-video w-full" fit="contain" />
                  <span className="block p-3 sm:p-4">
                    <span className="block truncate font-semibold">{t.thumbnailName}</span>
                    <span className="block text-[13px] text-muted">{t.dimensions.width} × {t.dimensions.height}, {fileSize(t.fileSize)}</span>
                    <span className="mt-2 flex items-center justify-between gap-2"><span className="text-[13px] text-muted">{t.usageCount ? `On ${plural(t.usageCount, 'video')}` : 'Not assigned'}</span><ul className="flex gap-3">{PLATFORMS.map((p) => <Fit key={p} platform={p} fit={t.fit[p]} />)}</ul></span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {open && !dialog && (
        <Modal
          title={open.thumbnailName}
          width="lg"
          onClose={() => setOpenId(null)}
          locked={busy}
          footer={
            <>
              <Button variant="dangerGhost" icon={Trash2} className="mr-auto" disabled={busy} onClick={() => setDialog('delete')}>Delete</Button>
              <Button variant="secondary" icon={RefreshCw} loading={busy} onClick={() => replaceInput.current.click()}>Replace image</Button>
              <Button icon={Video} disabled={busy} onClick={() => setDialog('assign')}>Assign to video</Button>
            </>
          }
        >
          <input ref={replaceInput} type="file" accept={ACCEPTED_IMAGES} className="hidden" onChange={(e) => { const [file] = e.target.files; e.target.value = ''; if (file) replace(file); }} />
          <div className="grid place-items-center rounded-xl bg-wine-950"><img src={open.fileUrl} alt={open.thumbnailName} className="max-h-[50dvh] rounded-xl object-contain" /></div>
          <div className="mt-5 grid gap-6 sm:grid-cols-2">
            <ul className="space-y-3">{PLATFORMS.map((p) => <Fit key={p} platform={p} fit={open.fit[p]} full />)}</ul>
            <dl className="space-y-1.5 text-sm">
              {[['Dimensions', `${open.dimensions.width} × ${open.dimensions.height}`], ['Size', fileSize(open.fileSize)], ['Type', open.fileType.replace('image/', '').toUpperCase()], ['Uploaded', format.date(open.createdAt)], ['Assigned to', open.usageCount ? plural(open.usageCount, 'video') : 'No videos']].map(([k, v]) => <div key={k} className="flex justify-between gap-4"><dt className="text-muted">{k}</dt><dd>{v}</dd></div>)}
            </dl>
          </div>
        </Modal>
      )}
      {open && dialog === 'assign' && (
        <MediaPicker multiple mediaType="video" title="Assign to videos" description={`Uses “${open.thumbnailName}” as their thumbnail.`} confirmLabel="Assign" onClose={() => setDialog(null)} onPick={async (ids) => {
          try {
            const { assigned } = await assignThumbnail(open.id, ids);
            toast.success(`Assigned to ${plural(assigned.length, 'video')}`);
            setDialog(null);
            setOpenId(null);
            reload({ quiet: true });
          } catch (problem) { toast.error(problem.message); }
        }} />
      )}
      {open && dialog === 'delete' && (
        <ConfirmDialog title={`Delete “${open.thumbnailName}”?`} confirmLabel="Delete thumbnail" onClose={() => setDialog(null)} onConfirm={async () => { await deleteThumbnail(open.id); toast.success('Thumbnail deleted'); setOpenId(null); reload({ quiet: true }); }}>
          {open.usageCount ? `${plural(open.usageCount, 'video')} will go back to a frame from the video.` : 'No video uses it.'} This cannot be undone.
        </ConfirmDialog>
      )}
    </>
  );
}
