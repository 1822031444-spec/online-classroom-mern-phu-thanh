import { useEffect, useState } from 'react';
import { BookOpen, CalendarClock, ClipboardCheck, Plus, TrendingUp, UserCheck, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../services/api.js';
import CourseCard from '../components/CourseCard.jsx';

const roleCopy = {
  student: 'Tiếp tục học tập và hoàn thành bài tập đúng hạn.',
  teacher: 'Quản lý lớp học, tài liệu và tiến độ của sinh viên.',
  admin: 'Theo dõi hoạt động và quản trị toàn bộ hệ thống.',
};

export default function Dashboard() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const run = async () => {
      try {
        if (user.role === 'admin') {
          const { data } = await api.get('/admin/stats'); setStats(data.stats);
          const result = await api.get('/courses'); setCourses(result.data.courses.slice(0, 3));
        } else if (user.role === 'teacher') {
          const { data } = await api.get('/courses?mine=true'); setCourses(data.courses);
        } else {
          const { data } = await api.get('/courses/enrollments/me'); setCourses(data.enrollments.map((item) => ({ ...item.course, isEnrolled: true })));
        }
      } finally { setLoading(false); }
    };
    run();
  }, [user.role]);

  const adminCards = stats && [
    { label: 'Người dùng', value: stats.users, icon: Users, color: 'purple' },
    { label: 'Khóa học', value: stats.courses, icon: BookOpen, color: 'blue' },
    { label: 'Lượt ghi danh', value: stats.enrollments, icon: UserCheck, color: 'green' },
    { label: 'Bài tập', value: stats.assignments, icon: ClipboardCheck, color: 'orange' },
  ];

  return (
    <div className="page-wrap">
      <header className="page-header dashboard-header"><div><span className="eyebrow">TỔNG QUAN</span><h1>Xin chào, {user.name.split(' ').slice(-2).join(' ')}! 👋</h1><p>{roleCopy[user.role]}</p></div>{user.role === 'teacher' && <Link className="btn btn-primary" to="/courses/new"><Plus />Tạo khóa học</Link>}</header>
      {adminCards ? <section className="stats-grid">{adminCards.map((item) => <div className="stat-card" key={item.label}><span className={`stat-icon ${item.color}`}><item.icon /></span><div><strong>{item.value}</strong><span>{item.label}</span></div><TrendingUp className="trend" /></div>)}</section> : <section className="summary-strip"><div><BookOpen /><span><strong>{courses.length}</strong>Khóa học của bạn</span></div><div><CalendarClock /><span><strong>{user.role === 'teacher' ? '3' : '2'}</strong>Lịch học tuần này</span></div><div><ClipboardCheck /><span><strong>{user.role === 'teacher' ? '1' : '3'}</strong>Bài tập cần xử lý</span></div></section>}
      <section className="section-block"><div className="section-title"><div><h2>{user.role === 'student' ? 'Khóa học của tôi' : 'Khóa học gần đây'}</h2><p>{user.role === 'student' ? 'Truy cập nhanh các lớp bạn đã ghi danh.' : 'Theo dõi và quản lý nội dung đang hoạt động.'}</p></div><Link to="/courses">Xem tất cả</Link></div>
        {loading ? <div className="empty-state"><span className="spinner" />Đang tải dữ liệu...</div> : courses.length ? <div className="course-grid">{courses.slice(0, 3).map((course) => <CourseCard course={course} key={course._id} />)}</div> : <div className="empty-state"><BookOpen /><h3>Chưa có khóa học</h3><p>Hãy khám phá và ghi danh một khóa học phù hợp.</p><Link className="btn btn-primary" to="/courses">Khám phá khóa học</Link></div>}
      </section>
    </div>
  );
}
