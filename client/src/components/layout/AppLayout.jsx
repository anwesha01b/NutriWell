import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ChefHat,
  ShoppingBasket,
  LineChart,
  UserRound,
  LogOut,
  Menu,
  X,
  Wallet,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Logo } from '../ui';
import { DIET_LABELS, inr } from '../../utils/format';

const NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/planner', label: 'Meal Planner', icon: ChefHat },
  { to: '/grocery', label: 'Grocery', icon: ShoppingBasket },
  { to: '/nutrition', label: 'Nutrition', icon: LineChart },
  { to: '/profile', label: 'Profile', icon: UserRound },
];

const TITLES = {
  '/': 'Dashboard',
  '/planner': 'Meal Planner',
  '/grocery': 'Grocery Comparison',
  '/nutrition': 'Nutrition Analytics',
  '/profile': 'Profile & Preferences',
};

function Sidebar({ onNavigate }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const p = user?.preferences || {};

  return (
    <div className="flex h-full flex-col bg-forest-800 text-sage-200">
      <div className="px-5 h-16 flex items-center">
        <Logo light />
      </div>

      <nav className="flex-1 px-3 py-2 space-y-0.5" aria-label="Main">
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-md px-3 h-10 text-[14px] font-medium transition-colors ${
                isActive ? 'bg-white/10 text-white' : 'text-sage-300 hover:text-white hover:bg-white/5'
              }`
            }
          >
            <Icon className="size-[18px]" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="mx-3 mb-3 rounded-md border border-white/10 px-3.5 py-3">
        <div className="flex items-center gap-2 text-[12px] uppercase tracking-wide text-sage-300">
          <Wallet className="size-3.5" /> Daily targets
        </div>
        <dl className="mt-2 grid grid-cols-3 gap-2 text-white">
          <div>
            <dt className="text-[11px] text-sage-300">Budget</dt>
            <dd className="text-[13px] font-semibold">{inr(p.dailyBudget)}</dd>
          </div>
          <div>
            <dt className="text-[11px] text-sage-300">Calories</dt>
            <dd className="text-[13px] font-semibold">{p.calorieTarget}</dd>
          </div>
          <div>
            <dt className="text-[11px] text-sage-300">Protein</dt>
            <dd className="text-[13px] font-semibold">{p.proteinTarget} g</dd>
          </div>
        </dl>
      </div>

      <div className="border-t border-white/10 px-3 py-3 flex items-center gap-3">
        <div className="size-9 rounded-full bg-sage-200 text-forest-800 flex items-center justify-center font-semibold">
          {user?.name?.[0]?.toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-medium text-white truncate">{user?.name}</p>
          <p className="text-[12px] text-sage-300 truncate">{DIET_LABELS[p.diet]}</p>
        </div>
        <button
          onClick={() => {
            logout();
            navigate('/login');
          }}
          className="p-2 rounded-md text-sage-300 hover:text-white hover:bg-white/10"
          aria-label="Log out"
          title="Log out"
        >
          <LogOut className="size-4" />
        </button>
      </div>
    </div>
  );
}

export default function AppLayout() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const { user } = useAuth();

  useEffect(() => setOpen(false), [pathname]);

  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <div className="min-h-screen">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block fixed inset-y-0 left-0 w-64">
        <Sidebar />
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="lg:hidden fixed inset-0 z-40">
          <div className="absolute inset-0 bg-ink/40" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-64 shadow-xl">
            <Sidebar onNavigate={() => setOpen(false)} />
            <button
              className="absolute top-4 -right-11 size-9 rounded-md bg-white flex items-center justify-center"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
            >
              <X className="size-4" />
            </button>
          </aside>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 h-16 bg-canvas/90 backdrop-blur border-b border-line">
          <div className="h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-3">
            <button className="lg:hidden btn-ghost px-2" onClick={() => setOpen(true)} aria-label="Open menu">
              <Menu className="size-5" />
            </button>
            <div className="lg:hidden">
              <Logo compact />
            </div>
            <p className="font-semibold text-[15px] hidden sm:block">{TITLES[pathname] || ''}</p>
            <div className="ml-auto flex items-center gap-3 text-[13px] text-muted">
              <span className="hidden md:inline">{today}</span>
              <span className="hidden md:inline h-4 w-px bg-line" />
              <span>
                Hi, <span className="text-ink font-medium">{user?.name?.split(' ')[0]}</span>
              </span>
            </div>
          </div>
        </header>
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
