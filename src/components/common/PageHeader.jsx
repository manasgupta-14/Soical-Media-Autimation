import { useEffect } from 'react';

export default function PageHeader({ title, description, children }) {
  useEffect(() => { document.title = `${title} | SocialFlow`; }, [title]);
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div className="min-w-0">
        <h1 className="text-2xl leading-tight font-semibold tracking-tight break-words sm:text-[28px]">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-muted">{description}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}
