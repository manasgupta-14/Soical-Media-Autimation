import { ChevronDown, LogOut, Menu, Settings, Upload } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import Button, { IconButton } from '../common/Button.jsx';
import SearchBar from '../common/SearchBar.jsx';

function ModeLabel() {
  const { isDemo } = useAuth();
  return isDemo ? (
    <Link to="/settings" title="Publishing is simulated. Nothing is posted." className="hatch rounded-md border border-warn/40 bg-warn-soft px-2.5 py-1 text-[13px] font-bold whitespace-nowrap text-warn">DEMO MODE</Link>
  ) : (
    <span title="Publishing sends real posts." className="flex items-center gap-2 rounded-md bg-good-soft px-2.5 py-1 text-[13px] font-semibold whitespace-nowrap text-good">
      <span className="size-2 rounded-full bg-good" />Live
    </span>
  );
}

function UserMenu() {
  const { user, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => (e.type === 'keydown' ? e.key === 'Escape' : !ref.current?.contains(e.target)) && setOpen(false);
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', close); };
  }, [open]);
  const item = 'flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left hover:bg-wine-50';
  return (
    <div className="relative" ref={ref}>
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Account menu" className="flex items-center gap-1.5 rounded-full p-0.5 hover:bg-wine-50 sm:pr-2">
        <span className="grid size-9 place-items-center rounded-full bg-iris-100 font-semibold text-iris-600">{user.name.charAt(0).toUpperCase()}</span>
        <ChevronDown size={16} className={`hidden text-muted transition-transform sm:block ${open ? 'rotate-180' : ''}`} aria-hidden />
      </button>
      {open && (
        <div className="absolute right-0 z-40 mt-2 w-60 animate-rise rounded-xl border border-line bg-white p-1.5 shadow-float">
          <div className="border-b border-line px-3 pt-1.5 pb-2.5"><p className="truncate font-medium">{user.name}</p><p className="truncate text-sm text-muted">{user.email}</p></div>
          <Link to="/settings" onClick={() => setOpen(false)} className={`${item} mt-1.5`}><Settings size={17} aria-hidden />Settings</Link>
          <button type="button" onClick={signOut} className={item}><LogOut size={17} aria-hidden />Logout</button>
        </div>
      )}
    </div>
  );
}

export default function Header({ onMenu }) {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const submit = (event) => {
    event.preventDefault();
    if (!search.trim()) return;
    navigate(`/media?search=${encodeURIComponent(search.trim())}`);
    setSearch('');
  };
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-white px-4 sm:px-6 lg:px-8">
      <IconButton icon={Menu} label="Open menu" onClick={onMenu} className="-ml-1.5 lg:hidden" size={21} />
      <form onSubmit={submit} className="hidden max-w-sm flex-1 md:block"><SearchBar value={search} onChange={setSearch} placeholder="Find media by name" /></form>
      <div className="ml-auto flex items-center gap-2.5 sm:gap-3">
        <ModeLabel />
        <Button to="/upload" variant="secondary" icon={Upload} className="max-sm:hidden">Upload</Button>
        <UserMenu />
      </div>
    </header>
  );
}
