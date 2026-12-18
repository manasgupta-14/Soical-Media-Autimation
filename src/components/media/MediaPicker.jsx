import { Check, Images } from 'lucide-react';
import { useState } from 'react';
import { useAsync } from '../../hooks/useAsync.js';
import { useDebounce } from '../../hooks/useDebounce.js';
import { listMedia } from '../../services/mediaService.js';
import { plural } from '../../utils/format.js';
import Button from '../common/Button.jsx';
import EmptyState from '../common/EmptyState.jsx';
import ErrorState from '../common/ErrorState.jsx';
import { Skeleton } from '../common/Loader.jsx';
import Modal from '../common/Modal.jsx';
import Pagination from '../common/Pagination.jsx';
import SearchBar from '../common/SearchBar.jsx';
import MediaThumb from './MediaThumb.jsx';

/** Chooses one or several media items. onPick may return a promise and receives ids and items. */
export default function MediaPicker({ title, description, multiple = false, mediaType, initial = [], confirmLabel = 'Choose', onPick, onClose }) {
  const [search, setSearch] = useState('');
  const [type, setType] = useState(mediaType || '');
  const [page, setPage] = useState(1);
  const [chosen, setChosen] = useState(initial);
  const [busy, setBusy] = useState(false);
  const term = useDebounce(search);
  const { data, loading, error, reload } = useAsync(() => listMedia({ search: term, mediaType: type, page, limit: 24 }), [term, type, page]);

  const pick = async (ids) => {
    setBusy(true);
    try {
      await onPick(ids);
    } finally {
      setBusy(false);
    }
  };
  const choose = (id) => {
    if (!multiple) return pick([id]);
    return setChosen((list) => (list.includes(id) ? list.filter((i) => i !== id) : [...list, id]));
  };

  return (
    <Modal
      title={title}
      description={description}
      width="lg"
      onClose={onClose}
      locked={busy}
      footer={multiple && (
        <>
          <span className="mr-auto text-sm text-muted">{plural(chosen.length, 'item')} chosen</span>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={() => pick(chosen)} disabled={!chosen.length} loading={busy}>{confirmLabel}</Button>
        </>
      )}
    >
      <div className="mb-4 flex flex-wrap gap-2">
        <SearchBar value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Find by name" className="min-w-48 flex-1" />
        {!mediaType && (
          <select className="input w-auto" value={type} onChange={(e) => { setType(e.target.value); setPage(1); }} aria-label="Media type">
            <option value="">Photos and videos</option><option value="photo">Photos</option><option value="video">Videos</option>
          </select>
        )}
      </div>
      {error ? <ErrorState error={error} onRetry={reload} /> : loading && !data ? (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">{Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="aspect-square" />)}</div>
      ) : !data.data.length ? (
        <EmptyState icon={Images} title={term ? 'Nothing matches that name' : 'No media here yet'} action={!term && <Button to="/upload">Upload media</Button>} />
      ) : (
        <>
          <div className={`grid grid-cols-2 gap-3 sm:grid-cols-4 ${loading ? 'opacity-60' : ''}`}>
            {data.data.map((media) => {
              const active = chosen.includes(media.id);
              return (
                <button key={media.id} type="button" disabled={busy} aria-pressed={multiple ? active : undefined} onClick={() => choose(media.id)} className={`relative overflow-hidden rounded-xl border text-left ${active ? 'border-wine-600 ring-1 ring-wine-600' : 'border-line hover:border-wine-300'}`}>
                  <MediaThumb src={media.thumbnailUrl} type={media.mediaType} badge className="aspect-[4/3] w-full" />
                  <span className="block truncate px-2.5 py-2 text-sm">{media.mediaName}</span>
                  {active && <span className="absolute top-2 right-2 grid size-6 place-items-center rounded-full bg-wine-600 text-white"><Check size={15} strokeWidth={3} aria-hidden /></span>}
                </button>
              );
            })}
          </div>
          <div className="mt-4"><Pagination meta={data.meta} onPage={setPage} /></div>
        </>
      )}
    </Modal>
  );
}
