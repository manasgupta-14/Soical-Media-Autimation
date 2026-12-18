import { Proportions } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { listThumbnails } from '../../services/mediaService.js';
import Button from '../common/Button.jsx';
import EmptyState from '../common/EmptyState.jsx';
import ErrorState from '../common/ErrorState.jsx';
import { Skeleton } from '../common/Loader.jsx';
import Modal from '../common/Modal.jsx';
import MediaThumb from './MediaThumb.jsx';

/** onPick receives a thumbnail id, or null to go back to the video's own frame. */
export default function ThumbnailPicker({ current, onPick, onClose }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const { data, loading, error, reload } = useAsync(() => listThumbnails(), []);
  const pick = async (id) => {
    setBusy(true);
    try {
      await onPick(id);
    } catch (problem) {
      toast.error(problem.message);
      setBusy(false);
    }
  };
  return (
    <Modal title="Choose a thumbnail" width="lg" onClose={onClose} locked={busy} footer={current && <Button variant="secondary" onClick={() => pick(null)} disabled={busy}>Use a frame from the video</Button>}>
      {error ? <ErrorState error={error} onRetry={reload} /> : loading ? <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="aspect-video" />)}</div> : !data.length ? (
        <EmptyState icon={Proportions} title="No thumbnails yet" action={<Button to="/thumbnails">Open Thumbnail Manager</Button>}>Upload one there, then assign it to this video.</EmptyState>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {data.map((t) => (
            <button key={t.id} type="button" disabled={busy} onClick={() => pick(t.id)} className={`overflow-hidden rounded-xl border text-left ${t.id === current ? 'border-wine-600 ring-1 ring-wine-600' : 'border-line hover:border-wine-300'}`}>
              <MediaThumb src={t.fileUrl} className="aspect-video w-full" fit="contain" />
              <span className="block px-3 py-2"><span className="block truncate text-sm font-medium">{t.thumbnailName}</span><span className="text-[13px] text-muted">{t.dimensions.width} × {t.dimensions.height}</span></span>
            </button>
          ))}
        </div>
      )}
    </Modal>
  );
}
