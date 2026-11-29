import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api, { errMsg } from '../api.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { useToast } from '../components/Toast.jsx';
import { PageHeader, Spinner } from '../components/ui.jsx';
import { toLocalInput } from '../utils.js';

export default function TaskForm() {
  const { id } = useParams();
  const edit = !!id;
  const nav = useNavigate();
  const toast = useToast();
  const { user } = useAuth();
  const [f, setF] = useState({ title: '', description: '', priority: 'MEDIUM', dueDate: '', assignedTo: '', status: 'TODO' });
  const [errors, setErrors] = useState({});
  const [assignees, setAssignees] = useState([]);
  const [loading, setLoading] = useState(edit);
  const [saving, setSaving] = useState(false);

  useEffect(() => { api.get('/users/assignees').then((r) => setAssignees(r.data)).catch((e) => toast(errMsg(e), 'error')); }, []); // eslint-disable-line

  useEffect(() => {
    if (!edit) return;
    api.get(`/tasks/${id}`)
      .then(({ data: t }) => {
        if (!(user.role === 'ADMIN' || t.createdBy === user.id)) {
          toast('Зөвхөн үүсгэгч эсвэл ADMIN засах эрхтэй', 'error');
          return nav(`/tasks/${id}`, { replace: true });
        }
        setF({ title: t.title, description: t.description || '', priority: t.priority, status: t.status, dueDate: toLocalInput(t.dueDate), assignedTo: t.assignedTo ?? '' });
      })
      .catch((e) => { toast(errMsg(e), 'error'); nav('/tasks'); })
      .finally(() => setLoading(false));
  }, [id]); // eslint-disable-line

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const er = {};
    if (!f.title.trim()) er.title = 'Даалгаврын нэр заавал оруулна уу';
    else if (f.title.length > 255) er.title = 'Нэр 255 тэмдэгтээс хэтрэхгүй байх ёстой';
    setErrors(er);
    if (Object.keys(er).length) return;

    const payload = {
      title: f.title.trim(),
      description: f.description,
      priority: f.priority,
      dueDate: f.dueDate ? new Date(f.dueDate).toISOString() : null,
      assignedTo: f.assignedTo ? Number(f.assignedTo) : null,
    };
    if (edit) payload.status = f.status;

    setSaving(true);
    try {
      const { data } = edit ? await api.patch(`/tasks/${id}`, payload) : await api.post('/tasks', payload);
      toast(edit ? 'Даалгавар шинэчлэгдлээ' : 'Даалгавар үүсгэгдлээ');
      nav(`/tasks/${data.id}`);
    } catch (err) {
      toast(errMsg(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner />;

  return (
    <>
      <PageHeader title={edit ? 'Даалгавар засах' : 'Шинэ даалгавар'} />
      <form onSubmit={submit} noValidate className="card max-w-2xl space-y-5 p-6">
        <div>
          <label className="label">Нэр *</label>
          <input className="input" value={f.title} onChange={set('title')} placeholder="Жишээ: Login page хөгжүүлэх" />
          {errors.title && <p className="field-error">{errors.title}</p>}
        </div>
        <div>
          <label className="label">Тайлбар</label>
          <textarea className="input min-h-[110px]" value={f.description} onChange={set('description')} placeholder="Даалгаврын дэлгэрэнгүй тайлбар" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Priority</label>
            <select className="input" value={f.priority} onChange={set('priority')}>
              <option value="LOW">Бага</option>
              <option value="MEDIUM">Дунд</option>
              <option value="HIGH">Өндөр</option>
            </select>
          </div>
          <div>
            <label className="label">Дуусах хугацаа</label>
            <input type="datetime-local" className="input" value={f.dueDate} onChange={set('dueDate')} />
          </div>
          <div>
            <label className="label">Хариуцагч</label>
            <select className="input" value={f.assignedTo} onChange={set('assignedTo')}>
              <option value="">Хуваарилаагүй</option>
              {assignees.map((a) => <option key={a.id} value={a.id}>{a.name} (ID: {a.id})</option>)}
            </select>
          </div>
          {edit && (
            <div>
              <label className="label">Төлөв</label>
              <select className="input" value={f.status} onChange={set('status')}>
                <option value="TODO">Хийх</option>
                <option value="IN_PROGRESS">Явагдаж буй</option>
                <option value="DONE">Дууссан</option>
              </select>
            </div>
          )}
        </div>
        <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
          <button type="button" className="btn-ghost" onClick={() => nav(-1)}>Болих</button>
          <button className="btn-primary" disabled={saving}>{saving ? 'Хадгалж байна...' : 'Хадгалах'}</button>
        </div>
      </form>
    </>
  );
}
