import { Ban, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { useAsync } from '../../hooks/useAsync.js';
import { usePolling } from '../../hooks/usePolling.js';
import { cancelJob, getJob, retryJob } from '../../services/publishingService.js';
import { plural } from '../../utils/format.js';
import Button from '../common/Button.jsx';
import ErrorState from '../common/ErrorState.jsx';
import { PageLoader } from '../common/Loader.jsx';
import PageHeader from '../common/PageHeader.jsx';
import HistoryDetails from './HistoryDetails.jsx';
import PublishingBoard from './PublishingBoard.jsx';
import { useRetry } from './useRetry.jsx';

const TITLES = { pending: 'Publishing', processing: 'Publishing', completed: 'All done', completed_with_errors: 'Finished with some failures', failed: 'Nothing was published', cancelled: 'Cancelled' };

export default function JobProgress({ jobId, onNew }) {
  const toast = useToast();
  const [open, setOpen] = useState(null);
  const [busy, setBusy] = useState('');
  const { data: job, loading, error, reload, setData } = useAsync(() => getJob(jobId), [jobId]);
  const running = job && ['pending', 'processing'].includes(job.jobStatus);
  usePolling(() => reload({ quiet: true }), running, 800);
  const { retry, busyId, dialog } = useRetry(() => { setOpen(null); reload({ quiet: true }); });

  if (loading && !job) return <PageLoader />;
  if (error) return <div className="panel"><ErrorState error={error} onRetry={reload} /></div>;

  const act = (name, request, message) => async () => {
    setBusy(name);
    try {
      const next = await request(jobId);
      setData(next);
      toast.info(message(next));
    } catch (problem) {
      toast.error(problem.message);
      reload({ quiet: true });
    }
    setBusy('');
  };
  const waiting = job.records.filter((r) => r.publishingStatus === 'pending').length;
  const canRetry = job.records.filter((r) => r.retryable && r.errorCode !== 'OUTCOME_UNKNOWN').length;
  const percent = (n) => `${(n / job.totalTasks) * 100}%`;
  return (
    <>
      <PageHeader title={TITLES[job.jobStatus]} description={running ? 'Each task runs on its own, so one failure does not stop the rest. You can leave this page.' : job.isDemo ? 'These are demo results. Nothing was posted.' : undefined}>
        {running && waiting > 0 && <Button variant="secondary" icon={Ban} loading={busy === 'cancel'} onClick={act('cancel', cancelJob, (n) => `${plural(n.cancelled, 'waiting task')} cancelled`)}>Cancel {plural(waiting, 'waiting task')}</Button>}
        {!running && canRetry > 0 && <Button icon={RotateCcw} loading={busy === 'retry'} onClick={act('retry', retryJob, (n) => `Retrying ${plural(n.retried, 'task')}`)}>Retry failed ({canRetry})</Button>}
        {!running && <><Button variant="secondary" to="/history">View history</Button><Button variant={canRetry ? 'secondary' : 'primary'} onClick={onNew}>Publish more</Button></>}
      </PageHeader>
      <section className="panel mb-5 p-5 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1" aria-live="polite">
          <p className="text-lg font-semibold tabular-nums">{job.completedTasks} of {plural(job.totalTasks, 'task')} finished</p>
          <p className="text-sm tabular-nums"><span className="text-good">{job.successfulTasks} {job.isDemo ? 'simulated' : 'published'}</span><span className="mx-2 text-line">|</span><span className={job.failedTasks ? 'text-bad' : 'text-muted'}>{job.failedTasks} failed</span></p>
        </div>
        <div className="mt-3 flex h-2.5 overflow-hidden rounded-full bg-wine-100" role="progressbar" aria-valuemin={0} aria-valuemax={job.totalTasks} aria-valuenow={job.completedTasks} aria-label="Publishing progress">
          <div className="bg-good transition-[width] duration-500" style={{ width: percent(job.successfulTasks) }} /><div className="bg-bad transition-[width] duration-500" style={{ width: percent(job.failedTasks) }} />
        </div>
      </section>
      <section className="panel p-4 sm:p-6"><PublishingBoard records={job.records} skipped={job.skipped} platforms={job.selectedPlatforms} onOpen={setOpen} onRetry={retry} busyId={busyId} /></section>
      {open && <HistoryDetails record={job.records.find((r) => r.id === open.id) || open} onClose={() => setOpen(null)} onRetry={retry} retrying={busyId === open.id} />}
      {dialog}
    </>
  );
}
