import { FileText } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { applyTemplate, listTemplates } from '../../services/templateService.js';
import { plural } from '../../utils/format.js';
import Button from '../common/Button.jsx';
import EmptyState from '../common/EmptyState.jsx';
import ErrorState from '../common/ErrorState.jsx';
import { Skeleton } from '../common/Loader.jsx';
import Modal from '../common/Modal.jsx';

export const reportApplied = (toast, { applied, skipped }) => {
  if (applied.length) toast.success(`Template applied to ${plural(applied.length, 'item')}`);
  if (skipped.length) toast.info(`${plural(skipped.length, 'item')} skipped. ${skipped[0].reason}`);
};

export default function ApplyTemplateDialog({ mediaIds, title, onClose, onApplied }) {
  const toast = useToast();
  const [chosen, setChosen] = useState('');
  const [busy, setBusy] = useState(false);
  const { data, loading, error, reload } = useAsync(() => listTemplates(), []);
  const apply = async () => {
    setBusy(true);
    try {
      reportApplied(toast, await applyTemplate(chosen, mediaIds));
      onApplied();
    } catch (problem) {
      toast.error(problem.message);
      setBusy(false);
    }
  };
  return (
    <Modal title={title} onClose={onClose} locked={busy} footer={data?.data.length > 0 && <><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={apply} disabled={!chosen} loading={busy}>Apply template</Button></>}>
      {error ? <ErrorState error={error} onRetry={reload} /> : loading ? <div className="space-y-2">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-16" />)}</div> : !data.data.length ? (
        <EmptyState icon={FileText} title="No templates yet" action={<Button to="/templates">Create a template</Button>} />
      ) : (
        <>
          <p className="mb-4 text-sm text-muted">This replaces the caption, hashtags, title, description and tags of the chosen media. You can still edit each item afterwards.</p>
          <div className="space-y-2" role="radiogroup" aria-label="Templates">
            {data.data.map((t) => (
              <label key={t.id} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 ${chosen === t.id ? 'border-wine-600 bg-wine-50' : 'border-line hover:border-wine-300'}`}>
                <input type="radio" name="template" className="check mt-0.5" checked={chosen === t.id} onChange={() => setChosen(t.id)} />
                <span className="min-w-0"><span className="block font-medium">{t.templateName}</span><span className="line-clamp-1 text-sm text-muted">{t.caption || t.youtubeTitle || t.templateCategory}</span></span>
              </label>
            ))}
          </div>
        </>
      )}
    </Modal>
  );
}
