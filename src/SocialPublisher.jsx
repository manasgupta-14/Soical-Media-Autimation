import { useEffect, useMemo, useRef, useState } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Instagram, Facebook, Youtube, UploadCloud, X, Send, CheckCircle2, XCircle, Loader2, RotateCcw,
  Image as ImageIcon, Clapperboard, Film, ExternalLink, Sparkles, AlertTriangle, Check, LogOut } from 'lucide-react';
import Preview from './components/Preview.jsx';
import InstagramPeople from './components/InstagramPeople.jsx';
import { readMeta, checkMedia, captionIssues, LIMITS } from './lib/rules.js';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const TYPES = [
  { id: 'post', label: 'Photo Post', hint: 'Single image', icon: ImageIcon, accept: 'image/jpeg,image/png' },
  { id: 'reel', label: 'Reel', hint: 'Short vertical video', icon: Clapperboard, accept: 'video/mp4,video/quicktime' },
  { id: 'video', label: 'Video', hint: 'Regular video', icon: Film, accept: 'video/mp4,video/quicktime' },
];
const PLATFORMS = [
  { id: 'instagram', label: 'Instagram', icon: Instagram },
  { id: 'facebook', label: 'Facebook', icon: Facebook },
  { id: 'youtube', label: 'YouTube', icon: Youtube },
];
const STEPS = [['queued', 'Queued'], ['uploading', 'Uploading'], ['processing', 'Processing'], ['published', 'Published']];

const Card = ({ children, className = '', delay = 0 }) => (
  <motion.section initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ delay, duration: 0.55, ease: 'easeOut' }}
    className={`glass rounded-3xl p-5 shadow-[0_8px_30px_rgb(var(--primary)/0.06)] ${className}`}>{children}</motion.section>
);
const Title = ({ n, children, right }) => (
  <div className="mb-4 flex items-center justify-between">
    <h2 className="flex items-center gap-2.5 font-semibold">
      <span className="grad flex h-7 w-7 items-center justify-center rounded-full text-xs text-white">{n}</span>{children}</h2>{right}
  </div>
);

function Timeline({ s }) {
  if (s.status === 'failed') return null;
  const idx = STEPS.findIndex(([k]) => k === s.status);
  return (
    <div className="mt-3">
      <div className="flex items-center">
        {STEPS.map(([k, label], i) => {
          const done = i < idx || s.status === 'published', active = i === idx && s.status !== 'published';
          return (
            <div key={k} className="flex flex-1 items-center last:flex-none">
              <motion.div animate={{ scale: active ? 1.15 : 1 }}
                className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] ${done ? 'bg-success text-white' : active ? 'grad pulse-ring text-white' : 'bg-line text-muted'}`}>
                {done ? <Check size={11} /> : i + 1}</motion.div>
              {i < STEPS.length - 1 && <div className="mx-1 h-0.5 flex-1 overflow-hidden rounded bg-line">
                <motion.div className="h-full bg-success" initial={{ width: 0 }} animate={{ width: i < idx || s.status === 'published' ? '100%' : '0%' }} /></div>}
            </div>
          );
        })}
      </div>
      <div className="mt-1 flex justify-between text-[10px] text-muted">{STEPS.map(([k, l]) => <span key={k}>{l}</span>)}</div>
      {s.progress != null && s.status === 'uploading' && (
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line"><motion.div className="grad h-full" animate={{ width: `${s.progress}%` }} /></div>)}
    </div>
  );
}

export default function SocialPublisher({ onLogout }) {
  const [type, setType] = useState('post');
  const [file, setFile] = useState(null);
  const [meta, setMeta] = useState(null);
  const [fileId, setFileId] = useState(null);
  const [caption, setCaption] = useState('');
  const [custom, setCustom] = useState(false);
  const [captions, setCaptions] = useState({ instagram: '', facebook: '', youtube: '' });
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState('');
  const [ytTitle, setYtTitle] = useState('');
  const [ytPrivacy, setYtPrivacy] = useState('public');
  const [selected, setSelected] = useState({});
  const [config, setConfig] = useState({});
  const [tab, setTab] = useState('instagram');
  const [statuses, setStatuses] = useState({});
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState('');
  const [drag, setDrag] = useState(false);
  const [igTags, setIgTags] = useState([]);
  const [igCollabs, setIgCollabs] = useState([]);
  const [activeTag, setActiveTag] = useState(null);
  const input = useRef(); const es = useRef();

  useEffect(() => { axios.get(`${API}/api/social/config`).then((r) => setConfig(r.data)).catch(() => {}); return () => es.current?.close(); }, []);
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);
  useEffect(() => { setMeta(null); if (file) readMeta(file).then(setMeta); }, [file]);

  const isVideo = file?.type.startsWith('video');
  const cfg = TYPES.find((t) => t.id === type);
  const checks = useMemo(() => (meta ? checkMedia(meta, type) : null), [meta, type]);
  const capFor = (p) => (custom && captions[p]?.trim() ? captions[p] : caption);
  const fullText = (p) => [capFor(p), tags.map((t) => `#${t}`).join(' ')].filter(Boolean).join('\n\n');
  const issues = (p) => ({
    errors: [...(checks?.[p].errors || []), ...captionIssues(p, fullText(p), tags.length, ytTitle),
      ...(p === 'youtube' && type === 'post' ? ['YouTube accepts videos only'] : [])],
    warnings: checks?.[p].warnings || [],
  });
  const reason = (p) => (config[p] === false ? 'Not configured in backend .env' : issues(p).errors[0] || null);
  const chosen = PLATFORMS.filter((p) => selected[p.id] && !reason(p.id)).map((p) => p.id);

  const reset = () => { setFile(null); setFileId(null); setStatuses({}); setError(''); };
  const pickType = (t) => { setType(t); reset(); };
  const onFile = (f) => {
    if (!f) return;
    if (type === 'post' ? !f.type.startsWith('image/') : !f.type.startsWith('video/')) return setError(`Please choose a ${type === 'post' ? 'photo' : 'video'} file`);
    reset(); setFile(f);
  };
  const addTag = () => { tagInput.split(/[\s,#]+/).filter(Boolean).forEach((t) => setTags((a) => (a.includes(t) ? a : [...a, t]))); setTagInput(''); };
  const selectAll = () => {
    const ok = PLATFORMS.filter((p) => !reason(p.id)).map((p) => p.id), on = ok.every((p) => selected[p]);
    setSelected(Object.fromEntries(ok.map((p) => [p, !on])));
  };

  const publish = async (only) => {
    const list = only || chosen;
    if (!file && !fileId) return setError('Upload a photo or video first');
    if (!list.length) return setError('Select at least one platform that has no issues');
    setError(''); setPublishing(true);
    setStatuses((s) => ({ ...s, ...Object.fromEntries(list.map((p) => [p, { status: 'uploading', message: 'Sending file to server', progress: 0 }])) }));
    const fd = new FormData();
    if (fileId) fd.append('fileId', fileId); else fd.append('media', file);
    fd.append('type', type); fd.append('caption', caption);
    fd.append('captions', JSON.stringify(custom ? captions : {}));
    fd.append('hashtags', tags.map((t) => `#${t}`).join(' '));
    fd.append('platforms', JSON.stringify(list));
    fd.append('igTags', JSON.stringify(igTags.map(({ username, x, y }) => ({ username, x, y }))));
    fd.append('igCollabs', JSON.stringify(igCollabs.map((c) => c.username)));
    fd.append('ytTitle', ytTitle || caption.slice(0, 90)); fd.append('ytPrivacy', ytPrivacy); fd.append('ytTags', tags.join(','));
    try {
      const { data } = await axios.post(`${API}/api/social/publish`, fd, {
        onUploadProgress: (e) => { const pr = Math.round((e.loaded * 100) / (e.total || 1));
          setStatuses((s) => Object.fromEntries(Object.entries(s).map(([k, v]) => [k, list.includes(k) ? { ...v, progress: pr } : v]))); },
      });
      es.current?.close();
      es.current = new EventSource(`${API}/api/social/events/${data.jobId}`, { withCredentials: true });
      es.current.onmessage = (m) => {
        const d = JSON.parse(m.data);
        setStatuses((s) => ({ ...s, ...d.state }));
        if (d.done) { es.current.close(); setFileId(d.fileId); setPublishing(false); }
      };
      es.current.onerror = () => { es.current.close(); setPublishing(false); setError('Live connection lost. Check your accounts to confirm what was posted.'); };
    } catch (e) { setError(e.response?.data?.error || e.message); setPublishing(false); setStatuses({}); }
  };
  const failed = Object.keys(statuses).filter((p) => statuses[p].status === 'failed');

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <div className="mesh" />
      <header className="grad relative overflow-hidden px-6 pb-16 pt-10 text-white">
        <div className="orb -left-10 top-0 h-56 w-56 bg-white/40" /><div className="orb right-10 top-10 h-40 w-40 bg-accent" style={{ animationDelay: '2s' }} />
        <motion.div initial={{ opacity: 0, y: -14 }} animate={{ opacity: 1, y: 0 }} className="relative mx-auto max-w-6xl">
          <button onClick={onLogout} className="absolute right-0 top-0 flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 text-sm backdrop-blur transition hover:bg-white/25"><LogOut size={15} />Logout</button>
          <p className="flex items-center gap-2 text-sm text-white/85"><Sparkles size={16} /> Create once, publish everywhere</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight md:text-5xl">Social Publisher</h1>
          <div className="mt-5 flex flex-wrap gap-2">
            {PLATFORMS.map((p) => (
              <span key={p.id} className="flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-sm backdrop-blur">
                <p.icon size={15} />{p.label}
                <span className={`h-2 w-2 rounded-full ${config[p.id] ? 'bg-white' : 'bg-white/35'}`} />
                <span className="text-xs text-white/80">{config[p.id] ? 'Ready' : 'Not set up'}</span>
              </span>))}
          </div>
        </motion.div>
      </header>

      <main className="relative mx-auto -mt-8 grid max-w-6xl gap-5 px-4 pb-16 lg:grid-cols-5">
        <div className="space-y-5 lg:col-span-3">
          <Card>
            <Title n="1">What are you posting?</Title>
            <div className="grid grid-cols-3 gap-3">
              {TYPES.map((t) => (
                <motion.button key={t.id} whileHover={{ y: -3 }} whileTap={{ scale: 0.97 }} onClick={() => pickType(t.id)}
                  className={`rounded-2xl border p-3.5 text-left transition ${type === t.id ? 'grad border-transparent text-white shadow-lg' : 'border-line bg-surface hover:border-primary/50'}`}>
                  <t.icon size={22} /><p className="mt-2 text-sm font-semibold">{t.label}</p>
                  <p className={`text-xs ${type === t.id ? 'text-white/80' : 'text-muted'}`}>{t.hint}</p>
                </motion.button>))}
            </div>
          </Card>

          <Card delay={0.05}>
            <Title n="2">Media</Title>
            <AnimatePresence mode="wait">
              {!file ? (
                <motion.div key="drop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => input.current.click()}
                  onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
                  onDrop={(e) => { e.preventDefault(); setDrag(false); onFile(e.dataTransfer.files[0]); }}
                  className={`cursor-pointer rounded-2xl border-2 border-dashed p-12 text-center transition ${drag ? 'border-primary bg-primary/5 ring-glow' : 'border-line hover:border-primary/50'}`}>
                  <motion.div animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 2.4 }}><UploadCloud className="mx-auto text-primary" size={44} /></motion.div>
                  <p className="mt-3 font-medium">Drag & drop or click to upload</p>
                  <p className="text-sm text-muted">{type === 'post' ? 'JPG (Instagram needs JPG), PNG' : 'MP4, MOV'} · up to 500 MB</p>
                  <input ref={input} type="file" hidden accept={cfg.accept} onChange={(e) => onFile(e.target.files[0])} />
                </motion.div>
              ) : (
                <motion.div key="file" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="relative overflow-hidden rounded-2xl border border-line">
                  {isVideo ? <video src={preview} controls className="max-h-80 w-full bg-ink object-contain" /> : <img src={preview} alt="preview" className="max-h-80 w-full bg-bg object-contain" />}
                  <button onClick={reset} className="absolute right-2 top-2 rounded-full bg-surface p-1.5 shadow hover:text-primary"><X size={16} /></button>
                </motion.div>)}
            </AnimatePresence>
            {meta && (
              <div className="mt-3 flex flex-wrap gap-2 text-xs text-muted">
                <span className="rounded-full bg-primary/10 px-2.5 py-1 text-primary">{(meta.size / 1048576).toFixed(1)} MB</span>
                {meta.width && <span className="rounded-full bg-primary/10 px-2.5 py-1 text-primary">{meta.width}×{meta.height}</span>}
                {meta.duration && <span className="rounded-full bg-primary/10 px-2.5 py-1 text-primary">{Math.round(meta.duration)}s</span>}
              </div>)}
          </Card>

          <Card delay={0.1}>
            <Title n="3" right={
              <label className="flex cursor-pointer items-center gap-2 text-xs text-muted">Customize per platform
                <span onClick={() => setCustom(!custom)} className={`relative h-5 w-9 rounded-full transition ${custom ? 'grad' : 'bg-line'}`}>
                  <motion.span layout className="absolute top-0.5 h-4 w-4 rounded-full bg-white shadow" style={{ left: custom ? 18 : 2 }} /></span></label>}>
              Caption & hashtags</Title>
            <textarea value={caption} onChange={(e) => setCaption(e.target.value)} rows={4} placeholder={custom ? 'Default caption (used where you leave a platform blank)' : 'Write your caption...'}
              className="w-full rounded-2xl border border-line bg-surface p-3.5 outline-none transition focus:border-primary focus:ring-glow" />
            <AnimatePresence>
              {custom && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="mt-3 space-y-2 overflow-hidden">
                  {PLATFORMS.map((p) => (
                    <div key={p.id} className="flex items-start gap-2"><p.icon size={18} className="mt-3 shrink-0 text-primary" />
                      <textarea value={captions[p.id]} onChange={(e) => setCaptions({ ...captions, [p.id]: e.target.value })} rows={2} placeholder={`${p.label} caption (optional)`}
                        className="w-full rounded-xl border border-line bg-surface p-2.5 text-sm outline-none focus:border-primary" /></div>))}
                </motion.div>)}
            </AnimatePresence>
            <div className="mt-3 flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-surface p-2.5">
              <AnimatePresence>{tags.map((t) => (
                <motion.span key={t} layout initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="grad flex items-center gap-1 rounded-full px-3 py-1 text-sm text-white">
                  #{t}<button onClick={() => setTags(tags.filter((x) => x !== t))}><X size={12} /></button></motion.span>))}</AnimatePresence>
              <input value={tagInput} onChange={(e) => setTagInput(e.target.value)} onBlur={addTag}
                onKeyDown={(e) => { if (['Enter', ' ', ','].includes(e.key)) { e.preventDefault(); addTag(); } }}
                placeholder="Type a hashtag, press Enter" className="min-w-[160px] flex-1 bg-transparent p-1 outline-none" />
            </div>
            <p className="mt-2 text-right text-xs text-muted">{tags.length} hashtags · Instagram max {LIMITS.instagram.hashtags}</p>
          </Card>
        </div>

        <div className="space-y-5 lg:sticky lg:top-6 lg:col-span-2 lg:self-start">
          <Card delay={0.15}>
            <Title n="4" right={<button onClick={selectAll} className="text-sm font-medium text-primary hover:underline">Select all</button>}>Platforms</Title>
            <div className="space-y-2">
              {PLATFORMS.map((p) => {
                const why = reason(p.id), warn = issues(p.id).warnings[0], on = !!selected[p.id] && !why;
                return (
                  <motion.label key={p.id} whileHover={why ? {} : { x: 3 }}
                    className={`flex items-start gap-3 rounded-2xl border p-3 transition ${why ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'} ${on ? 'border-primary bg-primary/5 ring-glow' : 'border-line bg-surface'}`}>
                    <input type="checkbox" disabled={!!why} checked={on} onChange={() => setSelected({ ...selected, [p.id]: !selected[p.id] })} className="mt-1 accent-primary" />
                    <p.icon className="mt-0.5 text-primary" size={21} />
                    <div className="min-w-0"><p className="font-medium">{p.label}</p>
                      {why && <p className="flex items-start gap-1 text-xs text-danger"><XCircle size={12} className="mt-0.5 shrink-0" />{why}</p>}
                      {!why && warn && <p className="flex items-start gap-1 text-xs text-muted"><AlertTriangle size={12} className="mt-0.5 shrink-0" />{warn}</p>}</div>
                  </motion.label>);
              })}
            </div>
            <AnimatePresence>
              {selected.youtube && !reason('youtube') && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="mt-3 space-y-2 overflow-hidden">
                  <input value={ytTitle} onChange={(e) => setYtTitle(e.target.value)} placeholder="YouTube title" maxLength={LIMITS.youtube.title}
                    className="w-full rounded-xl border border-line bg-surface p-2.5 text-sm outline-none focus:border-primary" />
                  <select value={ytPrivacy} onChange={(e) => setYtPrivacy(e.target.value)} className="w-full rounded-xl border border-line bg-surface p-2.5 text-sm outline-none focus:border-primary">
                    <option value="public">Public</option><option value="unlisted">Unlisted</option><option value="private">Private</option></select>
                </motion.div>)}
            </AnimatePresence>
          </Card>

          <AnimatePresence>
            {selected.instagram && !reason('instagram') && (
              <motion.div key="igp" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0 }}>
                <Card><Title n="@">Instagram: tag & collaborate</Title>
                  <InstagramPeople api={API} isVideo={isVideo} tags={igTags} setTags={setIgTags} collabs={igCollabs} setCollabs={setIgCollabs}
                    active={activeTag} setActive={(u) => { setActiveTag(u); if (u) setTab('instagram'); }} />
                </Card>
              </motion.div>)}
          </AnimatePresence>

          <Card delay={0.2}>
            <Title n="5">Live preview</Title>
            <div className="mb-3 flex gap-1 rounded-full bg-line/60 p-1">
              {PLATFORMS.map((p) => (
                <button key={p.id} onClick={() => setTab(p.id)} className="relative flex-1 rounded-full py-1.5 text-xs font-medium">
                  {tab === p.id && <motion.span layoutId="tab" className="grad absolute inset-0 rounded-full" />}
                  <span className={`relative flex items-center justify-center gap-1 ${tab === p.id ? 'text-white' : 'text-muted'}`}><p.icon size={13} />{p.label}</span></button>))}
            </div>
            <AnimatePresence mode="wait">
              <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <Preview platform={tab} url={preview} isVideo={isVideo} caption={capFor(tab)} tags={tags} ytTitle={ytTitle} privacy={ytPrivacy}
                  tagged={igTags} collabs={igCollabs} activeTag={activeTag}
                  onPlace={(x, y) => { setIgTags((ts) => ts.map((t) => (t.username === activeTag ? { ...t, x, y } : t))); setActiveTag(null); }} />
              </motion.div>
            </AnimatePresence>
          </Card>

          <Card delay={0.25}>
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} disabled={publishing} onClick={() => publish()}
              className="grad shimmer flex w-full items-center justify-center gap-2 rounded-2xl py-4 font-semibold text-white shadow-lg shadow-primary/30 disabled:opacity-70">
              {publishing ? <><Loader2 className="animate-spin" size={18} />Publishing…</> : <><Send size={18} />Publish to {chosen.length || 'all'} selected</>}
            </motion.button>
            <AnimatePresence>{error && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="mt-3 rounded-xl border border-danger/30 bg-danger/5 p-3 text-sm text-danger">{error}</motion.p>}</AnimatePresence>
            <div className="mt-4 space-y-3">
              <AnimatePresence>
                {PLATFORMS.filter((p) => statuses[p.id]).map((p) => {
                  const s = statuses[p.id];
                  return (
                    <motion.div key={p.id} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-line bg-surface p-3.5">
                      <div className="flex items-center gap-2">
                        <p.icon size={18} className="text-primary" /><span className="text-sm font-semibold">{p.label}</span>
                        <span className="ml-auto flex items-center gap-1 text-xs text-muted">
                          {s.status === 'published' ? <CheckCircle2 size={16} className="text-success" /> : s.status === 'failed' ? <XCircle size={16} className="text-danger" /> : <Loader2 size={15} className="animate-spin text-primary" />}
                        </span></div>
                      <Timeline s={s} />
                      {s.status === 'failed' ? <p className="mt-2 break-words text-xs text-danger">{s.error}</p>
                        : <p className="mt-2 text-xs text-muted">{s.message}
                          {s.link && <a href={s.link} target="_blank" rel="noreferrer" className="ml-2 inline-flex items-center gap-1 font-medium text-primary hover:underline">View post <ExternalLink size={11} /></a>}</p>}
                    </motion.div>);
                })}
              </AnimatePresence>
            </div>
            {failed.length > 0 && !publishing && fileId && (
              <button onClick={() => publish(failed)} className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border border-primary py-2.5 text-sm font-medium text-primary transition hover:bg-primary/5">
                <RotateCcw size={15} />Retry failed ({failed.length})</button>)}
          </Card>
        </div>
      </main>
    </div>
  );
}
