import { useState } from 'react';
import { ArrowLeft, ArrowRight, GraduationCap, LockKeyhole, Mail, UserRound } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { errorMessage } from '../services/api.js';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();
  const submit = async (event) => {
    event.preventDefault(); setLoading(true); setError('');
    try { await register(form); navigate('/'); } catch (err) { setError(errorMessage(err)); } finally { setLoading(false); }
  };
  return (
    <div className="register-page">
      <Link className="back-link" to="/login"><ArrowLeft />Quay lại đăng nhập</Link>
      <div className="register-card">
        <div className="brand centered"><span className="brand-mark"><GraduationCap /></span><span>LearnHub<small>Online Classroom</small></span></div>
        <h1>Tạo tài khoản sinh viên</h1><p>Tham gia lớp học và bắt đầu học ngay hôm nay.</p>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={submit} className="auth-form">
          <label>Họ và tên<div className="input-icon"><UserRound /><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nguyễn Văn A" required /></div></label>
          <label>Email<div className="input-icon"><Mail /><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="name@example.com" required /></div></label>
          <label>Mật khẩu<div className="input-icon"><LockKeyhole /><input type="password" minLength="6" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Tối thiểu 6 ký tự" required /></div></label>
          <button className="btn btn-primary btn-block" disabled={loading}>{loading ? <span className="spinner" /> : <>Tạo tài khoản<ArrowRight /></>}</button>
        </form>
      </div>
    </div>
  );
}
