import { LoaderCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

const VARIANTS = {
  primary: 'bg-wine-600 text-white hover:bg-wine-700 active:bg-wine-800',
  secondary: 'border border-[#d6ccd5] bg-white text-ink hover:border-[#bcaebb] hover:bg-canvas',
  ghost: 'text-muted hover:bg-wine-50 hover:text-wine-700',
  danger: 'bg-bad text-white hover:bg-[#931d17]',
  dangerGhost: 'text-bad hover:bg-bad-soft',
};
const SIZES = { sm: 'h-8 gap-1.5 px-3 text-sm', md: 'h-10 gap-2 px-4', lg: 'h-12 gap-2 px-6 text-base' };

export default function Button({ variant = 'primary', size = 'md', icon: Icon, loading, to, href, className = '', children, disabled, ...rest }) {
  const classes = `inline-flex shrink-0 items-center justify-center rounded-lg font-medium whitespace-nowrap transition-colors disabled:opacity-50 ${VARIANTS[variant]} ${SIZES[size]} ${className}`;
  const content = (
    <>
      {loading ? <LoaderCircle size={17} className="animate-spin" aria-hidden /> : Icon && <Icon size={17} aria-hidden />}
      {children}
    </>
  );
  if (to) return <Link to={to} className={classes} {...rest}>{content}</Link>;
  if (href) return <a href={href} target="_blank" rel="noopener noreferrer" className={classes} {...rest}>{content}</a>;
  return <button type="button" className={classes} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>{content}</button>;
}

/** Square button with only an icon. The label is required because it is all a screen reader gets. */
export function IconButton({ icon: Icon, label, active, className = '', size = 18, ...rest }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`grid size-9 shrink-0 place-items-center rounded-lg transition-colors disabled:opacity-40 ${active ? 'bg-wine-100 text-wine-700' : 'text-muted hover:bg-wine-50 hover:text-wine-700'} ${className}`}
      {...rest}
    >
      <Icon size={size} aria-hidden />
    </button>
  );
}
