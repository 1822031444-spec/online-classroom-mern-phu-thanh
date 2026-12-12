import { useEffect, useState } from 'react';
import { ArrowLeft, Save } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { errorMessage } from '../services/api.js';

const initial = { title: '', code: '', category: 'Lập trình Web', description: '', schedule: 'Linh hoạt', maxStudents: 50, status: 'open', coverColor: '#5b5bd6' };

export default function CourseForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(initial);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(Boolean(id));
  const set = (key, value) => setForm((old) => ({ ...old, [key]: value }));

  useEffect(() => { if (id) api.get(`/courses/${id}`).then(({ data }) => setForm(data.course)).catch((err) => setError(errorMessage(err))).finally(() => setLoading(false)); }, [id]);
  const submit = async (event) => {
    event.preventDefault(); setLoading(true); setError('');
    try { const { data } = id ? await api.put(`/courses/${id}`, form) : await api.post('/courses', form); navigate(`/courses/${data.course._id}`); } catch (err) { setError(errorMessage(err)); setLoading(false); }
  };
  return (
    <div className="page-wrap narrow-page">
      <Link className="back-link" to={id ? `/courses/${id}` : '/courses'}><ArrowLeft />Quay lại</Link>
      <header className="page-header"><div><span className="eyebrow">{id ? 'CẬP NHẬT' : 'KHÓA HỌC MỚI'}</span><h1>{id ? 'Chỉnh sửa khóa học' : 'Tạo khóa học'}</h1><p>Điền các thông tin cơ bản để sinh viên hiểu rõ nội dung lớp học.</p></div></header>
      {error && <div className="alert alert-error">{error}</div>}
      {loading && id ? <div className="empty-state"><span className="spinner" />Đang tải...</div> : <form className="form-card" onSubmit={submit}>
        <div className="form-grid"><label className="span-2">Tên khóa học<input value={form.title} onChange={(e) => set('title', e.target.value)} placeholder="Ví dụ: Lập trình Web với MERN Stack" required /></label><label>Mã khóa học<input value={form.code} onChange={(e) => set('code', e.target.value.toUpperCase())} placeholder="WEB-MERN-01" required /></label><label>Danh mục<select value={form.category} onChange={(e) => set('category', e.target.value)}><option>Lập trình Web</option><option>Frontend</option><option>Backend</option><option>Cơ sở dữ liệu</option><option>Công nghệ thông tin</option></select></label><label className="span-2">Mô tả<textarea rows="5" value={form.description} onChange={(e) => set('description', e.target.value)} placeholder="Mục tiêu, nội dung và kết quả đạt được..." required /></label><label>Lịch học<input value={form.schedule} onChange={(e) => set('schedule', e.target.value)} /></label><label>Sĩ số tối đa<input type="number" min="1" max="500" value={form.maxStudents} onChange={(e) => set('maxStudents', Number(e.target.value))} /></label><label>Trạng thái<select value={form.status} onChange={(e) => set('status', e.target.value)}><option value="open">Đang mở</option><option value="draft">Bản nháp</option><option value="closed">Đã đóng</option></select></label><label>Màu nhận diện<div className="color-field"><input type="color" value={form.coverColor} onChange={(e) => set('coverColor', e.target.value)} /><span>{form.coverColor}</span></div></label></div>
        <div className="form-actions"><Link className="btn btn-secondary" to="/courses">Hủy</Link><button className="btn btn-primary" disabled={loading}><Save />{id ? 'Lưu thay đổi' : 'Tạo khóa học'}</button></div>
      </form>}
    </div>
  );
}
