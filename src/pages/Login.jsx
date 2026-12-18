import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Navigate, useLocation } from 'react-router-dom';
import logo from '../assets/logo.svg';
import Button from '../components/common/Button.jsx';
import Field from '../components/common/Field.jsx';
import { PageLoader } from '../components/common/Loader.jsx';
import Notice from '../components/common/Notice.jsx';
import PlatformIcon from '../components/common/PlatformIcon.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { loginSchema } from '../utils/schemas.js';

/** The product's one idea, drawn: every item has an Instagram lane and a YouTube lane. */
function Lanes() {
  const rows = [['done', 'done'], ['done', 'none'], ['done', 'busy'], ['busy', 'wait'], ['wait', 'wait']];
  const fill = { done: 'bg-wine-300', busy: 'bg-iris-300 animate-pulse', wait: 'bg-white/12', none: 'border border-dashed border-white/30' };
  return (
    <div className="w-full max-w-md" aria-hidden>
      <div className="mb-3 grid grid-cols-[3.5rem_1fr_1fr] gap-3 text-wine-200"><span /><PlatformIcon platform="instagram" size={22} /><PlatformIcon platform="youtube" size={22} /></div>
      <div className="space-y-3">
        {rows.map((lanes, index) => (
          <div key={index} className="grid grid-cols-[3.5rem_1fr_1fr] gap-3">
            <span className="h-11 rounded-lg bg-white/8" />
            {lanes.map((state, lane) => <span key={lane} className={`h-11 rounded-lg ${fill[state]}`} />)}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Login() {
  const { user, status, signIn } = useAuth();
  const { state } = useLocation();
  const [visible, setVisible] = useState(false);
  const [failure, setFailure] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '' } });
  useEffect(() => { document.title = 'Sign in | SocialFlow'; }, []);

  if (status === 'loading') return <PageLoader />;
  if (user) return <Navigate to={state?.from || '/'} replace />;

  const submit = async (values) => {
    setFailure('');
    try {
      await signIn(values);
    } catch (error) {
      setFailure(error.message);
    }
  };
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <main className="flex items-center justify-center bg-white px-6 py-12">
        <div className="w-full max-w-sm">
          <p className="mb-10 flex items-center gap-2.5 text-lg font-semibold tracking-tight"><img src={logo} alt="" className="size-9 rounded-lg" />SocialFlow</p>
          <h1 className="text-3xl font-semibold tracking-tight">Sign in</h1>
          <p className="mt-1.5 text-muted">Use your administrator account.</p>
          <form onSubmit={handleSubmit(submit)} noValidate className="mt-8 space-y-5">
            {failure && <Notice tone="error">{failure}</Notice>}
            <Field label="Email" error={errors.email?.message}><input type="email" autoComplete="username" autoFocus className="input h-11" {...register('email')} /></Field>
            <div className="relative">
              <Field label="Password" error={errors.password?.message}><input type={visible ? 'text' : 'password'} autoComplete="current-password" className="input h-11 pr-11" {...register('password')} /></Field>
              <button type="button" onClick={() => setVisible(!visible)} aria-label={visible ? 'Hide password' : 'Show password'} className="absolute top-[34px] right-2 rounded p-1.5 text-muted hover:text-ink">{visible ? <EyeOff size={18} /> : <Eye size={18} />}</button>
            </div>
            <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>Sign in</Button>
          </form>
        </div>
      </main>
      <aside className="hidden flex-col justify-center gap-12 bg-wine-900 px-12 text-white lg:flex xl:px-20">
        <Lanes />
        <p className="max-w-md text-2xl leading-snug font-medium tracking-tight text-wine-100">Upload once, then publish to Instagram and YouTube from one place.</p>
      </aside>
    </div>
  );
}
