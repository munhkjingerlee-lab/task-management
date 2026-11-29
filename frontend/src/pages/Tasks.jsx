import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import api, { errMsg } from '../api.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { useToast } from '../components/Toast.jsx';
import { Avatar, ConfirmModal, ErrorBox, Icon, PageHeader, Pagination, PriorityPill, Spinner, StatusBadge } from '../components/ui.jsx';
import { fmtDate } from '../utils.js';

const SORTS = [
  ['createdAt', 'Үүсгэсэн огноо'],
  ['dueDate', 'Дуусах хугацаа'],
  ['title', 'Нэр'],
  ['priority', 'Priority'],
  ['status', 'Төлөв'],
];

export default function Tasks() {
  const { user } = useAuth();
  const toast = useToast();
  const nav = useNavigate();
  const [sp, setSp] = useSearchParams();
  const [data, setData] = useState({ items: [], total: 0, totalPages: 1 });
  const [stats, setStats] = useState(null);
  const [assignees, setAssignees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [menuId, setMenuId] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [searchText, setSearchText] = useState(sp.get('search') || '');

  const get = (k) => sp.get(k) || '';
  const page = Number(get('page') || 1);
  const limit = Number(get('limit') || 10);

  const setParam = (changes) => {
    const n = new URLSearchParams(sp);
    Object.entries(changes).forEach(([k, v]) => (v ? n.set(k, v) : n.delete(k)));
    if (!('page' in changes)) n.delete('page');
    setSp(n);
  };

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit, sortBy: get('sortBy') || 'createdAt', order: get('order') || 'DESC' };
      ['search', 'status', 'priority', 'assignedTo', 'overdue'].forEach((k) => get(k) && (params[k] = get(k)));
      const [t, s] = await Promise.all([api.get('/tasks', { params }), api.get('/tasks/stats')]);
      setData(t.data);
      setStats(s.data);
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setLoading(false);
    }
  }, [sp]); // eslint-disable-line

  useEffect(() => { load(); }, [load]);
  useEffect(() => { api.get('/users/assignees').then((r) => setAssignees(r.data)).catch(() => {}); }, []);

  // Хайлтыг 400ms хүлээж илгээнэ; header-ийн хайлтаас ирсэн утгыг синк хийнэ
  useEffect(() => setSearchText(get('search')), [sp.get('search')]); // eslint-disable-line
  useEffect(() => {
    if (searchText === get('search')) return;
    const id = setTimeout(() => setParam({ search: searchText.trim() }), 400);
    return () => clearTimeout(id);
  }, [searchText]); // eslint-disable-line

  const remove = async () => {
    setDeleting(true);
    try {
      await api.delete(`/tasks/${toDelete.id}`);
      toast('Даалгавар устгагдлаа');
      setToDelete(null);
      if (data.items.length === 1 && page > 1) setParam({ page: String(page - 1) });
      else load();
    } catch (e) {
      toast(errMsg(e), 'error');
    } finally {
      setDeleting(false);
    }
  };

  const hasFilter = ['search', 'status', 'priority', 'assignedTo', 'overdue'].some(get);
  const isOwner = (t) => user.role === 'ADMIN' || t.createdBy === user.id;

  const cards = stats && [
    { key: 'TODO', label: 'Хийх', value: stats.todo, active: get('status') === 'TODO', on: () => setParam({ status: 'TODO', overdue: '' }) },
    { key: 'IN_PROGRESS', label: 'Явагдаж буй', value: stats.inProgress, active: get('status') === 'IN_PROGRESS', on: () => setParam({ status: 'IN_PROGRESS', overdue: '' }) },
    { key: 'DONE', label: 'Дууссан', value: stats.done, active: get('status') === 'DONE', on: () => setParam({ status: 'DONE', overdue: '' }) },
    { key: 'OVERDUE', label: 'Хугацаа хэтэрсэн', value: stats.overdue, active: get('overdue') === 'true', on: () => setParam({ overdue: 'true', status: '' }) },
  ];

  return (
    <>
      <PageHeader title="Миний даалгавар" subtitle={user.role === 'ADMIN' ? 'Бүх даалгавар' : 'Таны үүсгэсэн болон танд хуваарилагдсан'}>
        <Link to="/tasks/new" className="btn-primary"><Icon name="plus" className="h-4 w-4" /> Шинэ даалгавар</Link>
      </PageHeader>

      {/* Төлөвийн картууд */}
      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards?.map((c) => (
          <button key={c.key} onClick={() => (c.active ? setParam({ status: '', overdue: '' }) : c.on())}
            className={`flex items-center justify-between rounded-xl border bg-white px-4 py-3 text-left transition hover:shadow-sm ${c.active ? 'border-brand ring-2 ring-blue-100' : 'border-slate-300'}`}>
            <span className="text-sm text-slate-600">{c.label}</span>
            <span className="text-lg font-semibold">{c.value}</span>
          </button>
        ))}
      </div>

      {/* Шүүлтүүр */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <select className="input !w-auto" value={get('status')} onChange={(e) => setParam({ status: e.target.value, overdue: '' })}>
          <option value="">Бүх төлөв</option>
          <option value="TODO">Хийх</option>
          <option value="IN_PROGRESS">Явагдаж буй</option>
          <option value="DONE">Дууссан</option>
        </select>
        <select className="input !w-auto" value={get('priority')} onChange={(e) => setParam({ priority: e.target.value })}>
          <option value="">Бүх priority</option>
          <option value="HIGH">Өндөр</option>
          <option value="MEDIUM">Дунд</option>
          <option value="LOW">Бага</option>
        </select>
        <select className="input !w-auto" value={get('assignedTo')} onChange={(e) => setParam({ assignedTo: e.target.value })}>
          <option value="">Бүх хариуцагч</option>
          {assignees.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
        </select>
        <select className="input !w-auto" value={get('sortBy') || 'createdAt'} onChange={(e) => setParam({ sortBy: e.target.value === 'createdAt' ? '' : e.target.value })}>
          {SORTS.map(([v, l]) => <option key={v} value={v}>Эрэмбэ: {l}</option>)}
        </select>
        <button className="btn-ghost" onClick={() => setParam({ order: get('order') === 'ASC' ? '' : 'ASC' })}>
          {get('order') === 'ASC' ? '↑ Өсөх' : '↓ Буурах'}
        </button>
        <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"><Icon name="search" className="h-4 w-4" /></span>
          <input className="input pl-9" placeholder="Даалгаврын нэрээр хайх" value={searchText} onChange={(e) => setSearchText(e.target.value)} />
        </div>
        {hasFilter && <button className="text-sm font-medium text-brand hover:underline" onClick={() => { setSearchText(''); setSp({}); }}>Цэвэрлэх</button>}
      </div>

      {error ? <ErrorBox message={error} onRetry={load} /> : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead>
                <tr className="bg-slate-100/80 text-left text-xs font-semibold text-slate-600">
                  <th className="px-5 py-3">Даалгаврын нэр</th>
                  <th className="px-3 py-3">Хариуцагч</th>
                  <th className="px-3 py-3">Дуусах хугацаа</th>
                  <th className="px-3 py-3">Төлөв</th>
                  <th className="px-3 py-3">Priority</th>
                  <th className="w-12 px-3 py-3" />
                </tr>
              </thead>
              <tbody className={loading ? 'opacity-50' : ''}>
                {data.items.map((t) => (
                  <tr key={t.id} className="border-t border-slate-100 hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <Link to={`/tasks/${t.id}`} className="font-medium hover:text-brand">{t.title}</Link>
                      <p className="text-xs text-slate-400">Үүсгэсэн: {fmtDate(t.createdAt)}</p>
                    </td>
                    <td className="px-3 py-3.5">
                      <span className="flex items-center gap-2"><Avatar name={t.assignee?.name} />{t.assignee?.name || <span className="text-slate-400">Хуваарилаагүй</span>}</span>
                    </td>
                    <td className="px-3 py-3.5 text-slate-600">{fmtDate(t.dueDate)}</td>
                    <td className="px-3 py-3.5"><StatusBadge task={t} /></td>
                    <td className="px-3 py-3.5"><PriorityPill value={t.priority} /></td>
                    <td className="relative px-3 py-3.5 text-right">
                      <button className="rounded-md p-1 text-slate-500 hover:bg-slate-100" aria-label="Үйлдэл" onClick={() => setMenuId(menuId === t.id ? null : t.id)}>
                        <Icon name="dots" className="h-5 w-5" />
                      </button>
                      {menuId === t.id && (
                        <>
                          <div className="fixed inset-0 z-10" onClick={() => setMenuId(null)} />
                          <div className="absolute right-10 top-1/2 z-20 flex -translate-y-1/2 items-center gap-1 rounded-lg bg-white p-1 text-xs font-medium shadow-lg ring-1 ring-slate-200">
                            <button className="rounded px-2.5 py-1.5 hover:bg-slate-100" onClick={() => nav(`/tasks/${t.id}`)}>Харах</button>
                            {isOwner(t) && <button className="rounded px-2.5 py-1.5 hover:bg-slate-100" onClick={() => nav(`/tasks/${t.id}/edit`)}>Засах</button>}
                            {isOwner(t) && <button className="rounded px-2.5 py-1.5 text-rose-600 hover:bg-rose-50" onClick={() => { setMenuId(null); setToDelete(t); }}>Устгах</button>}
                          </div>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {loading && data.items.length === 0 && <Spinner />}
            {!loading && data.items.length === 0 && (
              <p className="py-14 text-center text-sm text-slate-500">{hasFilter ? 'Шүүлтүүрт тохирох даалгавар олдсонгүй.' : 'Даалгавар байхгүй байна.'}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-3">
            <Pagination page={page} totalPages={data.totalPages} onChange={(p) => setParam({ page: String(p) })} />
            <div className="flex items-center gap-3 text-xs text-slate-500">
              <span>Нийт {data.total} өгөгдөл</span>
              <select className="input !w-auto !py-1" value={limit} onChange={(e) => setParam({ limit: e.target.value === '10' ? '' : e.target.value })}>
                {[5, 10, 20, 50].map((n) => <option key={n} value={n}>{n} мөр</option>)}
              </select>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal open={!!toDelete} loading={deleting} title="Даалгавар устгах уу?"
        message={`"${toDelete?.title}" даалгаврыг устгавал сэргээх боломжгүй.`}
        onConfirm={remove} onCancel={() => setToDelete(null)} />
    </>
  );
}
