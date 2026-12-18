import { zodResolver } from '@hookform/resolvers/zod';
import { CircleCheck, CircleDashed } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import Button from '../components/common/Button.jsx';
import ConfirmDialog from '../components/common/ConfirmDialog.jsx';
import ErrorState from '../components/common/ErrorState.jsx';
import Field from '../components/common/Field.jsx';
import { RowsSkeleton } from '../components/common/Loader.jsx';
import PageHeader from '../components/common/PageHeader.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { changePassword, updateProfile } from '../services/authService.js';
import { getSystem } from '../services/dashboardService.js';
import { clearDemoResults } from '../services/publishingService.js';
import { PRIVACY_OPTIONS, YOUTUBE_CATEGORIES } from '../utils/constants.js';
import { allTimezones, browserTimezone } from '../utils/dates.js';
import { plural } from '../utils/format.js';
import { passwordSchema } from '../utils/schemas.js';

const ZONES = allTimezones();

const Section = ({ title, description, children }) => (
  <section className="grid gap-x-10 gap-y-4 border-t border-line py-8 first:border-0 first:pt-0 lg:grid-cols-[18rem_minmax(0,1fr)]">
    <div><h2 className="font-semibold">{title}</h2><p className="mt-1 text-sm text-muted">{description}</p></div>
    <div className="max-w-2xl">{children}</div>
  </section>
);

function Preferences() {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const start = { name: user.name, ...user.preferences };
  const { register, handleSubmit, reset, formState: { isDirty, isSubmitting, errors } } = useForm({ defaultValues: start });
  const save = async ({ name, timezone, youtubePrivacy, youtubeCategoryId }) => {
    try {
      const next = await updateProfile({ name, preferences: { timezone, youtubePrivacy, youtubeCategoryId } });
      setUser(next);
      reset({ name: next.name, ...next.preferences });
      toast.success('Settings saved');
    } catch (error) {
      toast.error(error.message);
    }
  };
  return (
    <form onSubmit={handleSubmit(save)} className="panel space-y-5 p-5 sm:p-6">
      <Field label="Your name" error={errors.name?.message}><input className="input" {...register('name', { required: 'Enter your name.', maxLength: 100 })} /></Field>
      <Field label="Timezone" hint="Every date and time in SocialFlow is shown in this timezone.">
        <select className="input" {...register('timezone')}><option value="">Same as this browser ({browserTimezone().replaceAll('_', ' ')})</option>{[...new Set([...ZONES, user.preferences.timezone].filter(Boolean))].map((z) => <option key={z} value={z}>{z.replaceAll('_', ' ')}</option>)}</select>
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="New YouTube videos are"><select className="input" {...register('youtubePrivacy')}>{PRIVACY_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></Field>
        <Field label="Usual YouTube category"><select className="input" {...register('youtubeCategoryId')}>{YOUTUBE_CATEGORIES.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></Field>
      </div>
      <div className="flex justify-end"><Button type="submit" disabled={!isDirty} loading={isSubmitting}>Save settings</Button></div>
    </form>
  );
}

function Password() {
  const toast = useToast();
  const { register, handleSubmit, reset, setError, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(passwordSchema), defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' } });
  const save = async ({ currentPassword, newPassword }) => {
    try {
      await changePassword({ currentPassword, newPassword });
      reset();
      toast.success('Password changed. Other devices were signed out.');
    } catch (error) {
      if (error.code === 'WRONG_PASSWORD') setError('currentPassword', { message: error.message });
      else toast.error(error.message);
    }
  };
  const input = (name, label, autoComplete, hint) => <Field label={label} hint={hint} error={errors[name]?.message}><input type="password" autoComplete={autoComplete} className="input" {...register(name)} /></Field>;
  return (
    <form onSubmit={handleSubmit(save)} noValidate className="panel space-y-5 p-5 sm:p-6">
      {input('currentPassword', 'Current password', 'current-password')}
      <div className="grid gap-5 sm:grid-cols-2">{input('newPassword', 'New password', 'new-password', 'At least 10 characters.')}{input('confirmPassword', 'Repeat new password', 'new-password')}</div>
      <div className="flex justify-end"><Button type="submit" loading={isSubmitting}>Change password</Button></div>
    </form>
  );
}

export default function Settings() {
  const { isDemo } = useAuth();
  const toast = useToast();
  const [clearing, setClearing] = useState(false);
  const system = useAsync(() => getSystem(), []);
  useEffect(() => { if (window.location.hash) document.querySelector(window.location.hash)?.scrollIntoView(); }, []);
  return (
    <>
      <PageHeader title="Settings" />
      <div>
      <Section title="Preferences" description="Your name, timezone and YouTube defaults."><Preferences /></Section>
      <Section title="Password" description="Changing it signs out every other device."><Password /></Section>
      <Section title="Setup" description="What this server needs before it can publish for real. These are set in server/.env, never here.">
        <div className="panel overflow-hidden">
          <div className={`px-5 py-4 ${isDemo ? 'hatch bg-warn-soft' : 'bg-good-soft'}`}>
            <p className={`font-bold ${isDemo ? 'text-warn' : 'text-good'}`}>{isDemo ? 'DEMO MODE' : 'Live mode'}</p>
            <p className="text-sm">{isDemo ? 'Publishing is simulated. To send real posts, finish the list below and set PUBLISH_MODE=live.' : 'Publishing sends real posts to your connected accounts.'}</p>
          </div>
          {system.error ? <ErrorState error={system.error} onRetry={system.reload} /> : !system.data ? <RowsSkeleton count={5} /> : (
            <ul className="divide-y divide-line">
              {system.data.checks.map((c) => <li key={c.id} className="flex gap-3 px-5 py-3.5">{c.ok ? <CircleCheck size={20} className="mt-0.5 shrink-0 text-good" aria-label="Ready" /> : <CircleDashed size={20} className="mt-0.5 shrink-0 text-warn" aria-label="Not set up" />}<div className="min-w-0"><p className="font-medium">{c.label}</p><p className="text-sm break-words text-muted">{c.message}</p></div></li>)}
            </ul>
          )}
        </div>
      </Section>
      <Section title="Demo results" description="Removes simulated publications, so you can publish the same media in demo mode again.">
        <div className="panel flex flex-wrap items-center justify-between gap-4 p-5"><p className="text-sm text-muted">Real publications and your media are not affected.</p><Button variant="secondary" onClick={() => setClearing(true)}>Clear demo results</Button></div>
      </Section>
      </div>
      {clearing && <ConfirmDialog title="Clear all demo results?" confirmLabel="Clear demo results" onClose={() => setClearing(false)} onConfirm={async () => { const { deleted } = await clearDemoResults(); toast.success(`${plural(deleted, 'demo result')} cleared`); }}>Every simulated publication is removed from the history. Real ones stay.</ConfirmDialog>}
    </>
  );
}
