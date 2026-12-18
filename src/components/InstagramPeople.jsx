import { useState } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, Loader2, BadgeCheck, MapPin, Info } from 'lucide-react';

const MAX = { tags: 20, collabs: 3 };
export const Avatar = ({ u, size = 'h-9 w-9' }) => u.pic
  ? <img src={u.pic} alt="" referrerPolicy="no-referrer" className={`${size} shrink-0 rounded-full object-cover`} />
  : <div className={`grad ${size} flex shrink-0 items-center justify-center rounded-full text-xs uppercase text-white`}>{u.username[0]}</div>;

export default function InstagramPeople({ api, isVideo, tags, setTags, collabs, setCollabs, active, setActive }) {
  const [mode, setMode] = useState('tags');
  const [q, setQ] = useState('');
  const [found, setFound] = useState(null);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');
  const list = mode === 'tags' ? tags : collabs, max = MAX[mode];
  const clean = q.replace(/^@/, '').trim().toLowerCase();

  const lookup = async () => {
    if (!/^[a-z0-9._]{1,30}$/.test(clean)) return setMsg('Enter a valid Instagram username');
    setLoading(true); setMsg(''); setFound(null);
    try { setFound((await axios.get(`${api}/api/social/instagram/lookup`, { params: { username: clean } })).data); }
    catch (e) { setMsg(e.response?.data?.error || e.message); }
    setLoading(false);
  };
  const add = () => {
    const u = found?.found ? found : { username: clean };
    if (list.some((x) => x.username === u.username)) return setMsg('Already added');
    if (list.length >= max) return setMsg(`You can add up to ${max}`);
    if (mode === 'tags') { setTags([...tags, { ...u, x: 0.5, y: 0.5 }]); if (!isVideo) setActive(u.username); }
    else setCollabs([...collabs, u]);
    setQ(''); setFound(null); setMsg('');
  };
  const remove = (u) => { mode === 'tags' ? setTags(tags.filter((x) => x.username !== u)) : setCollabs(collabs.filter((x) => x.username !== u)); if (active === u) setActive(null); };

  return (
    <div>
      <div className="mb-3 flex gap-1 rounded-full bg-line/60 p-1">
        {[['tags', `Tag people (${tags.length}/${MAX.tags})`], ['collabs', `Collaborators (${collabs.length}/${MAX.collabs})`]].map(([k, l]) => (
          <button key={k} onClick={() => { setMode(k); setFound(null); setMsg(''); }} className="relative flex-1 rounded-full py-1.5 text-xs font-medium">
            {mode === k && <motion.span layoutId="igmode" className="grad absolute inset-0 rounded-full" />}
            <span className={`relative ${mode === k ? 'text-white' : 'text-muted'}`}>{l}</span></button>))}
      </div>

      <div className="flex gap-2">
        <div className="flex flex-1 items-center rounded-xl border border-line bg-surface px-3 focus-within:border-primary">
          <span className="text-muted">@</span>
          <input value={q} onChange={(e) => setQ(e.target.value.replace(/\s/g, ''))} onKeyDown={(e) => e.key === 'Enter' && lookup()}
            placeholder="instagram username" className="w-full bg-transparent p-2.5 text-sm outline-none" />
        </div>
        <button onClick={lookup} disabled={loading} className="grad flex items-center gap-1 rounded-xl px-3.5 text-sm font-medium text-white disabled:opacity-60">
          {loading ? <Loader2 size={15} className="animate-spin" /> : <Search size={15} />}Find</button>
      </div>
      {msg && <p className="mt-2 text-xs text-danger">{msg}</p>}

      <AnimatePresence>
        {found && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-3 flex items-center gap-3 rounded-2xl border border-line bg-surface p-3">
            <Avatar u={found.found ? found : { username: clean }} size="h-11 w-11" />
            <div className="min-w-0 flex-1">
              {found.found
                ? <><p className="flex items-center gap-1 text-sm font-semibold">@{found.username}<BadgeCheck size={14} className="text-success" /></p>
                    <p className="truncate text-xs text-muted">{found.name}{found.followers != null && ` · ${found.followers.toLocaleString()} followers`}</p></>
                : <><p className="text-sm font-semibold">@{clean}</p><p className="text-xs text-muted">{found.message}</p></>}
            </div>
            <button onClick={add} className="rounded-lg border border-primary px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary/5">
              {mode === 'tags' ? 'Tag' : 'Invite'}</button>
          </motion.div>)}
      </AnimatePresence>

      <div className="mt-3 space-y-2">
        <AnimatePresence>
          {list.map((u) => (
            <motion.div key={u.username} layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
              className={`flex items-center gap-2.5 rounded-xl border p-2 ${active === u.username ? 'border-primary bg-primary/5' : 'border-line bg-surface'}`}>
              <Avatar u={u} size="h-8 w-8" />
              <p className="min-w-0 flex-1 truncate text-sm font-medium">@{u.username}</p>
              {mode === 'tags' && !isVideo && (
                <button onClick={() => setActive(active === u.username ? null : u.username)} className="flex items-center gap-1 text-xs text-primary">
                  <MapPin size={13} />{active === u.username ? 'Click photo…' : 'Place'}</button>)}
              <button onClick={() => remove(u.username)} className="text-muted hover:text-danger"><X size={15} /></button>
            </motion.div>))}
        </AnimatePresence>
      </div>

      <p className="mt-3 flex gap-1.5 text-[11px] leading-snug text-muted"><Info size={13} className="mt-0.5 shrink-0" />
        {mode === 'tags'
          ? (isVideo ? 'On Reels, people are tagged without a position.' : 'Tagged accounts must be public. Press "Place", then click the preview photo to position the tag.')
          : 'Collaborators get an invite and must accept it on Instagram. Max 3.'}
        {' '}Instagram's API cannot list your followers, so you type a username and it gets verified.</p>
    </div>
  );
}
