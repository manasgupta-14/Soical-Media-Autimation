import { Copy, Eye, FileText, Pencil, Plus, SearchX, Trash2 } from 'lucide-react';
import { useState } from 'react';
import Button, { IconButton } from '../components/common/Button.jsx';
import ConfirmDialog from '../components/common/ConfirmDialog.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import ErrorState from '../components/common/ErrorState.jsx';
import { Skeleton } from '../components/common/Loader.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import Pagination from '../components/common/Pagination.jsx';
import SearchBar from '../components/common/SearchBar.jsx';
import MediaPicker from '../components/media/MediaPicker.jsx';
import { reportApplied } from '../components/templates/ApplyTemplateDialog.jsx';
import TemplateForm from '../components/templates/TemplateForm.jsx';
import TemplatePreview from '../components/templates/TemplatePreview.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { useDebounce } from '../hooks/useDebounce.js';
import { applyTemplate, deleteTemplate, listTemplates } from '../services/templateService.js';
import { copyText, plural, withHashtags } from '../utils/format.js';

const typeText = (types) => (types.length === 2 ? 'Photos and videos' : types[0] === 'photo' ? 'Photos only' : 'Videos only');

export default function Templates() {
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState(null); // { type, template }
  const term = useDebounce(search);
  const { data, loading, error, reload } = useAsync(() => listTemplates({ search: term, category, page, limit: 30 }), [term, category, page]);
  const items = data?.data || [];
  const close = () => setDialog(null);
  const show = (type, template) => setDialog({ type, template });
  const { type, template } = dialog || {};

  const apply = async (ids) => {
    try {
      reportApplied(toast, await applyTemplate(template.id, ids));
      close();
      reload({ quiet: true });
    } catch (problem) {
      toast.error(problem.message);
    }
  };

  return (
    <>
      <PageHeader title="Templates" description="Write captions, titles and tags once, then use them on any photo or video."><Button icon={Plus} onClick={() => show('form')}>New template</Button></PageHeader>
      {(items.length > 0 || term || category) && (
        <div className="mb-4 flex flex-wrap gap-2">
          <SearchBar value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search templates" className="w-full sm:w-72" />
          <select className="input w-auto" value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }} aria-label="Category"><option value="">All categories</option>{data?.meta.categories.map((c) => <option key={c}>{c}</option>)}</select>
        </div>
      )}
      {error ? <div className="panel"><ErrorState error={error} onRetry={reload} /></div> : loading && !data ? <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-56 rounded-2xl" />)}</div> : !items.length ? (
        <div className="panel">{term || category ? <EmptyState icon={SearchX} title="No templates match">Try another word or category.</EmptyState> : <EmptyState icon={FileText} title="No templates yet" action={<Button icon={Plus} onClick={() => show('form')}>New template</Button>}>A template holds a caption, hashtags, and a YouTube title, description and tags.</EmptyState>}</div>
      ) : (
        <>
          <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {items.map((t) => (
              <li key={t.id} className="panel flex flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0"><h2 className="truncate font-semibold" title={t.templateName}>{t.templateName}</h2><p className="truncate text-sm text-muted">{t.templateCategory}</p></div>
                  <span className="shrink-0 rounded-full bg-iris-50 px-2.5 py-1 text-[13px] leading-none text-iris-600">{typeText(t.supportedMediaTypes)}</span>
                </div>
                <p className="mt-3 line-clamp-3 flex-1 text-sm break-words whitespace-pre-line">{t.caption || t.youtubeTitle || <span className="text-muted">No text yet</span>}</p>
                {t.hashtags.length > 0 && <p className="mt-2 truncate text-sm text-iris-600">{t.hashtags.map((h) => `#${h}`).join(' ')}</p>}
                <div className="mt-4 flex items-center gap-0.5 border-t border-line pt-3">
                  <span className="mr-auto text-sm text-muted">{t.usageCount ? `Used on ${plural(t.usageCount, 'item')}` : 'Not used yet'}</span>
                  <IconButton icon={Eye} label={`Preview ${t.templateName}`} onClick={() => show('preview', t)} />
                  <IconButton icon={Copy} label="Copy caption and hashtags" disabled={!t.caption && !t.hashtags.length} onClick={async () => { await copyText(withHashtags(t.caption, t.hashtags)); toast.success('Caption and hashtags copied'); }} />
                  <IconButton icon={Pencil} label={`Edit ${t.templateName}`} onClick={() => show('form', t)} />
                  <IconButton icon={Trash2} label={`Delete ${t.templateName}`} onClick={() => show('delete', t)} />
                </div>
                <Button variant="secondary" size="sm" className="mt-3 w-full" onClick={() => show('apply', t)}>Apply to media</Button>
              </li>
            ))}
          </ul>
          <div className="mt-5"><Pagination meta={data.meta} onPage={setPage} noun="templates" /></div>
        </>
      )}
      {type === 'form' && <TemplateForm template={template} categories={data?.meta.categories} onClose={close} onSaved={() => { close(); reload({ quiet: true }); }} />}
      {type === 'preview' && <TemplatePreview template={template} onClose={close} onEdit={() => show('form', template)} onApply={() => show('apply', template)} />}
      {type === 'apply' && <MediaPicker multiple title={`Apply “${template.templateName}”`} description="Replaces the text of the media you choose. Each item can still be edited afterwards." mediaType={template.supportedMediaTypes.length === 1 ? template.supportedMediaTypes[0] : undefined} confirmLabel="Apply template" onClose={close} onPick={apply} />}
      {type === 'delete' && (
        <ConfirmDialog title={`Delete “${template.templateName}”?`} confirmLabel="Delete template" onClose={close} onConfirm={async () => { await deleteTemplate(template.id); toast.success('Template deleted'); reload({ quiet: true }); }}>
          {template.usageCount ? `${plural(template.usageCount, 'media item')} used this template and will keep the text.` : 'No media uses this template.'}
        </ConfirmDialog>
      )}
    </>
  );
}
