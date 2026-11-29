import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../api.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { Avatar, ErrorBox, PageHeader, PriorityPill, Spinner, StatusBadge } from '../components/ui.jsx';
import { fmtDate } from '../utils.js';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [error, setError] = useState('');

  const load = () => {
    setError('');
    Promise.all([api.get('/tasks/stats'), api.get('/tasks', { params: { limit: 5 } })])
      .then(([s, t]) => { setStats(s.data); setRecent(t.data.items); })
      .catch((e) => setError(errMsg(e)));
  };
  useEffect(load, []);

  if (error) return <ErrorBox message={error} onRetry={load} />;
  if (!stats) return <Spinner />;

  const cards = [
    { label: 'Нийт даалгавар', value: stats.total, to: '/tasks', cls: 'text-brand bg-blue-50' },
    { label: 'Хийх', value: stats.todo, to: '/tasks?status=TODO', cls: 'text-slate-600 bg-slate-100' },
    { label: 'Явагдаж буй', value: stats.inProgress, to: '/tasks?status=IN_PROGRESS', cls: 'text-amber-600 bg-amber-50' },
    { label: 'Дууссан', value: stats.done, to: '/tasks?status=DONE', cls: 'text-emerald-600 bg-emerald-50' },
    { label: 'Хугацаа хэтэрсэн', value: stats.overdue, to: '/tasks?overdue=true', cls: 'text-rose-600 bg-rose-50' },
  ];
  const pct = (n) => (stats.total ? (n / stats.total) * 100 : 0);

  return (
    <>
      <PageHeader title="Тойм" subtitle={user.role === 'ADMIN' ? 'Бүх даалгаврын статистик' : 'Таны даалгаврын статистик'} />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {cards.map((c) => (
          <Link key={c.label} to={c.to} className="card p-5 transition hover:shadow-md">
            <p className="text-sm text-slate-500">{c.label}</p>
            <p className={`mt-3 inline-block rounded-xl px-3 py-1 text-3xl font-semibold ${c.cls}`}>{c.value}</p>
          </Link>
        ))}
      </div>

      <div className="card mt-6 p-5">
        <h2 className="mb-3 font-semibold">Гүйцэтгэлийн хуваарилалт</h2>
        <div className="flex h-3 overflow-hidden rounded-full bg-slate-100">
          <div className="bg-slate-400" style={{ width: `${pct(stats.todo)}%` }} />
          <div className="bg-amber-400" style={{ width: `${pct(stats.inProgress)}%` }} />
          <div className="bg-emerald-500" style={{ width: `${pct(stats.done)}%` }} />
        </div>
        <p className="mt-2 text-sm text-slate-500">Дууссан: {Math.round(pct(stats.done))}%</p>
      </div>

      <div className="card mt-6 overflow-hidden">
        <div className="flex items-center justify-between p-5">
          <h2 className="font-semibold">Сүүлийн даалгаврууд</h2>
          <Link to="/tasks" className="text-sm font-medium text-brand hover:underline">Бүгдийг харах</Link>
        </div>
        {recent.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500">Даалгавар байхгүй байна.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {recent.map((t) => (
              <li key={t.id}>
                <Link to={`/tasks/${t.id}`} className="flex flex-wrap items-center gap-4 px-5 py-3 hover:bg-slate-50">
                  <span className="min-w-0 flex-1 truncate font-medium">{t.title}</span>
                  <span className="flex items-center gap-2 text-sm text-slate-500"><Avatar name={t.assignee?.name} />{t.assignee?.name || '—'}</span>
                  <span className="w-24 text-sm text-slate-500">{fmtDate(t.dueDate)}</span>
                  <StatusBadge task={t} />
                  <PriorityPill value={t.priority} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
