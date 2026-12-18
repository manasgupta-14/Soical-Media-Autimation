import { Link } from 'react-router-dom';
import { PLATFORM_NAMES } from '../../utils/constants.js';
import ConnectionBadge from '../accounts/ConnectionBadge.jsx';
import PlatformIcon from '../common/PlatformIcon.jsx';

export default function PlatformCard({ info, isDemo }) {
  const status = info.configured ? info.connectionStatus : 'not_configured';
  return (
    <section className="panel flex flex-wrap items-center gap-4 p-5">
      <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-wine-50 text-wine-600"><PlatformIcon platform={info.platform} size={24} /></span>
      <div className="min-w-0 flex-1">
        <h2 className="font-semibold">{PLATFORM_NAMES[info.platform]}</h2>
        <p className="truncate text-sm text-muted">{info.accountName || <Link to="/accounts" className="underline decoration-line underline-offset-2 hover:text-wine-600">{info.configured ? 'Connect an account' : 'Set up the connection'}</Link>}</p>
      </div>
      <ConnectionBadge status={status} />
      <p className="w-full border-t border-line pt-3 text-sm text-muted">
        <strong className="text-base font-semibold text-ink tabular-nums">{info.published.toLocaleString()}</strong> {isDemo ? (info.published === 1 ? 'demo publication' : 'demo publications') : info.published === 1 ? 'publication' : 'publications'}
        {info.failed > 0 && <span className="text-bad">, {info.failed.toLocaleString()} failed</span>}
      </p>
    </section>
  );
}
