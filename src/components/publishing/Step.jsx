/** Publishing really is a sequence, so its parts are numbered. */
export default function Step({ number, title, action, children }) {
  return (
    <section className="panel p-5 sm:p-6">
      <div className="mb-4 flex items-center gap-3">
        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-wine-100 text-sm font-semibold text-wine-700 tabular-nums">{number}</span>
        <h2 className="flex-1 font-semibold">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
