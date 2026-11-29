import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import api from '../api.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { Avatar, Icon } from './ui.jsx';

const NAV = [
  { to: '/', label: 'Тойм', icon: 'grid' },
  { to: '/tasks', label: 'Миний даалгавар', icon: 'check', badge: true },
  { to: '/tasks/new', label: 'Шинэ даалгавар', icon: 'plus' },
  { to: '/users', label: 'Хэрэглэгчид', icon: 'users', admin: true },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [total, setTotal] = useState(null);

  useEffect(() => {
    setOpen(false);
    api.get('/tasks/stats').then((r) => setTotal(r.data.total)).catch(() => {});
  }, [pathname]);

  const submit = (e) => {
    e.preventDefault();
    nav(q.trim() ? `/tasks?search=${encodeURIComponent(q.trim())}` : '/tasks');
  };
  const doLogout = () => { logout(); nav('/login'); };

  return (
    <div className="min-h-screen lg:flex">
      {open && <div className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden" onClick={() => setOpen(false)} />}

      <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white/90 p-4 backdrop-blur transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <Link to="/" className="mb-6 flex items-center gap-2 px-2 text-2xl font-bold tracking-tight text-slate-800">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-sm text-white">A</span> Atlas
        </Link>
        <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Хяналтын самбар</p>
        <nav className="flex flex-1 flex-col gap-1">
          {NAV.filter((n) => !n.admin || user.role === 'ADMIN').map((n) => (
            <NavLink key={n.to} to={n.to} end
              className={({ isActive }) => `flex items-center gap-3 rounded-lg border-l-4 px-3 py-2.5 text-sm font-medium transition ${isActive ? 'border-brand bg-brand-soft text-brand' : 'border-transparent text-slate-600 hover:bg-slate-50'}`}>
              <Icon name={n.icon} className="h-4 w-4" />
              <span className="flex-1">{n.label}</span>
              {n.badge && total !== null && <span className="rounded-full bg-brand/10 px-2 text-xs text-brand">{total}</span>}
            </NavLink>
          ))}
        </nav>
        <button onClick={doLogout} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-rose-50 hover:text-rose-600">
          <Icon name="logout" className="h-4 w-4" /> Гарах
        </button>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-slate-200 bg-white/80 px-4 py-3 backdrop-blur lg:px-8">
          <button className="lg:hidden" onClick={() => setOpen(true)} aria-label="Цэс"><Icon name="menu" /></button>
          <form onSubmit={submit} className="relative max-w-sm flex-1">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"><Icon name="search" className="h-4 w-4" /></span>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Даалгавар хайх..." className="input pl-9" />
          </form>
          <div className="ml-auto flex items-center gap-3">
            <Link to="/tasks/new" className="btn-primary hidden sm:inline-flex"><Icon name="plus" className="h-4 w-4" /> Шинэ даалгавар</Link>
            <div className="flex items-center gap-2 border-l border-slate-200 pl-3">
              <Avatar name={user.name} className="h-9 w-9 text-sm" />
              <div className="hidden leading-tight sm:block">
                <p className="text-sm font-semibold">{user.name}</p>
                <p className="text-xs text-slate-500">{user.role === 'ADMIN' ? 'Админ' : 'Хэрэглэгч'}</p>
              </div>
            </div>
          </div>
        </header>
        <main className="p-4 lg:p-8"><Outlet /></main>
      </div>
    </div>
  );
}
