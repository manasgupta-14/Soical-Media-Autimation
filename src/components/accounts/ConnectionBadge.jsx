const STATES = {
  connected: ['Connected', 'bg-good-soft text-good'],
  expired: ['Expired', 'bg-bad-soft text-bad'],
  disconnected: ['Not connected', 'bg-[#f1ecf1] text-muted'],
  not_configured: ['Not configured', 'bg-warn-soft text-warn'],
};

export default function ConnectionBadge({ status }) {
  const [label, tone] = STATES[status];
  return <span className={`rounded-full px-2.5 py-1 text-[13px] leading-none font-medium whitespace-nowrap ${tone}`}>{label}</span>;
}
