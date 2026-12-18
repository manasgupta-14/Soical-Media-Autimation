import { useState } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { retryHistory } from '../../services/publishingService.js';
import { PLATFORM_NAMES } from '../../utils/constants.js';
import ConfirmDialog from '../common/ConfirmDialog.jsx';

/** Retries one failed record. Asks first when the earlier attempt may have gone through. */
export function useRetry(onStarted) {
  const toast = useToast();
  const [busyId, setBusyId] = useState(null);
  const [uncertain, setUncertain] = useState(null);

  const start = async (record, confirmed) => {
    const updated = await retryHistory(record.id, confirmed);
    toast.info(`Retrying ${PLATFORM_NAMES[record.platform]} for ${record.mediaName}`);
    onStarted(updated);
  };
  const retry = async (record) => {
    if (record.errorCode === 'OUTCOME_UNKNOWN') return setUncertain(record);
    setBusyId(record.id);
    try {
      await start(record, false);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusyId(null);
    }
    return undefined;
  };
  const dialog = uncertain && (
    <ConfirmDialog title="This may already be live" confirmLabel="It is not there, retry" onClose={() => setUncertain(null)} onConfirm={() => start(uncertain, true)}>
      The last attempt lost its connection at the final step. Open {PLATFORM_NAMES[uncertain.platform]} and look for the post first. Retrying when it is already there would post it twice.
    </ConfirmDialog>
  );
  return { retry, busyId, dialog };
}
