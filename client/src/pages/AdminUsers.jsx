import { useEffect, useMemo, useState } from 'react';
import { Lock, Search, ShieldCheck, Unlock, Users } from 'lucide-react';
import api, { errorMessage } from '../services/api.js';
import Avatar from '../components/Avatar.jsx';
import Toast from '../components/Toast.jsx';

const roles = { admin: 'Quản trị viên', teacher: 'Giảng viên', student: 'Sinh viên' };
export default function AdminUsers() {
  const [users, setUsers] = useState([]); const [search, setSearch] = useState(''); const [error, setError] = useState(''); const [notice, setNotice] = useState('');
  const load = () => api.get('/admin/users').then(({ data }) => setUsers(data.users)).catch((err) => setError(errorMessage(err)));
  useEffect(() => { load(); }, []);
  const toggle = async (id) => { try { const { data } = await api.patch(`/admin/users/${id}/toggle-lock`); setNotice(data.message); load(); } catch (err) { setError(errorMessage(err)); } };
  const filtered = useMemo(() => users.filter((u) => `${u.name} ${u.email}`.toLowerCase().includes(search.toLowerCase())), [users, search]);
  return <div className="page-wrap"><Toast message={notice} onClose={() => setNotice('')} /><header className="page-header"><div><span className="eyebrow">QUẢN TRỊ HỆ THỐNG</span><h1>Quản lý người dùng</h1><p>Kiểm tra vai trò và khóa hoặc mở khóa tài khoản.</p></div><div className="header-count"><Users /><strong>{users.length}</strong><span>Tài khoản</span></div></header><div className="toolbar"><div className="search-box"><Search /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Tìm theo tên hoặc email..." /></div></div>{error && <div className="alert alert-error">{error}</div>}<div className="user-table"><div className="table-head"><span>Người dùng</span><span>Vai trò</span><span>Trạng thái</span><span>Ngày tạo</span><span>Thao tác</span></div>{filtered.map((user) => <div className="table-row" key={user._id}><div className="user-cell"><Avatar user={user} /><span><strong>{user.name}</strong><small>{user.email}</small></span></div><span className={`role role-${user.role}`}>{user.role === 'admin' && <ShieldCheck />}{roles[user.role]}</span><span className={`account-status ${user.isLocked ? 'locked' : ''}`}>{user.isLocked ? 'Đã khóa' : 'Hoạt động'}</span><time>{new Date(user.createdAt).toLocaleDateString('vi-VN')}</time><button className="btn btn-secondary btn-sm" disabled={user.role === 'admin'} onClick={() => toggle(user._id)}>{user.isLocked ? <Unlock /> : <Lock />}{user.isLocked ? 'Mở khóa' : 'Khóa'}</button></div>)}</div></div>;
}
