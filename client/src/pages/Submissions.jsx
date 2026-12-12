import { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, FileText, Save } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import api, { errorMessage, FILE_URL } from '../services/api.js';
import Avatar from '../components/Avatar.jsx';
import Toast from '../components/Toast.jsx';

export default function Submissions() {
  const { id } = useParams();
  const [data, setData] = useState(null); const [error, setError] = useState(''); const [notice, setNotice] = useState('');
  const load = () => api.get(`/assignments/${id}/submissions`).then(({ data: result }) => setData(result)).catch((err) => setError(errorMessage(err)));
  useEffect(() => { load(); }, [id]);
  if (error) return <div className="page-wrap"><div className="alert alert-error">{error}</div></div>;
  if (!data) return <div className="screen-loader"><span className="spinner" />Đang tải bài nộp...</div>;
  return <div className="page-wrap"><Toast message={notice} onClose={() => setNotice('')} /><Link className="back-link" to={-1}><ArrowLeft />Quay lại lớp học</Link><header className="page-header"><div><span className="eyebrow">CHẤM ĐIỂM</span><h1>{data.assignment.title}</h1><p>{data.submissions.length} sinh viên đã nộp • Điểm tối đa {data.assignment.maxScore}</p></div></header>{data.submissions.length ? <div className="submission-table">{data.submissions.map((submission) => <GradeRow key={submission._id} submission={submission} maxScore={data.assignment.maxScore} onSaved={() => { setNotice('Đã lưu điểm và nhận xét.'); load(); }} />)}</div> : <div className="empty-state"><FileText /><h3>Chưa có bài nộp</h3><p>Bài làm của sinh viên sẽ xuất hiện tại đây.</p></div>}</div>;
}

function GradeRow({ submission, maxScore, onSaved }) {
  const [score, setScore] = useState(submission.score ?? ''); const [feedback, setFeedback] = useState(submission.feedback || ''); const [error, setError] = useState('');
  const save = async () => { try { await api.put(`/assignments/submissions/${submission._id}/grade`, { score, feedback }); onSaved(); } catch (err) { setError(errorMessage(err)); } };
  return <article><div className="student-cell"><Avatar user={submission.student} /><div><strong>{submission.student.name}</strong><small>{submission.student.email}</small></div></div><div className="submission-content"><p>{submission.text || 'Không có nội dung văn bản.'}</p>{submission.fileUrl && <a href={`${FILE_URL}${submission.fileUrl}`} target="_blank" rel="noreferrer"><FileText />{submission.fileName}</a>}<span>Nộp lúc {new Date(submission.submittedAt).toLocaleString('vi-VN')}</span></div><div className="grading-cell">{error && <small className="text-danger">{error}</small>}<label>Điểm<div><input type="number" min="0" max={maxScore} step="0.25" value={score} onChange={(e) => setScore(e.target.value)} /><span>/{maxScore}</span></div></label><textarea rows="2" value={feedback} onChange={(e) => setFeedback(e.target.value)} placeholder="Nhận xét cho sinh viên..." /><button className="btn btn-primary btn-sm" onClick={save}>{submission.score !== null ? <CheckCircle2 /> : <Save />}Lưu kết quả</button></div></article>;
}
