import { useState } from 'react';
import { ArrowRight, BookOpenCheck, Check, GraduationCap, LockKeyhole, Mail, ShieldCheck, Users } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { errorMessage } from '../services/api.js';

const demoAccounts = [
  { role: 'Sinh viên', email: 'student@lophoc.vn', password: 'Student@123', icon: GraduationCap },
  { role: 'Giảng viên', email: 'teacher@lophoc.vn', password: 'Teacher@123', icon: BookOpenCheck },
  { role: 'Quản trị', email: 'admin@lophoc.vn', password: 'Admin@123', icon: ShieldCheck },
];

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async (event) => {
    event.preventDefault(); setError(''); setLoading(true);
    try { await login(form); navigate('/'); } catch (err) { setError(errorMessage(err)); } finally { setLoading(false); }
  };
  const chooseDemo = (account) => setForm({ email: account.email, password: account.password });

  return (
    <div className="auth-page">
      <section className="auth-visual">
        <div className="auth-brand"><span className="brand-mark"><GraduationCap /></span>LearnHub</div>
        <div className="auth-copy">
          <span className="eyebrow">HỌC TẬP KHÔNG GIỚI HẠN</span>
          <h1>Một không gian.<br />Mọi hành trình học tập.</h1>
          <p>Kết nối giảng viên và sinh viên trong lớp học trực tuyến hiện đại, an toàn và dễ sử dụng.</p>
          <div className="auth-benefits"><span><Check />Tài liệu tập trung</span><span><Check />Bài tập và điểm số rõ ràng</span><span><Check />Học mọi lúc, mọi nơi</span></div>
        </div>
        <div className="visual-stats"><div><Users /><strong>1.200+</strong><span>Người học</span></div><div><BookOpenCheck /><strong>80+</strong><span>Khóa học</span></div></div>
      </section>
      <section className="auth-panel">
        <div className="auth-form-wrap">
          <div className="auth-heading"><span className="welcome-icon"><LockKeyhole /></span><h2>Chào mừng trở lại</h2><p>Đăng nhập để tiếp tục hành trình học tập của bạn.</p></div>
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={submit} className="auth-form">
            <label>Email<div className="input-icon"><Mail /><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="name@example.com" required /></div></label>
            <label>Mật khẩu<div className="input-icon"><LockKeyhole /><input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="••••••••" required /></div></label>
            <button className="btn btn-primary btn-block" disabled={loading}>{loading ? <span className="spinner" /> : <>Đăng nhập<ArrowRight /></>}</button>
          </form>
          <p className="auth-switch">Chưa có tài khoản? <Link to="/register">Đăng ký sinh viên</Link></p>
          <div className="demo-box"><span>Tài khoản dùng thử</span><div className="demo-grid">{demoAccounts.map((account) => <button key={account.role} onClick={() => chooseDemo(account)}><account.icon /><span><strong>{account.role}</strong><small>{account.email}</small></span></button>)}</div></div>
        </div>
      </section>
    </div>
  );
}
