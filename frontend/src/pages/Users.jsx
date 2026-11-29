import { useEffect, useState } from 'react';
import api, { errMsg } from '../api.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { useToast } from '../components/Toast.jsx';
import { Avatar, ErrorBox, PageHeader, Spinner } from '../components/ui.jsx';
import { fmtDate } from '../utils.js';

export default function Users() {
  const { user: me } = useAuth();
  const toast = useToast();
  const [users, setUsers] = useState(null);
  const [error, setError] = useState('');

  const load = () => {
    setError('');
    api.get('/users').then((r) => setUsers(r.data)).catch((e) => setError(errMsg(e)));
  };
  useEffect(load, []);

  const setRole = async (u, role) => {
    try {
      await api.patch(`/users/${u.id}/role`, { role });
      setUsers((list) => list.map((x) => (x.id === u.id ? { ...x, role } : x)));
      toast(`${u.name}: эрх ${role} болж өөрчлөгдлөө`);
    } catch (e) {
      toast(errMsg(e), 'error');
    }
  };

  if (error) return <ErrorBox message={error} onRetry={load} />;
  if (!users) return <Spinner />;

  return (
    <>
      <PageHeader title="Хэрэглэгчид" subtitle="Хэрэглэгчийн эрх удирдах (зөвхөн ADMIN)" />
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[600px] text-sm">
          <thead>
            <tr className="bg-slate-100/80 text-left text-xs font-semibold text-slate-600">
              <th className="px-5 py-3">ID</th><th className="px-3 py-3">Нэр</th><th className="px-3 py-3">Email</th>
              <th className="px-3 py-3">Бүртгүүлсэн</th><th className="px-3 py-3">Эрх</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-t border-slate-100">
                <td className="px-5 py-3.5 text-slate-500">{u.id}</td>
                <td className="px-3 py-3.5"><span className="flex items-center gap-2 font-medium"><Avatar name={u.name} />{u.name}{u.id === me.id && <span className="text-xs text-slate-400">(та)</span>}</span></td>
                <td className="px-3 py-3.5 text-slate-600">{u.email}</td>
                <td className="px-3 py-3.5 text-slate-600">{fmtDate(u.createdAt)}</td>
                <td className="px-3 py-3.5">
                  <select className="input !w-auto !py-1" value={u.role} disabled={u.id === me.id} onChange={(e) => setRole(u, e.target.value)}>
                    <option value="USER">USER</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
