import { Link2, RefreshCw, Unlink } from 'lucide-react';
import { useFormat } from '../../hooks/useFormat.js';
import { PLATFORM_NAMES } from '../../utils/constants.js';
import Button from '../common/Button.jsx';
import Notice from '../common/Notice.jsx';
import PlatformIcon from '../common/PlatformIcon.jsx';
import ConnectionBadge from './ConnectionBadge.jsx';

const ABOUT = {
  instagram: { noun: 'Account', needs: 'You need an Instagram professional account (Business or Creator).', publishes: 'Photos, Reels and carousels' },
  youtube: { noun: 'Channel', needs: 'You need a Google account that has a YouTube channel.', publishes: 'Videos. YouTube’s API does not accept photos.' },
};

export default function AccountCard({ info, onConnect, onDisconnect, connecting }) {
  const format = useFormat();
  const { platform, configured, message, accounts } = info;
  const about = ABOUT[platform];
  const account = accounts[0];
  const status = !configured ? 'not_configured' : account?.connectionStatus || 'disconnected';
  return (
    <section className="panel flex flex-col p-5 sm:p-6">
      <div className="flex items-start gap-4">
        <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-wine-50 text-wine-600"><PlatformIcon platform={platform} size={28} /></span>
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-semibold">{PLATFORM_NAMES[platform]}</h2>
          <p className="text-sm text-muted">{about.publishes}</p>
        </div>
        <ConnectionBadge status={status} />
      </div>
      <dl className="mt-5 divide-y divide-line border-y border-line text-sm">
        <div className="flex justify-between gap-4 py-2.5"><dt className="text-muted">{about.noun} name</dt><dd className="truncate font-medium">{account?.accountName || 'None'}</dd></div>
        <div className="flex justify-between gap-4 py-2.5"><dt className="text-muted">Last connected</dt><dd>{format.dateTime(account?.connectedAt) || 'Never'}</dd></div>
      </dl>
      {!configured ? (
        <Notice tone="warning" className="mt-5" title={message}>Add the {PLATFORM_NAMES[platform]} app details to <code>server/.env</code> and restart the server. The README lists each step.</Notice>
      ) : status === 'expired' ? (
        <Notice tone="error" className="mt-5">Access has expired. Reconnect to publish again.</Notice>
      ) : !account && <p className="mt-5 text-sm text-muted">{about.needs}</p>}
      <div className="mt-auto flex flex-wrap gap-2 pt-5">
        {account ? (
          <>
            <Button variant={status === 'expired' ? 'primary' : 'secondary'} icon={RefreshCw} loading={connecting} disabled={!configured} onClick={() => onConnect(platform)}>Reconnect</Button>
            <Button variant="dangerGhost" icon={Unlink} onClick={() => onDisconnect(account)}>Disconnect</Button>
          </>
        ) : (
          <Button icon={Link2} loading={connecting} disabled={!configured} onClick={() => onConnect(platform)}>Connect {PLATFORM_NAMES[platform]}</Button>
        )}
      </div>
    </section>
  );
}
