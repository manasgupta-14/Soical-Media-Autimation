import { useAuth } from '../../context/AuthContext.jsx';
import { PLATFORMS, PLATFORM_NAMES, PRIVACY_OPTIONS, YOUTUBE_CATEGORIES } from '../../utils/constants.js';
import Field, { Checkbox } from '../common/Field.jsx';
import PlatformIcon from '../common/PlatformIcon.jsx';

export function PlatformPicker({ value, onChange, disabled = {} }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {PLATFORMS.map((platform) => {
        const on = value.includes(platform);
        const blocked = disabled[platform];
        return (
          <label key={platform} className={`flex items-start gap-3 rounded-xl border p-4 transition-colors ${blocked ? 'cursor-not-allowed border-line bg-canvas text-muted' : on ? 'cursor-pointer border-wine-600 bg-wine-50' : 'cursor-pointer border-line hover:border-wine-300'}`}>
            <input type="checkbox" className="check mt-0.5" checked={on} disabled={Boolean(blocked)} onChange={() => onChange(on ? value.filter((p) => p !== platform) : [...value, platform])} />
            <span className="min-w-0">
              <span className="flex items-center gap-2 font-semibold"><PlatformIcon platform={platform} size={18} />{PLATFORM_NAMES[platform]}</span>
              {blocked && <span className="mt-1 block text-sm">{blocked}</span>}
            </span>
          </label>
        );
      })}
    </div>
  );
}

export const defaultYoutubeOptions = (user) => ({
  privacyStatus: user.preferences.youtubePrivacy,
  categoryId: user.preferences.youtubeCategoryId,
  madeForKids: false,
});

export function YoutubeOptions({ value, onChange }) {
  const patch = (changes) => onChange({ ...value, ...changes });
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Who can watch">
          <select className="input" value={value.privacyStatus} onChange={(e) => patch({ privacyStatus: e.target.value })}>
            {PRIVACY_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </Field>
        <Field label="Category">
          <select className="input" value={value.categoryId} onChange={(e) => patch({ categoryId: e.target.value })}>
            {YOUTUBE_CATEGORIES.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
          </select>
        </Field>
      </div>
      <Checkbox label="Made for kids" hint="YouTube requires this answer. Choose it if children are the intended audience." checked={value.madeForKids} onChange={(madeForKids) => patch({ madeForKids })} />
    </div>
  );
}

/** Only exists in demo mode. Lets the administrator see how failure and retry behave. */
export function DemoFailureOptions({ platforms, value, onChange }) {
  const { isDemo } = useAuth();
  if (!isDemo || !platforms.length) return null;
  return (
    <fieldset className="hatch rounded-xl border border-warn/30 bg-warn-soft/60 p-4">
      <legend className="sr-only">Demo options</legend>
      <p className="text-sm font-bold text-warn">DEMO MODE</p>
      <p className="mt-0.5 text-sm">Nothing will be posted. To try out retry, make a platform fail on purpose:</p>
      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
        {platforms.map((p) => (
          <Checkbox key={p} label={`Fail ${PLATFORM_NAMES[p]}`} checked={value.includes(p)} onChange={(on) => onChange(on ? [...value, p] : value.filter((v) => v !== p))} />
        ))}
      </div>
    </fieldset>
  );
}
