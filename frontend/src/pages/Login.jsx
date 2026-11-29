import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { errMsg } from '../api.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { useToast } from '../components/Toast.jsx';
import AuthShell from './AuthShell.jsx';

const DEMO = [
  ['Админ', 'admin@example.com', 'Admin123!'],
  ['Хэрэглэгч 1', 'user1@example.com', 'User1Pass123!'],
  ['Хэрэглэгч 2', 'user2@example.com', 'User2Pass123!'],
];

export default function Login() {
  const { user, login } = useAuth();
  const toast = useToast();
  const nav = useNavigate();
  const [f, setF] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const submit = async (e) => {
    e.preventDefault();
    const er = {};
    if (!/^\S+@\S+\.\S+$/.test(f.email)) er.email = 'Зөв email хаяг оруулна уу';
    if (!f.password) er.password = 'Нууц үгээ оруулна уу';
    setErrors(er);
    if (Object.keys(er).length) return;
    setLoading(true);
    try {
      await login(f.email, f.password);
      toast('Амжилттай нэвтэрлээ');
      nav('/');
    } catch (err) {
      toast(errMsg(err), 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Тавтай морил" subtitle="Системд нэвтрэхийн тулд мэдээллээ оруулна уу">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div>
          <label className="label">Email</label>
          <input className="input" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} placeholder="name@example.com" />
          {errors.email && <p className="field-error">{errors.email}</p>}
        </div>
        <div>
          <label className="label">Нууц үг</label>
          <input className="input" type="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} placeholder="••••••••" />
          {errors.password && <p className="field-error">{errors.password}</p>}
        </div>
        <button className="btn-primary w-full" disabled={loading}>{loading ? 'Нэвтэрч байна...' : 'Нэвтрэх'}</button>
      </form>
      <p className="mt-5 text-center text-sm text-slate-500">
        Бүртгэлгүй юу? <Link to="/register" className="font-medium text-brand hover:underline">Бүртгүүлэх</Link>
      </p>
      <div className="mt-6 rounded-xl bg-slate-50 p-3 text-xs text-slate-500">
        <p className="mb-2 font-semibold text-slate-600">Туршилтын хэрэглэгчид (дарж бөглөх):</p>
        <div className="flex flex-wrap gap-2">
          {DEMO.map(([n, email, password]) => (
            <button key={email} type="button" onClick={() => setF({ email, password })} className="rounded-full border border-slate-300 bg-white px-3 py-1 hover:border-brand hover:text-brand">{n}</button>
          ))}
        </div>
      </div>
    </AuthShell>
  );
}
