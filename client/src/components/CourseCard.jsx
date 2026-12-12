import { ArrowRight, CalendarDays, Users } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function CourseCard({ course }) {
  return (
    <article className="course-card">
      <div className="course-cover" style={{ background: course.coverColor }}>
        <span>{course.category}</span>
        <strong>{course.code}</strong>
      </div>
      <div className="course-card-body">
        <h3>{course.title}</h3>
        <p>{course.description}</p>
        <div className="course-meta"><span><CalendarDays />{course.schedule}</span><span><Users />{course.enrolledCount || 0}/{course.maxStudents}</span></div>
        <div className="course-card-footer">
          <span className={`status status-${course.status}`}>{course.status === 'open' ? 'Đang mở' : course.status === 'draft' ? 'Bản nháp' : 'Đã đóng'}</span>
          <Link to={`/courses/${course._id}`}>{course.isEnrolled ? 'Vào lớp' : 'Xem chi tiết'}<ArrowRight /></Link>
        </div>
      </div>
    </article>
  );
}
