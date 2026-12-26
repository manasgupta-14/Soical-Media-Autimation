import { useEffect, useState } from 'react';
import { useDebounce } from '../../hooks/useDebounce.js';
import api from '../../services/api.js';
import Button from '../common/Button.jsx';

const link = (username) => `https://www.instagram.com/${username}/`;

export default function PeoplePicker({ label, value, onChange, max }) {
  const [query, setQuery] = useState('');
  const [saved, setSaved] = useState([]);
  const [live, setLive] = useState(null); // { username, status: 'checking' | 'found' | 'unknown' | 'error' }
  const [refresh, setRefresh] = useState(0);
  const [note, setNote] = useState('');
  const typed = query.trim().replace(/^@/, '');
  const username = typed.toLowerCase();
  const valid = /^[a-z0-9._]{3,30}$/.test(username);
  const term = useDebounce(typed, 250);
  const exact = useDebounce(valid ? username : '', 700); // ruk kar check, API limit bachane ke liye
  const full = value.length >= max;

  // Saved list: naam ya username ke kisi bhi hisse se.
  useEffect(() => {
    let current = true;
    if (!term) { setSaved([]); return undefined; }
    api.get('/accounts/instagram/people', { params: { q: term } })
      .then(({ data }) => current && setSaved(data))
      .catch((e) => current && setNote(e.message));
    return () => { current = false; };
  }, [term, refresh]);

  // Instagram se live check (sirf poora username).
  useEffect(() => {
    let current = true;
    if (!exact) { setLive(null); return undefined; }
    setLive({ username: exact, status: 'checking' });
    api.get('/accounts/instagram/lookup', { params: { username: exact } })
      .then(({ data }) => { if (current) { setLive({ ...data, username: exact, status: 'found' }); setRefresh((n) => n + 1); } })
      .catch((e) => {
        if (!current) return;
        const setup = ['ACCOUNT_DISCONNECTED', 'TOKEN_EXPIRED', 'PERMISSION_DENIED', 'NETWORK', 'TOO_MANY_REQUESTS'].includes(e.code) || /limit/i.test(e.message);
        setLive({ username: exact, status: setup ? 'error' : 'unknown', message: e.message });
      });
    return () => { current = false; };
  }, [exact]);

  const current = live?.username === username ? live : null;
  const rows = saved.filter((p) => p.username !== current?.username);
  if (current) rows.unshift(current);
  else if (valid && !rows.some((p) => p.username === username)) rows.unshift({ username, status: 'checking' });

  const add = (person) => {
    if (full || value.some((p) => p.username === person.username)) return;
    onChange([...value, person]);
    api.post('/accounts/instagram/people', { usernames: [person.username] }).catch(() => {});
    setQuery('');
  };

  const status = (p) => {
    if (p.status === 'checking') return 'Check ho raha hai…';
    if (p.status === 'error') return p.message;
    if (p.status === 'unknown') return 'Verify nahi hua: spelling galat ho sakti hai, ya personal account hai. Profile khol kar dekh lo.';
    if (p.verified) return `✓ Account hai · ${p.name || ''} · ${p.followers_count ?? 0} followers`;
    return 'Aapki list se';
  };

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">{label} ({value.length}/{max})</p>
      <input className="input" aria-label={label} placeholder="Naam ya username likho" value={query}
        onChange={(e) => { setQuery(e.target.value); setNote(''); }}
        onKeyDown={(e) => { if (e.key === 'Enter') e.preventDefault(); }} />
      <div className="max-h-64 space-y-2 overflow-y-auto" aria-live="polite">
        {typed && rows.map((p) => (
          <div key={p.username} className="flex items-center gap-3 rounded-xl border border-line p-3 text-sm">
            {p.profile_picture_url && <img src={p.profile_picture_url} alt="" referrerPolicy="no-referrer" className="size-9 rounded-full object-cover" />}
            <div className="min-w-0 flex-1">
              <a href={link(p.username)} target="_blank" rel="noreferrer" className="font-medium underline">@{p.username}</a>
              <p className="text-muted break-words">{status(p)}</p>
            </div>
            <Button size="sm" onClick={() => add(p)} disabled={p.status === 'checking' || full || value.some((v) => v.username === p.username)}>
              {p.status === 'unknown' || p.status === 'error' ? 'Add anyway' : 'Add'}
            </Button>
          </div>
        ))}
      </div>
      {note && <p className="text-xs text-muted">{note}</p>}
      {value.map((p) => (
        <div key={p.username} className="flex items-center gap-2 text-sm">
          {p.profile_picture_url && <img src={p.profile_picture_url} alt="" referrerPolicy="no-referrer" className="size-7 rounded-full object-cover" />}
          <a href={link(p.username)} target="_blank" rel="noreferrer" className="flex-1 underline">@{p.username}</a>
          <Button variant="secondary" size="sm" onClick={() => onChange(value.filter((x) => x.username !== p.username))}>Remove</Button>
        </div>
      ))}
    </div>
  );
}
