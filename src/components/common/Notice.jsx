import { CircleX, Info, TriangleAlert } from 'lucide-react';

const TONES = {
  info: [Info, 'bg-iris-50 text-iris-600'],
  warning: [TriangleAlert, 'bg-warn-soft text-warn'],
  error: [CircleX, 'bg-bad-soft text-bad'],
};

export default function Notice({ tone = 'info', title, children, action, className = '' }) {
  const [Icon, colors] = TONES[tone];
  return (
    <div className={`flex gap-3 rounded-xl p-3.5 ${colors} ${className}`} role={tone === 'error' ? 'alert' : undefined}>
      <Icon size={19} className="mt-px shrink-0" aria-hidden />
      <div className="min-w-0 flex-1 text-sm">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className="break-words text-ink/80">{children}</div>}
      </div>
      {action}
    </div>
  );
}
