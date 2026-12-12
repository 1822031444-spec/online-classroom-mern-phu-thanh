import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, BookOpen, CalendarDays, CheckCircle2, ClipboardList, ExternalLink, FileText, Link as LinkIcon, Pencil, PlayCircle, Plus, Trash2, Upload, UserPlus, Users } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import api, { errorMessage, FILE_URL } from '../services/api.js';
import Avatar from '../components/Avatar.jsx';
import Toast from '../components/Toast.jsx';

export default function CourseDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [tab, setTab] = useState('overview');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [showMaterial, setShowMaterial] = useState(false);
  const [showAssignment, setShowAssignment] = useState(false);

  const load = useCallback(() => api.get(`/courses/${id}`).then(({ data: result }) => setData(result)).catch((err) => setError(errorMessage(err))), [id]);
  useEffect(() => { load(); }, [load]);
  const enroll = async () => {
    setBusy(true); setError('');
    try { const result = await api.post(`/courses/${id}/enroll`); setNotice(result.data.message); await load(); } catch (err) { setError(errorMessage(err)); } finally { setBusy(false); }
  };
  const removeMaterial = async (materialId) => {
    if (!confirm('Xóa tài liệu này?')) return;
    await api.delete(`/materials/${materialId}`); setNotice('Đã xóa tài liệu.'); load();
  };
  const removeAssignment = async (assignmentId) => {
    if (!confirm('Xóa bài tập và toàn bộ bài nộp liên quan?')) return;
    await api.delete(`/assignments/${assignmentId}`); setNotice('Đã xóa bài tập.'); load();
  };
  if (error && !data) return <div className="page-wrap"><div className="alert alert-error">{error}</div><Link className="back-link" to="/courses"><ArrowLeft />Quay lại</Link></div>;
  if (!data) return <div className="screen-loader"><span className="spinner" />Đang tải lớp học...</div>;
  const { course, materials, assignments, submissions, canManage } = data;
  const tabs = [{ id: 'overview', label: 'Tổng quan' }, { id: 'materials', label: `Tài liệu (${materials.length})` }, { id: 'assignments', label: `Bài tập (${assignments.length})` }, ...(canManage ? [{ id: 'people', label: `Sinh viên (${course.enrolledCount})` }] : [])];

  return (
    <div className="page-wrap course-page">
      <Toast message={notice} onClose={() => setNotice('')} />
      <Link className="back-link" to="/courses"><ArrowLeft />Tất cả khóa học</Link>
      <section className="course-hero" style={{ '--course-color': course.coverColor }}>
        <div className="course-hero-content"><div className="hero-badges"><span>{course.category}</span><span>{course.code}</span></div><h1>{course.title}</h1><p>{course.description}</p><div className="hero-meta"><span><Avatar user={course.teacher} size="sm" />{course.teacher.name}</span><span><CalendarDays />{course.schedule}</span><span><Users />{course.enrolledCount}/{course.maxStudents} sinh viên</span></div></div>
        <div className="hero-actions">{canManage ? <><Link className="btn btn-light" to={`/courses/${id}/edit`}><Pencil />Chỉnh sửa</Link></> : user.role === 'student' && !course.isEnrolled ? <button className="btn btn-light" onClick={enroll} disabled={busy}><UserPlus />{busy ? 'Đang ghi danh...' : 'Ghi danh ngay'}</button> : <span className="enrolled-badge"><CheckCircle2 />Đã ghi danh</span>}</div>
      </section>
      {error && <div className="alert alert-error">{error}</div>}
      <div className="detail-tabs">{tabs.map((item) => <button className={tab === item.id ? 'active' : ''} onClick={() => setTab(item.id)} key={item.id}>{item.label}</button>)}</div>
      {tab === 'overview' && <Overview course={course} materials={materials} assignments={assignments} canAccess={canManage || course.isEnrolled} onTab={setTab} />}
      {tab === 'materials' && <section className="detail-section"><div className="section-title"><div><h2>Tài liệu học tập</h2><p>Bài đọc, tài liệu và video do giảng viên cung cấp.</p></div>{canManage && <button className="btn btn-primary" onClick={() => setShowMaterial(!showMaterial)}><Plus />Thêm tài liệu</button>}</div>{showMaterial && <MaterialForm courseId={id} onDone={() => { setShowMaterial(false); setNotice('Đã thêm tài liệu.'); load(); }} />}{course.isEnrolled || canManage ? <MaterialList materials={materials} canManage={canManage} onDelete={removeMaterial} /> : <LockedContent onEnroll={enroll} />}</section>}
      {tab === 'assignments' && <section className="detail-section"><div className="section-title"><div><h2>Bài tập</h2><p>Theo dõi hạn nộp, bài làm và kết quả chấm điểm.</p></div>{canManage && <button className="btn btn-primary" onClick={() => setShowAssignment(!showAssignment)}><Plus />Tạo bài tập</button>}</div>{showAssignment && <AssignmentForm courseId={id} onDone={() => { setShowAssignment(false); setNotice('Đã tạo bài tập.'); load(); }} />}{course.isEnrolled || canManage ? <AssignmentList assignments={assignments} submissions={submissions} canManage={canManage} onDelete={removeAssignment} onSubmitted={() => { setNotice('Nộp bài thành công.'); load(); }} /> : <LockedContent onEnroll={enroll} />}</section>}
      {tab === 'people' && canManage && <People courseId={id} />}
    </div>
  );
}

function Overview({ course, materials, assignments, canAccess, onTab }) {
  return <section className="overview-grid"><div className="content-card"><h2>Giới thiệu khóa học</h2><p>{course.description}</p><h3>Bạn sẽ học được gì?</h3><ul className="check-list"><li><CheckCircle2 />Nắm vững kiến thức và quy trình thực hành cốt lõi.</li><li><CheckCircle2 />Vận dụng nội dung vào bài tập và dự án thực tế.</li><li><CheckCircle2 />Theo dõi tiến độ, nhận điểm và phản hồi trực tiếp.</li></ul></div><aside className="overview-side"><div className="mini-card"><BookOpen /><div><strong>{materials.length}</strong><span>Tài liệu học tập</span></div><button onClick={() => onTab('materials')}>Xem</button></div><div className="mini-card"><ClipboardList /><div><strong>{assignments.length}</strong><span>Bài tập</span></div><button onClick={() => onTab('assignments')}>Xem</button></div><div className="course-info"><h3>Thông tin lớp</h3><p><span>Trạng thái</span><strong>{course.status === 'open' ? 'Đang mở' : 'Đã đóng'}</strong></p><p><span>Hình thức</span><strong>Trực tuyến</strong></p><p><span>Quyền truy cập</span><strong>{canAccess ? 'Đầy đủ' : 'Cần ghi danh'}</strong></p></div></aside></section>;
}

const materialIcons = { pdf: FileText, video: PlayCircle, article: BookOpen, link: LinkIcon };
function MaterialList({ materials, canManage, onDelete }) {
  if (!materials.length) return <div className="empty-state compact"><FileText /><h3>Chưa có tài liệu</h3><p>Giảng viên sẽ cập nhật nội dung tại đây.</p></div>;
  return <div className="material-list">{materials.map((item) => { const Icon = materialIcons[item.type] || FileText; const href = item.url?.startsWith('/uploads') ? `${FILE_URL}${item.url}` : item.url; return <article key={item._id}><span className={`material-icon type-${item.type}`}><Icon /></span><div><strong>{item.title}</strong><span>{item.type === 'article' ? item.content : item.fileName || item.url}</span></div>{item.type === 'article' ? <details><summary>Đọc bài</summary><p>{item.content}</p></details> : <a href={href} target="_blank" rel="noreferrer"><ExternalLink /></a>}{canManage && <button className="icon-btn danger" onClick={() => onDelete(item._id)}><Trash2 /></button>}</article>; })}</div>;
}

function MaterialForm({ courseId, onDone }) {
  const [form, setForm] = useState({ title: '', type: 'article', content: '', url: '', file: null });
  const [error, setError] = useState('');
  const submit = async (event) => { event.preventDefault(); const body = new FormData(); Object.entries(form).forEach(([k, v]) => v !== null && body.append(k, v)); try { await api.post(`/courses/${courseId}/materials`, body); onDone(); } catch (err) { setError(errorMessage(err)); } };
  return <form className="inline-form" onSubmit={submit}>{error && <div className="alert alert-error span-2">{error}</div>}<label>Tiêu đề<input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></label><label>Loại<select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}><option value="article">Bài đọc</option><option value="video">Video link</option><option value="link">Liên kết</option><option value="pdf">Tệp PDF</option></select></label>{form.type === 'article' && <label className="span-2">Nội dung<textarea rows="4" value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} required /></label>}{['video', 'link'].includes(form.type) && <label className="span-2">Đường dẫn<input type="url" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} required /></label>}{form.type === 'pdf' && <label className="span-2">Tệp tài liệu<input type="file" accept=".pdf" onChange={(e) => setForm({ ...form, file: e.target.files[0] })} required /></label>}<button className="btn btn-primary span-2"><Plus />Thêm tài liệu</button></form>;
}

function AssignmentForm({ courseId, onDone }) {
  const [form, setForm] = useState({ title: '', description: '', dueDate: '', maxScore: 10 });
  const [error, setError] = useState('');
  const submit = async (event) => { event.preventDefault(); try { await api.post(`/courses/${courseId}/assignments`, form); onDone(); } catch (err) { setError(errorMessage(err)); } };
  return <form className="inline-form" onSubmit={submit}>{error && <div className="alert alert-error span-2">{error}</div>}<label>Tiêu đề<input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></label><label>Hạn nộp<input type="datetime-local" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} required /></label><label className="span-2">Yêu cầu<textarea rows="3" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required /></label><label>Điểm tối đa<input type="number" min="1" max="100" value={form.maxScore} onChange={(e) => setForm({ ...form, maxScore: Number(e.target.value) })} /></label><button className="btn btn-primary"><Plus />Tạo bài tập</button></form>;
}

function AssignmentList({ assignments, submissions, canManage, onDelete, onSubmitted }) {
  const [open, setOpen] = useState(null);
  if (!assignments.length) return <div className="empty-state compact"><ClipboardList /><h3>Chưa có bài tập</h3><p>Bài tập mới sẽ xuất hiện tại đây.</p></div>;
  return <div className="assignment-list">{assignments.map((item) => { const submission = submissions.find((s) => s.assignment === item._id); return <article key={item._id}><div className="assignment-top"><span className="assignment-icon"><ClipboardList /></span><div><strong>{item.title}</strong><p>{item.description}</p><span>Hạn nộp: {new Date(item.dueDate).toLocaleString('vi-VN')} • {item.maxScore} điểm</span></div>{canManage ? <div className="row-actions"><Link className="btn btn-secondary btn-sm" to={`/assignments/${item._id}/submissions`}><Users />Bài nộp</Link><button className="icon-btn danger" onClick={() => onDelete(item._id)}><Trash2 /></button></div> : <div className="submission-status">{submission ? <><span className={submission.score !== null ? 'graded' : 'submitted'}>{submission.score !== null ? `${submission.score}/${item.maxScore} điểm` : 'Đã nộp'}</span><button className="btn btn-secondary btn-sm" onClick={() => setOpen(open === item._id ? null : item._id)}>Nộp lại</button></> : <button className="btn btn-primary btn-sm" onClick={() => setOpen(item._id)}><Upload />Nộp bài</button>}</div>}</div>{!canManage && submission?.feedback && <div className="feedback"><strong>Nhận xét của giảng viên:</strong> {submission.feedback}</div>}{open === item._id && <SubmitForm assignment={item} onDone={() => { setOpen(null); onSubmitted(); }} />}</article>; })}</div>;
}

function SubmitForm({ assignment, onDone }) {
  const [text, setText] = useState(''); const [file, setFile] = useState(null); const [error, setError] = useState('');
  const submit = async (event) => { event.preventDefault(); const body = new FormData(); body.append('text', text); if (file) body.append('file', file); try { await api.post(`/assignments/${assignment._id}/submit`, body); onDone(); } catch (err) { setError(errorMessage(err)); } };
  return <form className="submit-form" onSubmit={submit}>{error && <div className="alert alert-error">{error}</div>}<textarea rows="3" placeholder="Nhập nội dung hoặc liên kết bài làm..." value={text} onChange={(e) => setText(e.target.value)} /><input type="file" onChange={(e) => setFile(e.target.files[0])} /><button className="btn btn-primary btn-sm"><Upload />Xác nhận nộp bài</button></form>;
}

function LockedContent({ onEnroll }) { return <div className="empty-state compact"><UserPlus /><h3>Ghi danh để xem nội dung</h3><p>Tài liệu và bài tập chỉ dành cho sinh viên của lớp.</p><button className="btn btn-primary" onClick={onEnroll}>Ghi danh ngay</button></div>; }

function People({ courseId }) {
  const [rows, setRows] = useState([]);
  useEffect(() => { api.get(`/courses/${courseId}/students`).then(({ data }) => setRows(data.enrollments)); }, [courseId]);
  return <section className="detail-section"><div className="section-title"><div><h2>Danh sách sinh viên</h2><p>{rows.length} sinh viên đang tham gia khóa học.</p></div></div><div className="people-table">{rows.map((row, index) => <div key={row._id}><span>{index + 1}</span><Avatar user={row.student} /><div><strong>{row.student.name}</strong><small>{row.student.email}</small></div><time>{new Date(row.enrolledAt).toLocaleDateString('vi-VN')}</time></div>)}</div></section>;
}
