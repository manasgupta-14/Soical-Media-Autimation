import { useAuth } from '../../context/AuthContext.jsx';
import { shiftDay, today } from '../../utils/dates.js';

const PRESETS = [['all', 'All time'], ['1', 'Today'], ['7', 'Last 7 days'], ['30', 'Last 30 days'], ['custom', 'Choose dates']];

export const EMPTY_RANGE = { preset: 'all', from: '', to: '' };

/** Value: { preset, from, to } with yyyy-mm-dd days in the administrator's timezone. */
export default function DateRangeFilter({ value, onChange }) {
  const { timezone } = useAuth();
  const choose = (preset) => {
    const now = today(timezone);
    if (preset === 'all') onChange(EMPTY_RANGE);
    else if (preset === 'custom') onChange({ ...value, preset });
    else onChange({ preset, from: shiftDay(now, 1 - Number(preset)), to: now });
  };
  return (
    <div className="flex flex-wrap items-center gap-2">
      <select className="input w-auto" value={value.preset} onChange={(e) => choose(e.target.value)} aria-label="Date range">
        {PRESETS.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
      </select>
      {value.preset === 'custom' && (
        <>
          <input type="date" className="input w-auto" aria-label="From" value={value.from} max={value.to || undefined} onChange={(e) => onChange({ ...value, from: e.target.value })} />
          <span className="text-sm text-muted">to</span>
          <input type="date" className="input w-auto" aria-label="To" value={value.to} min={value.from || undefined} onChange={(e) => onChange({ ...value, to: e.target.value })} />
        </>
      )}
    </div>
  );
}
