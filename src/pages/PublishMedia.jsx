import { useSearchParams } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader.jsx';
import BulkPublish from '../components/publishing/BulkPublish.jsx';
import JobProgress from '../components/publishing/JobProgress.jsx';
import SinglePublish from '../components/publishing/SinglePublish.jsx';
import { useSelection } from '../context/SelectionContext.jsx';

/** The address holds the state: ?media=ID, ?mode=bulk or ?job=ID, so a reload loses nothing. */
export default function PublishMedia() {
  const [params, setParams] = useSearchParams();
  const selection = useSelection();
  const jobId = params.get('job');
  const bulk = params.get('mode') === 'bulk';
  const tab = (active, label, next) => (
    <button type="button" role="tab" aria-selected={active} onClick={() => setParams(next)} className={`-mb-px border-b-2 px-1 pb-3 font-medium transition-colors ${active ? 'border-wine-600 text-wine-700' : 'border-transparent text-muted hover:text-ink'}`}>{label}</button>
  );
  if (jobId) return <JobProgress key={jobId} jobId={jobId} onNew={() => setParams({ mode: 'bulk' })} />;
  return (
    <>
      <PageHeader title="Publish Media" description="Everything goes out as soon as you click. Nothing is scheduled." />
      <div role="tablist" aria-label="How many items" className="mb-6 flex gap-7 border-b border-line">
        {tab(!bulk, 'One item', {})}
        {tab(bulk, `Several items${selection.ids.length ? ` (${selection.ids.length})` : ''}`, { mode: 'bulk' })}
      </div>
      {bulk
        ? <BulkPublish onStarted={(id) => { selection.clear(); setParams({ job: id }); }} />
        : <SinglePublish key={params.get('media')} mediaId={params.get('media')} onChoose={(id) => setParams(id ? { media: id } : {})} />}
    </>
  );
}
