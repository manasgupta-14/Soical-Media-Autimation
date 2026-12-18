import { Skeleton } from '../common/Loader.jsx';

/** A headline number with the two numbers that explain it. */
export default function StatGroup({ title, note, loading, items }) {
  return (
    <section className="panel p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3"><h2 className="font-semibold">{title}</h2>{note}</div>
      <dl className="mt-4 grid grid-cols-3 divide-x divide-line">
        {items.map(({ label, value, hint, tone = 'text-ink' }, index) => (
          <div key={label} className={`flex flex-col ${index ? 'pl-3 sm:pl-5' : 'pr-3'}`} title={hint}>
            <dt className="order-2 mt-1 text-sm leading-snug text-muted">{label}</dt>
            <dd className={`text-3xl leading-none font-semibold tracking-tight tabular-nums sm:text-4xl ${tone}`}>{loading ? <Skeleton className="h-9 w-14" /> : value.toLocaleString()}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
