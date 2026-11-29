import { PRIORITY, STATUS, initial, isOverdue } from '../utils.js';

export const Icon = ({ name, className = 'h-5 w-5' }) => {
  const paths = {
    grid: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>',
    check: '<polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
    plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
    users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
    search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
    dots: '<circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/>',
    menu: '<line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/>',
  };
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      className={className} dangerouslySetInnerHTML={{ __html: paths[name] }} />
  );
};

export function StatusBadge({ task }) {
  const s = STATUS[isOverdue(task) ? 'OVERDUE' : task.status];
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${s.cls}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {s.label}
    </span>
  );
}

export const PriorityPill = ({ value }) => (
  <span className={`inline-block min-w-[64px] rounded-full border px-3 py-0.5 text-center text-xs font-medium ${PRIORITY[value].cls}`}>
    {PRIORITY[value].label}
  </span>
);

export const Avatar = ({ name, className = 'h-7 w-7 text-xs' }) => (
  <span className={`inline-flex shrink-0 items-center justify-center rounded-full bg-brand/10 font-semibold text-brand ${className}`}>
    {initial(name)}
  </span>
);

export const Spinner = ({ text = 'Уншиж байна...' }) => (
  <div className="flex items-center justify-center gap-3 py-16 text-sm text-slate-500">
    <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-brand" />
    {text}
  </div>
);

export const ErrorBox = ({ message, onRetry }) => (
  <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
    {message}
    {onRetry && <button onClick={onRetry} className="ml-3 font-semibold underline">Дахин оролдох</button>}
  </div>
);

export function ConfirmModal({ open, title, message, confirmText = 'Устгах', loading, onConfirm, onCancel }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-900/40 p-4">
      <div className="card w-full max-w-sm p-6">
        <h3 className="text-lg font-semibold">{title}</h3>
        <p className="mt-2 text-sm text-slate-600">{message}</p>
        <div className="mt-6 flex justify-end gap-2">
          <button className="btn-ghost" onClick={onCancel} disabled={loading}>Болих</button>
          <button className="btn-danger" onClick={onConfirm} disabled={loading}>{loading ? 'Түр хүлээнэ үү...' : confirmText}</button>
        </div>
      </div>
    </div>
  );
}

export function Pagination({ page, totalPages, onChange }) {
  const pages = [];
  for (let i = Math.max(1, page - 2); i <= Math.min(totalPages, page + 2); i++) pages.push(i);
  const base = 'flex h-8 min-w-8 items-center justify-center rounded-lg border px-2 text-sm';
  return (
    <div className="flex items-center gap-1.5">
      <button className={`${base} border-slate-200 bg-white disabled:opacity-40`} disabled={page <= 1} onClick={() => onChange(page - 1)}>‹</button>
      {pages.map((p) => (
        <button key={p} onClick={() => onChange(p)}
          className={`${base} ${p === page ? 'border-brand bg-brand text-white' : 'border-slate-200 bg-white hover:bg-slate-50'}`}>{p}</button>
      ))}
      <button className={`${base} border-slate-200 bg-white disabled:opacity-40`} disabled={page >= totalPages} onClick={() => onChange(page + 1)}>›</button>
    </div>
  );
}

export const PageHeader = ({ title, subtitle, children }) => (
  <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
    <div>
      <h1 className="text-3xl font-semibold tracking-tight text-slate-800">{title}</h1>
      {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
    </div>
    <div className="flex gap-2">{children}</div>
  </div>
);
