import { LogOut } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import logo from '../../assets/logo.svg';
import { useAuth } from '../../context/AuthContext.jsx';
import { NAVIGATION } from './navigation.js';

const ITEM = 'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[15px] transition-colors';

/** Used as the fixed desktop sidebar and inside the mobile drawer. */
export default function Sidebar({ onNavigate }) {
  const { signOut } = useAuth();
  return (
    <div className="flex h-full flex-col overflow-y-auto bg-wine-900 px-3 py-5 text-wine-100">
      <Link to="/" onClick={onNavigate} className="mb-7 flex items-center gap-2.5 px-3 text-lg font-semibold tracking-tight text-white">
        <img src={logo} alt="" className="size-8 rounded-lg ring-1 ring-white/15" />SocialFlow
      </Link>
      <nav aria-label="Main" className="flex-1 space-y-0.5">
        {NAVIGATION.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} onClick={onNavigate} className={({ isActive }) => `${ITEM} ${isActive ? 'bg-white font-semibold text-wine-800' : 'text-wine-100/85 hover:bg-white/10 hover:text-white'}`}>
            <Icon size={19} strokeWidth={1.9} aria-hidden />{label}
          </NavLink>
        ))}
      </nav>
      <button type="button" onClick={signOut} className={`${ITEM} mt-4 text-wine-100/85 hover:bg-white/10 hover:text-white`}>
        <LogOut size={19} strokeWidth={1.9} aria-hidden />Logout
      </button>
    </div>
  );
}
