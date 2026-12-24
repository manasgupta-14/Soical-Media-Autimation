import { useCallback, useEffect, useState } from 'react';
import Button from '../components/common/Button.jsx';
import Modal from '../components/common/Modal.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import api from '../services/api.js';

const NAMES = { instagram: 'Instagram', youtube: 'YouTube' };

function Tab({ platform }) {
  const [items, setItems] = useState([]);
  const [cursor, setCursor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [target, setTarget] = useState(null);
  const [typed, setTyped] = useState('');
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(null);
  const [done, setDone] = useState('');

  const load = useCallback(async (after) => {
    setLoading(true); setError(null);
    try {
      const { data } = await api.get(`/accounts/${platform}/media`, { params: { cursor: after } });
      setItems((old) => (after ? [...old, ...data.items] : data.items));
      setCursor(data.nextCursor);
    } catch (e) { setError(e); }
    setLoading(false);
  }, [platform]);
  useEffect(() => { load(); }, [load]);

  const close = () => { setTarget(null); setTyped(''); setFailed(null); };
  const remove = async () => {
    setBusy(true); setFailed(null);
    try {
      await api.delete(`/accounts/${platform}/media/${target.id}`);
      setItems((old) => old.filter((i) => i.id !== target.id));
      setDone(`Deleted from ${NAMES[platform]}.`); close();
    } catch (e) { setFailed(e); }
    setBusy(false);
  };
  const reconnect = <Button to="/accounts" variant="secondary">Go to Social Accounts</Button>;

  return (
    <>
      {done && <p role="status" className="mb-3 text-sm">{done}</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
        {items.map((item) => (
          <article key={item.id} className="overflow-hidden rounded-2xl border border-line bg-white">
            <img src={item.thumbnailUrl} alt="" loading="lazy" className="aspect-video w-full object-cover" />
            <div className="space-y-2 p-4">
              <p className="line-clamp-2 text-sm font-medium break-words">{item.title || 'No caption'}</p>
              <p className="text-xs text-muted capitalize">{item.privacy || item.type} · {new Date(item.publishedAt).toLocaleDateString()}</p>
              <p className="text-xs text-muted">{Object.entries(item.stats).filter(([, v]) => v != null).map(([k, v]) => `${v} ${k}`).join(' · ')}</p>
              <div className="flex items-center justify-between gap-2">
                <a href={item.url} target="_blank" rel="noreferrer" className="text-sm underline">Open</a>
                <Button variant="secondary" onClick={() => { setDone(''); setTarget(item); }}>Delete</Button>
              </div>
            </div>
          </article>
        ))}
        {loading && [1, 2, 3].map((n) => <div key={n} className="h-64 animate-pulse rounded-2xl bg-line/60" />)}
      </div>
      {error && (
        <div className="mt-4 space-y-2 text-sm">
          <p>{error.message}</p>
          {error.code === 'ACCOUNT_DISCONNECTED' ? <Button to="/accounts">Connect account</Button> : <Button onClick={() => load(cursor)}>Retry</Button>}
        </div>
      )}
      {!loading && !error && !items.length && <p className="text-sm text-muted">No posts on this account yet.</p>}
      {!loading && !error && cursor && <Button className="mt-4" onClick={() => load(cursor)}>Load more</Button>}
      {target && (
        <Modal title={`Delete from ${NAMES[platform]}?`} description="This cannot be undone." onClose={close} locked={busy} width="sm"
          footer={<>
            <Button variant="secondary" onClick={close} disabled={busy}>Cancel</Button>
            <Button onClick={remove} loading={busy} disabled={busy || (platform === 'youtube' && typed !== 'delete')}>Delete</Button>
          </>}>
          <p className="line-clamp-3 text-sm break-words">{target.title || 'No caption'}</p>
          {platform === 'youtube' && <input value={typed} onChange={(e) => setTyped(e.target.value)} aria-label="Type delete to confirm" placeholder="Type delete to confirm" className="mt-3 w-full rounded-xl border border-line p-2.5 text-sm" />}
          {failed && <div className="mt-3 space-y-2 text-sm text-red-700"><p>{failed.message}</p>{failed.code === 'PERMISSION_DENIED' && reconnect}</div>}
        </Modal>
      )}
    </>
  );
}

export default function PlatformLibrary() {
  const [platform, setPlatform] = useState('instagram');
  return (
    <>
      <PageHeader title="Platform Library" />
      <div className="mb-4 flex gap-2">
        {Object.entries(NAMES).map(([key, name]) => (
          <Button key={key} variant={platform === key ? 'primary' : 'secondary'} onClick={() => setPlatform(key)}>{name}</Button>
        ))}
      </div>
      <Tab key={platform} platform={platform} />
    </>
  );
}
