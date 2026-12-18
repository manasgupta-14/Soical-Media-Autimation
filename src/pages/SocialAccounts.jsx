import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import AccountCard from '../components/accounts/AccountCard.jsx';
import ConfirmDialog from '../components/common/ConfirmDialog.jsx';
import ErrorState from '../components/common/ErrorState.jsx';
import { Skeleton } from '../components/common/Loader.jsx';
import Notice from '../components/common/Notice.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { disconnectAccount, listAccounts, startConnection } from '../services/accountService.js';
import { PLATFORM_NAMES } from '../utils/constants.js';

export default function SocialAccounts() {
  const { isDemo } = useAuth();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const [connecting, setConnecting] = useState('');
  const [leaving, setLeaving] = useState(null);
  const { data, loading, error, reload } = useAsync(() => listAccounts(), []);

  // The platform's approval page sends the browser back here with the outcome.
  const handled = useRef(false);
  useEffect(() => {
    const connected = params.get('connected');
    const problem = params.get('error');
    if ((!connected && !problem) || handled.current) return;
    handled.current = true;
    if (connected && PLATFORM_NAMES[connected]) toast.success(`${PLATFORM_NAMES[connected]} connected`);
    if (problem) toast.error(problem);
    setParams({}, { replace: true });
  }, [params, setParams, toast]);

  const connect = async (platform) => {
    setConnecting(platform);
    try {
      window.location.assign(await startConnection(platform));
    } catch (problem) {
      toast.error(problem.message);
      setConnecting('');
    }
  };
  return (
    <>
      <PageHeader title="Social Accounts" description="You sign in on Instagram or Google’s own page. SocialFlow never sees your password, and access keys are stored encrypted." />
      {isDemo && <Notice tone="warning" className="mb-5" title="DEMO MODE">Publishing is simulated, so you can try everything without connecting an account.</Notice>}
      {error ? <div className="panel"><ErrorState error={error} onRetry={reload} /></div> : (
        <div className="grid gap-5 lg:grid-cols-2">
          {loading && !data ? [0, 1].map((i) => <Skeleton key={i} className="h-80 rounded-2xl" />) : data.map((info) => <AccountCard key={info.platform} info={info} connecting={connecting === info.platform} onConnect={connect} onDisconnect={setLeaving} />)}
        </div>
      )}
      {leaving && (
        <ConfirmDialog title={`Disconnect ${leaving.accountName}?`} confirmLabel="Disconnect" onClose={() => setLeaving(null)} onConfirm={async () => { await disconnectAccount(leaving.id); toast.success('Account disconnected'); reload({ quiet: true }); }}>
          SocialFlow deletes its stored access. Published posts stay online. You can connect again at any time.
        </ConfirmDialog>
      )}
    </>
  );
}
