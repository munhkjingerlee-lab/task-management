import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { errMsg } from '../api.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { useToast } from '../components/Toast.jsx';
import AuthShell from './AuthShell.jsx';

export default function Register() {
  const { user, register } = useAuth();
  const toast = useToast();
  const nav = useNavigate();
  const [f, setF] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/" replace />;
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const er = {};
    if (!f.name.trim()) er.name = 'Нэрээ оруулна уу';
    if (!/^\S+@\S+\.\S+$/.test(f.email)) er.email = 'Зөв email хаяг оруулна уу';
    if (f.password.length < 8) er.password = 'Нууц үг 8-аас доошгүй тэмдэгттэй байх ёстой';
    if (f.confirmPassword !== f.password) er.confirmPassword = 'Нууц үг таарахгүй байна';
    setErrors(er);
    if (Object.keys(er).length) return;
    setLoading(true);
    try {
      await register({ ...f, name: f.name.trim() });
      toast('Амжилттай бүртгэгдлээ');
      nav('/');
    } catch (err) {
      toast(errMsg(err), 'error');
    } finally {
      setLoading(false);
    }
  };

  const Field = ({ k, label, type = 'text', ph }) => (
    <div>
      <label className="label">{label}</label>
      <input className="input" type={type} value={f[k]} onChange={set(k)} placeholder={ph} />
      {errors[k] && <p className="field-error">{errors[k]}</p>}
    </div>
  );

  return (
    <AuthShell title="Бүртгүүлэх" subtitle="Шинэ хэрэглэгчийн бүртгэл үүсгэх">
      <form onSubmit={submit} className="space-y-4" noValidate>
        {Field({ k: 'name', label: 'Нэр', ph: 'Таны нэр' })}
        {Field({ k: 'email', label: 'Email', type: 'email', ph: 'name@example.com' })}
        {Field({ k: 'password', label: 'Нууц үг', type: 'password', ph: 'Хамгийн багадаа 8 тэмдэгт' })}
        {Field({ k: 'confirmPassword', label: 'Нууц үг давтах', type: 'password', ph: '••••••••' })}
        <button className="btn-primary w-full" disabled={loading}>{loading ? 'Түр хүлээнэ үү...' : 'Бүртгүүлэх'}</button>
      </form>
      <p className="mt-5 text-center text-sm text-slate-500">
        Бүртгэлтэй юу? <Link to="/login" className="font-medium text-brand hover:underline">Нэвтрэх</Link>
      </p>
    </AuthShell>
  );
}
