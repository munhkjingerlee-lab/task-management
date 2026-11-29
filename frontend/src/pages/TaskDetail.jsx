import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { errMsg } from '../api.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { useToast } from '../components/Toast.jsx';
import { Avatar, ConfirmModal, ErrorBox, PageHeader, PriorityPill, Spinner, StatusBadge } from '../components/ui.jsx';
import { STATUS, fmtDateTime } from '../utils.js';

export default function TaskDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const nav = useNavigate();
  const [task, setTask] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);

  const load = () => {
    setError('');
    api.get(`/tasks/${id}`).then((r) => setTask(r.data)).catch((e) => setError(errMsg(e)));
  };
  useEffect(load, [id]); // eslint-disable-line

  if (error) return <><ErrorBox message={error} /><Link to="/tasks" className="btn-ghost mt-4">← Жагсаалт руу буцах</Link></>;
  if (!task) return <Spinner />;

  const owner = user.role === 'ADMIN' || task.createdBy === user.id;
  const canStatus = owner || task.assignedTo === user.id;

  const changeStatus = async (status) => {
    if (status === task.status) return;
    setBusy(true);
    try {
      const { data } = await api.patch(`/tasks/${id}/status`, { status });
      setTask(data);
      toast('Төлөв шинэчлэгдлээ');
    } catch (e) {
      toast(errMsg(e), 'error');
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      await api.delete(`/tasks/${id}`);
      toast('Даалгавар устгагдлаа');
      nav('/tasks');
    } catch (e) {
      toast(errMsg(e), 'error');
      setConfirm(false);
    } finally {
      setBusy(false);
    }
  };

  const Row = ({ label, children }) => (
    <div className="grid grid-cols-3 gap-3 border-b border-slate-100 py-3 text-sm last:border-0">
      <dt className="text-slate-500">{label}</dt>
      <dd className="col-span-2 font-medium">{children}</dd>
    </div>
  );

  return (
    <>
      <Link to="/tasks" className="mb-3 inline-block text-sm text-slate-500 hover:text-brand">← Жагсаалт руу буцах</Link>
      <PageHeader title={task.title}>
        {owner && <Link to={`/tasks/${id}/edit`} className="btn-ghost">Засах</Link>}
        {owner && <button className="btn-danger" onClick={() => setConfirm(true)}>Устгах</button>}
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card p-6 lg:col-span-2">
          <h2 className="mb-2 font-semibold">Тайлбар</h2>
          <p className="whitespace-pre-wrap text-sm text-slate-600">{task.description || 'Тайлбар оруулаагүй байна.'}</p>

          {canStatus && (
            <div className="mt-8">
              <h2 className="mb-3 font-semibold">Төлөв өөрчлөх</h2>
              <div className="flex flex-wrap gap-2">
                {['TODO', 'IN_PROGRESS', 'DONE'].map((s) => (
                  <button key={s} disabled={busy} onClick={() => changeStatus(s)}
                    className={task.status === s ? 'btn-primary' : 'btn-ghost'}>{STATUS[s].label}</button>
                ))}
              </div>
            </div>
          )}
        </div>

        <dl className="card h-fit px-6 py-2">
          <Row label="Төлөв"><StatusBadge task={task} /></Row>
          <Row label="Priority"><PriorityPill value={task.priority} /></Row>
          <Row label="Хариуцагч">
            {task.assignee ? <span className="flex items-center gap-2"><Avatar name={task.assignee.name} />{task.assignee.name}</span> : '—'}
          </Row>
          <Row label="Дуусах хугацаа">{fmtDateTime(task.dueDate)}</Row>
          <Row label="Үүсгэсэн">{task.creator?.name}</Row>
          <Row label="Үүссэн огноо">{fmtDateTime(task.createdAt)}</Row>
          <Row label="Шинэчилсэн">{fmtDateTime(task.updatedAt)}</Row>
        </dl>
      </div>

      <ConfirmModal open={confirm} loading={busy} title="Даалгавар устгах уу?"
        message={`"${task.title}" даалгаврыг устгавал сэргээх боломжгүй.`}
        onConfirm={remove} onCancel={() => setConfirm(false)} />
    </>
  );
}
