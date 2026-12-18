import { Check, Clock, LoaderCircle, Minus, TriangleAlert } from 'lucide-react';
import { PLATFORMS, PLATFORM_NAMES } from '../../utils/constants.js';
import PlatformIcon from './PlatformIcon.jsx';

const STATUS = {
  published: { label: 'Published', icon: Check, tone: 'bg-good-soft text-good' },
  failed: { label: 'Failed', icon: TriangleAlert, tone: 'bg-bad-soft text-bad' },
  processing: { label: 'Publishing', icon: LoaderCircle, tone: 'bg-iris-100 text-iris-600', spin: true },
  pending: { label: 'Pending', icon: Clock, tone: 'bg-iris-50 text-iris-600' },
  none: { label: 'Not published', icon: Minus, tone: 'bg-[#f1ecf1] text-muted' },
};

/** A finished demo gets its own words and pattern, never the green "Published". */
export const describeStatus = (status, isDemo) =>
  isDemo && status === 'published'
    ? { label: 'Demo only', icon: Check, tone: 'hatch bg-warn-soft text-warn' }
    : STATUS[status || 'none'];

export default function StatusBadge({ status, isDemo, className = '' }) {
  const { label, icon: Icon, tone, spin } = describeStatus(status, isDemo);
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[13px] leading-none font-medium whitespace-nowrap ${tone} ${className}`}>
      <Icon size={13} strokeWidth={2.5} className={spin ? 'animate-spin' : ''} aria-hidden />
      {label}
    </span>
  );
}

/** The two lanes shown on every media item: Instagram left, YouTube right, never merged. */
export function PlatformLanes({ publishing, className = '' }) {
  return (
    <div className={`grid grid-cols-2 gap-1 ${className}`}>
      {PLATFORMS.map((platform) => {
        const result = publishing?.[platform];
        const { label, icon: Icon, tone, spin } = describeStatus(result?.status, result?.isDemo);
        return (
          <span key={platform} title={`${PLATFORM_NAMES[platform]}: ${label}`} className={`flex items-center justify-between gap-1 px-2.5 py-1.5 text-xs first:rounded-l-lg last:rounded-r-lg ${tone}`}>
            <PlatformIcon platform={platform} size={14} />
            <span className="sr-only">{PLATFORM_NAMES[platform]}: {label}</span>
            <Icon size={13} strokeWidth={2.5} className={spin ? 'animate-spin' : ''} aria-hidden />
          </span>
        );
      })}
    </div>
  );
}
