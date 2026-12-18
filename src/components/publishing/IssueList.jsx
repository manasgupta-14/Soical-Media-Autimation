import { CircleX, Copy, Info, TriangleAlert } from 'lucide-react';

const LEVELS = {
  error: [CircleX, 'text-bad'],
  duplicate: [Copy, 'text-bad'],
  warning: [TriangleAlert, 'text-warn'],
  info: [Info, 'text-iris-600'],
};

export default function IssueList({ issues }) {
  if (!issues?.length) return null;
  return (
    <ul className="space-y-1.5 text-sm">
      {issues.map((issue) => {
        const [Icon, tone] = LEVELS[issue.level];
        return <li key={issue.code} className="flex gap-2"><Icon size={16} className={`mt-0.5 shrink-0 ${tone}`} aria-hidden />{issue.message}</li>;
      })}
    </ul>
  );
}
export const blocks = (issues = []) => issues.some((i) => i.level === 'error' || i.level === 'duplicate');
