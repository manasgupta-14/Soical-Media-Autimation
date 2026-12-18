import { Images, LayoutGrid, List, SearchX, Send, Stamp, Upload, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Button, { IconButton } from '../components/common/Button.jsx';
import ConfirmDialog from '../components/common/ConfirmDialog.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import ErrorState from '../components/common/ErrorState.jsx';
import { CardGridSkeleton, RowsSkeleton } from '../components/common/Loader.jsx';
import Modal from '../components/common/Modal.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import Pagination from '../components/common/Pagination.jsx';
import SearchBar from '../components/common/SearchBar.jsx';
import { MediaCard, MediaTable } from '../components/media/MediaCard.jsx';
import MediaPreview from '../components/media/MediaPreview.jsx';
import ApplyTemplateDialog from '../components/templates/ApplyTemplateDialog.jsx';
import { useSelection } from '../context/SelectionContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { useDebounce } from '../hooks/useDebounce.js';
import { usePolling } from '../hooks/usePolling.js';
import { deleteMedia, listMedia } from '../services/mediaService.js';
import { listTemplates } from '../services/templateService.js';
import { isActive } from '../utils/constants.js';
import { plural } from '../utils/format.js';

const FILTERS = ['mediaType', 'templateId', 'status', 'platform'];

export default function MediaLibrary() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const selection = useSelection();
  const [view, setView] = useState(() => localStorage.getItem('sf-view') || 'grid');
  const [search, setSearch] = useState(params.get('search') || '');
  const [preview, setPreview] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [applying, setApplying] = useState(false);
  const term = useDebounce(search);

  // Filters live in the address, so a filtered view can be reloaded and shared.
  const update = (changes) =>
    setParams((current) => {
      const next = new URLSearchParams(current);
      if (!('page' in changes)) next.delete('page');
      for (const [key, value] of Object.entries(changes)) value ? next.set(key, value) : next.delete(key);
      return next;
    }, { replace: true });
  const addressSearch = params.get('search') || '';
  useEffect(() => { if (term !== addressSearch) update({ search: term }); }, [term]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { setSearch(addressSearch); }, [addressSearch]);

  const query = params.toString();
  const filters = useMemo(() => ({ limit: 24, sort: 'newest', ...Object.fromEntries(new URLSearchParams(query)) }), [query]);
  const { data, loading, error, reload } = useAsync(() => listMedia(filters), [filters]);
  const templates = useAsync(() => listTemplates(), []);
  const items = data?.data || [];
  usePolling(() => reload({ quiet: true }), items.some((m) => Object.values(m.publishing).some((p) => isActive(p?.status))), 2000);

  const filtered = Boolean(addressSearch) || FILTERS.some((key) => params.get(key));
  const pageIds = items.map((m) => m.id);
  const allSelected = pageIds.length > 0 && pageIds.every(selection.has);
  const toggleAll = () => (allSelected ? selection.remove(pageIds) : selection.add(pageIds));
  const changeView = (next) => { setView(next); localStorage.setItem('sf-view', next); };
  const filter = (key, label, options) => (
    <select className="input w-auto max-w-48" value={params.get(key) || ''} onChange={(e) => update({ [key]: e.target.value })} aria-label={label}>
      {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
    </select>
  );

  return (
    <div className={selection.ids.length ? 'pb-24' : ''}>
      <PageHeader title="Media Library"><Button to="/upload" icon={Upload}>Upload media</Button></PageHeader>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <SearchBar value={search} onChange={setSearch} placeholder="Search by media name" className="w-full sm:w-64" />
        {filter('mediaType', 'Media type', [['', 'Photos and videos'], ['photo', 'Photos'], ['video', 'Videos']])}
        {filter('platform', 'Platform', [['', 'Any platform'], ['instagram', 'Instagram'], ['youtube', 'YouTube']])}
        {filter('status', 'Publishing status', [['', 'Any status'], ['not_published', 'Not published'], ['published', 'Published'], ['failed', 'Failed'], ['processing', 'Publishing'], ['pending', 'Pending']])}
        {filter('templateId', 'Template', [['', 'Any template'], ['none', 'No template'], ...(templates.data?.data || []).map((t) => [t.id, t.templateName])])}
        {filtered && <Button variant="ghost" icon={X} onClick={() => { setSearch(''); setParams({}, { replace: true }); }}>Clear filters</Button>}
        <div className="flex items-center gap-2 sm:ml-auto">
          <select className="input w-auto" value={filters.sort} onChange={(e) => update({ sort: e.target.value })} aria-label="Sort by">
            <option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="name">Name</option>
          </select>
          <div className="flex rounded-lg border border-line bg-white p-0.5" role="group" aria-label="View">
            <IconButton icon={LayoutGrid} label="Grid view" active={view === 'grid'} aria-pressed={view === 'grid'} onClick={() => changeView('grid')} />
            <IconButton icon={List} label="List view" active={view === 'list'} aria-pressed={view === 'list'} onClick={() => changeView('list')} />
          </div>
        </div>
      </div>

      {error ? <div className="panel"><ErrorState error={error} onRetry={reload} /></div> : loading && !data ? (view === 'grid' ? <CardGridSkeleton /> : <div className="panel"><RowsSkeleton count={8} /></div>) : !items.length ? (
        <div className="panel">
          {filtered
            ? <EmptyState icon={SearchX} title="Nothing matches these filters">Try another name or clear the filters.</EmptyState>
            : <EmptyState icon={Images} title="Your library is empty" action={<Button to="/upload" icon={Upload}>Upload media</Button>}>Photos and videos you upload are stored on this server and listed here.</EmptyState>}
        </div>
      ) : (
        <div className={`transition-opacity ${loading ? 'opacity-60' : ''}`}>
          {view === 'grid' ? (
            <>
              <label className="mb-3 inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium"><input type="checkbox" className="check" checked={allSelected} onChange={toggleAll} />Select all on this page</label>
              <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 2xl:grid-cols-4">
                {items.map((media) => <MediaCard key={media.id} media={media} selected={selection.has(media.id)} onToggle={selection.toggle} onPreview={setPreview} onDelete={setDeleting} />)}
              </div>
            </>
          ) : <MediaTable items={items} selection={selection} onPreview={setPreview} onDelete={setDeleting} allSelected={allSelected} onToggleAll={toggleAll} />}
          <div className="mt-5"><Pagination meta={data.meta} onPage={(page) => { update({ page: String(page) }); window.scrollTo(0, 0); }} /></div>
        </div>
      )}

      {selection.ids.length > 0 && (
        <div className="fixed inset-x-3 bottom-3 z-30 lg:left-64">
          <div className="mx-auto flex w-full max-w-2xl animate-rise flex-wrap items-center gap-2 rounded-2xl bg-wine-900 p-2.5 pl-5 text-white shadow-float" role="region" aria-label="Selection">
            <p className="mr-auto font-medium tabular-nums">{selection.ids.length} selected</p>
            <button type="button" onClick={selection.clear} className="h-10 rounded-lg px-3 font-medium text-wine-100 hover:bg-white/10">Clear</button>
            <button type="button" onClick={() => setApplying(true)} className="flex h-10 items-center gap-2 rounded-lg px-3 font-medium text-wine-100 hover:bg-white/10"><Stamp size={17} aria-hidden /><span className="max-sm:sr-only">Apply template</span></button>
            <button type="button" onClick={() => navigate(selection.ids.length === 1 ? `/publish?media=${selection.ids[0]}` : '/publish?mode=bulk')} className="flex h-10 items-center gap-2 rounded-lg bg-white px-4 font-semibold text-wine-800 hover:bg-wine-100"><Send size={17} aria-hidden />Publish selected</button>
          </div>
        </div>
      )}

      {preview && (
        <Modal title={preview.mediaName} width="lg" onClose={() => setPreview(null)} footer={<><Button variant="secondary" to={`/media/${preview.id}`}>View details</Button><Button icon={Send} to={`/publish?media=${preview.id}`}>Publish</Button></>}>
          <MediaPreview media={preview} />
        </Modal>
      )}
      {deleting && (
        <ConfirmDialog title={`Delete “${deleting.mediaName}”?`} confirmLabel="Delete media" onClose={() => setDeleting(null)} onConfirm={async () => { await deleteMedia(deleting.id); selection.remove([deleting.id]); toast.success('Media deleted'); reload({ quiet: true }); }}>
          The original file is removed from this server and cannot be recovered. Posts already on Instagram or YouTube stay online, and the publishing history is kept.
        </ConfirmDialog>
      )}
      {applying && <ApplyTemplateDialog mediaIds={selection.ids} title={`Apply a template to ${plural(selection.ids.length, 'item')}`} onClose={() => setApplying(false)} onApplied={() => { setApplying(false); reload({ quiet: true }); }} />}
    </div>
  );
}
