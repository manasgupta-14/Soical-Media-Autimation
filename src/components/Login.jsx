import { useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Lock, User, Eye, EyeOff, Loader2, ShieldCheck, ArrowRight } from 'lucide-react';

export default function Login({ api, onSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    try { await axios.post(`${api}/api/auth/login`, { username, password }); onSuccess(); }
    catch (err) { setError(err.response?.data?.error || 'Cannot reach the server'); }
    setBusy(false);
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4">
      <div className="mesh" />
      <div className="orb -left-10 top-10 h-72 w-72 bg-primary" /><div className="orb bottom-0 right-0 h-80 w-80 bg-accent" style={{ animationDelay: '3s' }} />
      <motion.form onSubmit={submit} initial={{ opacity: 0, y: 30, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.6, ease: 'easeOut' }}
        className="glass relative w-full max-w-md rounded-3xl p-8 shadow-[0_20px_60px_rgb(var(--primary)/0.15)]">
        <motion.div animate={{ y: [0, -6, 0] }} transition={{ repeat: Infinity, duration: 3 }}
          className="grad mx-auto flex h-16 w-16 items-center justify-center rounded-2xl text-white shadow-lg shadow-primary/30"><ShieldCheck size={30} /></motion.div>
        <h1 className="grad-text mt-5 text-center text-3xl font-bold">Social Publisher</h1>
        <p className="mt-1 text-center text-sm text-muted">Private dashboard. Sign in to continue.</p>

        <label className="mt-7 block text-sm font-medium">Username
          <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-line bg-surface px-3 transition focus-within:border-primary focus-within:ring-glow">
            <User size={17} className="text-muted" />
            <input value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" autoFocus required className="w-full bg-transparent py-3 outline-none" /></div></label>

        <label className="mt-4 block text-sm font-medium">Password
          <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-line bg-surface px-3 transition focus-within:border-primary focus-within:ring-glow">
            <Lock size={17} className="text-muted" />
            <input type={show ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required className="w-full bg-transparent py-3 outline-none" />
            <button type="button" onClick={() => setShow(!show)} className="text-muted hover:text-primary">{show ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label>

        {error && <motion.p initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} className="mt-4 rounded-xl border border-danger/30 bg-danger/5 p-3 text-sm text-danger">{error}</motion.p>}

        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} disabled={busy}
          className="grad shimmer mt-6 flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 font-semibold text-white shadow-lg shadow-primary/30 disabled:opacity-70">
          {busy ? <Loader2 size={18} className="animate-spin" /> : <>Sign in <ArrowRight size={18} /></>}</motion.button>
      </motion.form>
    </div>
  );
}
