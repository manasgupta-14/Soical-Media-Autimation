import { LoaderCircle } from 'lucide-react';

export const Spinner = ({ size = 20, className = '' }) => <LoaderCircle size={size} className={`animate-spin ${className}`} role="status" aria-label="Loading" />;

export const PageLoader = () => <div className="grid min-h-[60dvh] place-items-center text-wine-600"><Spinner size={30} /></div>;

export const Skeleton = ({ className = '' }) => <div className={`skeleton ${className}`} aria-hidden />;

export function CardGridSkeleton({ count = 8, ratio = 'aspect-[4/3]' }) {
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 2xl:grid-cols-4" role="status" aria-label="Loading">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="panel overflow-hidden">
          <div className={`skeleton rounded-none ${ratio}`} />
          <div className="space-y-2.5 p-4"><Skeleton className="h-4 w-3/4" /><Skeleton className="h-3 w-1/2" /></div>
        </div>
      ))}
    </div>
  );
}

export function RowsSkeleton({ count = 5 }) {
  return (
    <div className="divide-y divide-line" role="status" aria-label="Loading">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="flex items-center gap-4 px-5 py-3.5">
          <Skeleton className="size-11" /><Skeleton className="h-4 w-1/4" /><Skeleton className="ml-auto h-4 w-1/3" />
        </div>
      ))}
    </div>
  );
}
