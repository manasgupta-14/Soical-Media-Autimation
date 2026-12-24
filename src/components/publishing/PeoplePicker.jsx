import { useState } from 'react';
import api from '../../services/api.js';
import Button from '../common/Button.jsx';

const link = (username) => `https://www.instagram.com/${username}/`;

export default function PeoplePicker({ label, value, onChange, max }) {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const username = query.trim().replace(/^@/, '').toLowerCase();
  const valid = /^[a-z0-9._]{1,30}$/.test(username);

  const search = async () => {
    if (!valid) return setResult({ username, error: 'Sahi Instagram username likho.' });
    setLoading(true); setResult(null);
    try {
      const { data } = await api.get('/accounts/instagram/lookup', { params: { username } });
      setResult({ ...data, username });
    } catch (e) { setResult({ username, error: e.message }); }
    setLoading(false);
  };
  const add = () => { onChange([...value, result]); setResult(null); setQuery(''); };
  const full = value.length >= max;

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">{label} ({value.length}/{max})</p>
      <div className="flex gap-2">
        <input className="input" aria-label={label} placeholder="username" value={query}
          onChange={(e) => { setQuery(e.target.value); setResult(null); }}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); search(); } }} />
        <Button variant="secondary" onClick={search} loading={loading} disabled={!username || loading}>Search</Button>
      </div>
      {result && (
        <div className="flex items-center gap-3 rounded-xl border border-line p-3 text-sm">
          {result.profile_picture_url && <img src={result.profile_picture_url} alt="" referrerPolicy="no-referrer" className="size-11 rounded-full object-cover" />}
          <div className="min-w-0 flex-1">
            <a href={link(result.username)} target="_blank" rel="noreferrer" className="font-medium underline">@{result.username}</a>
            <p className="text-muted break-words">{result.error ? `${result.error} Link khol kar profile check kar lo.` : `${result.name || ''} · ${result.followers_count ?? 0} followers`}</p>
          </div>
          {valid && <Button size="sm" onClick={add} disabled={full || value.some((p) => p.username === result.username)}>{result.error ? 'Add anyway' : 'Add'}</Button>}
        </div>
      )}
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
