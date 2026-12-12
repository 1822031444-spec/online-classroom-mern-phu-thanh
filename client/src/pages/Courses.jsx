import { useEffect, useMemo, useState } from 'react';
import { BookOpen, Plus, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import api, { errorMessage } from '../services/api.js';
import CourseCard from '../components/CourseCard.jsx';

export default function Courses() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(user.role === 'teacher' ? '/courses?mine=true' : '/courses')
      .then(({ data }) => setCourses(data.courses)).catch((err) => setError(errorMessage(err))).finally(() => setLoading(false));
  }, [user.role]);
  const filtered = useMemo(() => courses.filter((course) => {
    const match = `${course.title} ${course.code} ${course.category}`.toLowerCase().includes(search.toLowerCase());
    return match && (filter === 'all' || (filter === 'enrolled' ? course.isEnrolled : course.status === filter));
  }), [courses, search, filter]);

  return (
    <div className="page-wrap">
      <header className="page-header"><div><span className="eyebrow">KHÓA HỌC</span><h1>{user.role === 'student' ? 'Khám phá khóa học' : 'Quản lý khóa học'}</h1><p>{user.role === 'student' ? 'Tìm khóa học phù hợp và bắt đầu học ngay.' : 'Tạo, cập nhật và theo dõi các lớp học của bạn.'}</p></div>{user.role === 'teacher' && <Link className="btn btn-primary" to="/courses/new"><Plus />Tạo khóa học</Link>}</header>
      <div className="toolbar"><div className="search-box"><Search /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Tìm theo tên, mã hoặc danh mục..." /></div><div className="filter-tabs"><button className={filter === 'all' ? 'active' : ''} onClick={() => setFilter('all')}>Tất cả</button>{user.role === 'student' && <button className={filter === 'enrolled' ? 'active' : ''} onClick={() => setFilter('enrolled')}>Đã ghi danh</button>}{user.role !== 'student' && <><button className={filter === 'open' ? 'active' : ''} onClick={() => setFilter('open')}>Đang mở</button><button className={filter === 'draft' ? 'active' : ''} onClick={() => setFilter('draft')}>Bản nháp</button></>}</div></div>
      {error && <div className="alert alert-error">{error}</div>}
      {loading ? <div className="empty-state"><span className="spinner" />Đang tải khóa học...</div> : filtered.length ? <div className="course-grid">{filtered.map((course) => <CourseCard course={course} key={course._id} />)}</div> : <div className="empty-state"><BookOpen /><h3>Không tìm thấy khóa học</h3><p>Hãy thay đổi từ khóa hoặc bộ lọc.</p></div>}
    </div>
  );
}
