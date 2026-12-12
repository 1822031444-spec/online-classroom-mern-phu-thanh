import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { BookOpen, GraduationCap, LayoutDashboard, LogOut, Menu, PlusCircle, ShieldCheck, Users, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import Avatar from './Avatar.jsx';

const labels = { admin: 'Quản trị viên', teacher: 'Giảng viên', student: 'Sinh viên' };

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const signOut = () => { logout(); navigate('/login'); };

  return (
    <div className="app-shell">
      <button className="mobile-menu" onClick={() => setOpen(true)} aria-label="Mở menu"><Menu /></button>
      {open && <button className="sidebar-backdrop" onClick={close} aria-label="Đóng menu" />}
      <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
        <div className="brand"><span className="brand-mark"><GraduationCap /></span><span>LearnHub<small>Online Classroom</small></span></div>
        <button className="sidebar-close" onClick={close} aria-label="Đóng menu"><X /></button>
        <nav className="nav-list">
          <NavLink to="/" end onClick={close}><LayoutDashboard />Tổng quan</NavLink>
          <NavLink to="/courses" onClick={close}><BookOpen />Khóa học</NavLink>
          {user.role === 'teacher' && <NavLink to="/courses/new" onClick={close}><PlusCircle />Tạo khóa học</NavLink>}
          {user.role === 'admin' && <NavLink to="/admin/users" onClick={close}><Users />Người dùng</NavLink>}
          {user.role === 'admin' && <NavLink to="/courses" onClick={close}><ShieldCheck />Quản lý nội dung</NavLink>}
        </nav>
        <div className="sidebar-user">
          <Avatar user={user} />
          <div><strong>{user.name}</strong><span>{labels[user.role]}</span></div>
          <button onClick={signOut} title="Đăng xuất"><LogOut /></button>
        </div>
      </aside>
      <main className="main-content"><Outlet /></main>
    </div>
  );
}
