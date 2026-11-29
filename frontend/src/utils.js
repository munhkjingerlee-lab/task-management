export const STATUS = {
  TODO: { label: 'Хийх', cls: 'bg-slate-100 text-slate-700', dot: 'bg-slate-400' },
  IN_PROGRESS: { label: 'Явагдаж буй', cls: 'bg-amber-100 text-amber-700', dot: 'bg-amber-500' },
  DONE: { label: 'Дууссан', cls: 'bg-emerald-100 text-emerald-700', dot: 'bg-emerald-500' },
  OVERDUE: { label: 'Хугацаа хэтэрсэн', cls: 'bg-rose-100 text-rose-700', dot: 'bg-rose-500' },
};

export const PRIORITY = {
  LOW: { label: 'Бага', cls: 'border-slate-300 text-slate-600' },
  MEDIUM: { label: 'Дунд', cls: 'border-amber-400 text-amber-700' },
  HIGH: { label: 'Өндөр', cls: 'border-rose-400 text-rose-600' },
};

export const isOverdue = (t) => !!t.dueDate && t.status !== 'DONE' && new Date(t.dueDate) < new Date();

const p = (n) => String(n).padStart(2, '0');
export const fmtDate = (d) => {
  if (!d) return '—';
  const x = new Date(d);
  return `${x.getFullYear()}-${p(x.getMonth() + 1)}-${p(x.getDate())}`;
};
export const fmtDateTime = (d) => (d ? `${fmtDate(d)} ${p(new Date(d).getHours())}:${p(new Date(d).getMinutes())}` : '—');
export const toLocalInput = (d) => (d ? `${fmtDate(d)}T${p(new Date(d).getHours())}:${p(new Date(d).getMinutes())}` : '');
export const initial = (name) => (name || '?').trim().charAt(0).toUpperCase();
