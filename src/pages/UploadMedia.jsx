import { CircleCheck, CircleX, RotateCcw, Send, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button, { IconButton } from '../components/common/Button.jsx';
import { Spinner } from '../components/common/Loader.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import Dropzone from '../components/media/Dropzone.jsx';
import MediaThumb from '../components/media/MediaThumb.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useSelection } from '../context/SelectionContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { uploadMedia } from '../services/mediaService.js';
import { ACCEPTED_MEDIA } from '../utils/constants.js';
import { fileSize, plural } from '../utils/format.js';

const PARALLEL = 2;
let nextKey = 0;

export default function UploadMedia() {
  const { system } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const selection = useSelection();
  const [queue, setQueue] = useState([]);
  const controllers = useRef(new Map());
  const announced = useRef(true);
  const limits = system.limits;

  const patch = (key, changes) => setQueue((list) => list.map((item) => (item.key === key ? { ...item, ...changes } : item)));

  const problemWith = (file) => {
    const extension = `.${file.name.split('.').pop().toLowerCase()}`;
    if (!ACCEPTED_MEDIA.split(',').includes(extension)) return 'This format is not supported. Use JPG, PNG, WebP, MP4 or MOV.';
    if (!file.size) return 'This file is empty.';
    const limit = ['.mp4', '.mov'].includes(extension) ? limits.videoBytes : limits.photoBytes;
    return file.size > limit ? `This file is too large. The limit is ${fileSize(limit)}.` : null;
  };
  const add = (files) => {
    announced.current = false;
    setQueue((list) => [
      ...files.map((file) => {
        nextKey += 1;
        const error = problemWith(file);
        return { key: nextKey, file, state: error ? 'failed' : 'waiting', error, final: Boolean(error), progress: 0 };
      }),
      ...list,
    ]);
  };

  // Keeps two uploads going. Each file is its own request, so one failure affects only itself.
  useEffect(() => {
    const free = PARALLEL - controllers.current.size;
    const start = queue.filter((i) => i.state === 'waiting' && !controllers.current.has(i.key)).slice(-Math.max(free, 0));
    if (free > 0) {
      for (const item of start) {
        const controller = new AbortController();
        controllers.current.set(item.key, controller);
        patch(item.key, { state: 'uploading' });
        uploadMedia(item.file, { signal: controller.signal, onProgress: (progress) => patch(item.key, { progress }) })
          .then((media) => ({ state: 'done', media }))
          .catch((error) => (controller.signal.aborted ? null : { state: 'failed', error: error.message, final: [413, 415].includes(error.status) }))
          .then((result) => {
            controllers.current.delete(item.key);
            if (result) patch(item.key, result);
            else setQueue((list) => list.filter((i) => i.key !== item.key));
          });
      }
    }
    const busy = queue.some((i) => i.state === 'waiting' || i.state === 'uploading');
    if (queue.length && !busy && !announced.current) {
      announced.current = true;
      const failed = queue.filter((i) => i.state === 'failed').length;
      const done = queue.filter((i) => i.state === 'done').length;
      if (done) toast.success(`${plural(done, 'file')} uploaded`);
      if (failed) toast.error(`${plural(failed, 'file')} could not be uploaded`);
    }
  }, [queue, toast]);

  const uploading = queue.some((i) => i.state === 'waiting' || i.state === 'uploading');
  useEffect(() => {
    if (!uploading) return undefined;
    const warn = (event) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [uploading]);
  useEffect(() => {
    const running = controllers.current;
    return () => running.forEach((c) => c.abort());
  }, []);

  const done = queue.filter((i) => i.state === 'done');
  const publish = () => {
    const ids = done.map((i) => i.media.id);
    selection.set(ids);
    navigate(ids.length === 1 ? `/publish?media=${ids[0]}` : '/publish?mode=bulk');
  };

  return (
    <>
      <PageHeader title="Upload Media" description="Originals are stored on this server exactly as you upload them." />
      <Dropzone
        accept={ACCEPTED_MEDIA}
        multiple
        onFiles={add}
        compact={queue.length > 0}
        title="Drag photos and videos here"
        hint={`JPG, PNG or WebP up to ${fileSize(limits.photoBytes)}. MP4 or MOV up to ${fileSize(limits.videoBytes)}.`}
        buttonLabel={queue.length ? 'Add more files' : 'Choose files'}
      />
      {queue.length > 0 && (
        <section className="panel mt-5 overflow-hidden" aria-label="Uploads">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3.5">
            <h2 className="font-semibold" aria-live="polite">{uploading ? `${done.length} of ${plural(queue.length, 'file')} uploaded` : `${plural(done.length, 'file')} uploaded`}</h2>
            {!uploading && done.length > 0 && <div className="flex gap-2"><Button variant="secondary" to="/media">Open library</Button><Button icon={Send} onClick={publish}>Publish {done.length === 1 ? 'it' : `all ${done.length}`}</Button></div>}
          </div>
          <ul className="divide-y divide-line">
            {queue.map((item) => (
              <li key={item.key} className="flex items-center gap-4 px-5 py-3">
                <MediaThumb src={item.media?.thumbnailUrl} type={item.file.type.startsWith('video') ? 'video' : 'photo'} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{item.media ? <Link to={`/media/${item.media.id}`} className="hover:text-wine-600">{item.file.name}</Link> : item.file.name}</p>
                  {item.state === 'uploading' ? (
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-wine-100" role="progressbar" aria-valuenow={item.progress} aria-label={`Uploading ${item.file.name}`}><div className="h-full rounded-full bg-wine-600 transition-[width] duration-200" style={{ width: `${item.progress}%` }} /></div>
                  ) : <p className={`text-sm ${item.state === 'failed' ? 'text-bad' : 'text-muted'}`}>{item.error && item.state === 'failed' ? item.error : item.state === 'waiting' ? 'Waiting' : fileSize(item.file.size)}</p>}
                </div>
                {item.state === 'done' && <CircleCheck className="text-good" size={21} aria-label="Uploaded" />}
                {item.state === 'uploading' && <span className="w-20 text-right text-sm text-muted tabular-nums">{item.progress < 100 ? `${item.progress}%` : <span className="inline-flex items-center gap-1.5"><Spinner size={14} />Checking</span>}</span>}
                {item.state === 'failed' && (item.final ? <CircleX className="text-bad" size={21} aria-label="Not uploaded" /> : <Button variant="secondary" size="sm" icon={RotateCcw} onClick={() => { announced.current = false; patch(item.key, { state: 'waiting', progress: 0 }); }}>Retry</Button>)}
                {item.state !== 'done' && <IconButton icon={X} label={`Remove ${item.file.name}`} onClick={() => { const c = controllers.current.get(item.key); if (c) c.abort(); else setQueue((l) => l.filter((i) => i.key !== item.key)); }} />}
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
