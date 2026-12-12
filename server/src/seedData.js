import User from './models/User.js';
import Course from './models/Course.js';
import Enrollment from './models/Enrollment.js';
import Material from './models/Material.js';
import Assignment from './models/Assignment.js';
import Submission from './models/Submission.js';

export async function seedDatabase({ reset = false } = {}) {
  if (reset) {
    await Promise.all([
      Submission.deleteMany(), Assignment.deleteMany(), Material.deleteMany(),
      Enrollment.deleteMany(), Course.deleteMany(), User.deleteMany(),
    ]);
  }
  if (await User.exists({ email: 'admin@lophoc.vn' })) {
    console.log('Seed skipped: demo data already exists.');
    return;
  }

  const [admin, teacher, student, student2] = await User.create([
    { name: 'Quản trị hệ thống', email: 'admin@lophoc.vn', password: 'Admin@123', role: 'admin', avatarColor: '#f59e0b' },
    { name: 'GV. Nguyễn Minh Anh', email: 'teacher@lophoc.vn', password: 'Teacher@123', role: 'teacher', avatarColor: '#5b5bd6' },
    { name: 'Phạm Văn Đức Phú', email: 'student@lophoc.vn', password: 'Student@123', role: 'student', avatarColor: '#0ea5e9' },
    { name: 'Đỗ Tuấn Thành', email: 'thanh@lophoc.vn', password: 'Student@123', role: 'student', avatarColor: '#10b981' },
  ]);

  const courses = await Course.create([
    {
      title: 'Lập trình Web với MERN Stack', code: 'WEB-MERN-01',
      description: 'Xây dựng ứng dụng web hiện đại với MongoDB, Express.js, React.js và Node.js. Khóa học đi từ RESTful API đến xác thực JWT và triển khai sản phẩm.',
      category: 'Lập trình Web', teacher: teacher._id, status: 'open', coverColor: '#5b5bd6',
      schedule: 'Thứ 3 • 18:00–20:30', maxStudents: 60,
    },
    {
      title: 'Cơ sở dữ liệu MongoDB', code: 'DB-MONGO-02',
      description: 'Thiết kế schema, truy vấn dữ liệu, aggregation pipeline và tối ưu chỉ mục cho các hệ thống NoSQL thực tế.',
      category: 'Cơ sở dữ liệu', teacher: teacher._id, status: 'open', coverColor: '#0f9d75',
      schedule: 'Thứ 5 • 18:00–20:30', maxStudents: 45,
    },
    {
      title: 'Thiết kế giao diện React', code: 'UI-REACT-03',
      description: 'Phát triển giao diện responsive với React Hooks, Context API và quy trình thiết kế trải nghiệm người dùng.',
      category: 'Frontend', teacher: teacher._id, status: 'open', coverColor: '#ec4899',
      schedule: 'Thứ 7 • 08:00–10:30', maxStudents: 50,
    },
  ]);
  const [mern, mongo, react] = courses;

  await Enrollment.create([
    { student: student._id, course: mern._id },
    { student: student._id, course: mongo._id },
    { student: student2._id, course: mern._id },
    { student: student2._id, course: react._id },
  ]);

  await Material.create([
    { course: mern._id, title: 'Giới thiệu kiến trúc MERN Stack', type: 'article', order: 1, createdBy: teacher._id, content: 'MERN là bộ công nghệ JavaScript toàn diện gồm MongoDB, Express.js, React.js và Node.js. Client trao đổi với RESTful API qua HTTP; server xác thực, xử lý nghiệp vụ và lưu dữ liệu bằng Mongoose.' },
    { course: mern._id, title: 'Video: Xây dựng RESTful API', type: 'video', order: 2, createdBy: teacher._id, url: 'https://www.youtube.com/watch?v=fgTGADljAeg' },
    { course: mern._id, title: 'Tài liệu React Hooks', type: 'link', order: 3, createdBy: teacher._id, url: 'https://react.dev/reference/react' },
    { course: mongo._id, title: 'MongoDB Data Modeling', type: 'link', order: 1, createdBy: teacher._id, url: 'https://www.mongodb.com/docs/manual/data-modeling/' },
    { course: react._id, title: 'Nguyên tắc thiết kế component', type: 'article', order: 1, createdBy: teacher._id, content: 'Mỗi component nên đảm nhiệm một trách nhiệm rõ ràng. Tách state dùng chung vào Context, giữ UI component đơn giản và luôn thiết kế cho màn hình nhỏ trước.' },
  ]);

  const assignments = await Assignment.create([
    { course: mern._id, title: 'Bài tập 01 – Thiết kế REST API', description: 'Thiết kế và cài đặt API CRUD cho tài nguyên khóa học. Nộp liên kết GitHub hoặc tệp ZIP.', dueDate: new Date('2027-01-05T16:59:00+07:00'), maxScore: 10, createdBy: teacher._id },
    { course: mern._id, title: 'Bài tập 02 – Xác thực JWT', description: 'Hoàn thiện đăng ký, đăng nhập, middleware xác thực và phân quyền theo vai trò.', dueDate: new Date('2027-01-12T16:59:00+07:00'), maxScore: 10, createdBy: teacher._id },
    { course: mongo._id, title: 'Bài tập Aggregation Pipeline', description: 'Viết pipeline tổng hợp số lượng ghi danh theo khóa học và giải thích từng stage.', dueDate: new Date('2027-01-09T16:59:00+07:00'), maxScore: 10, createdBy: teacher._id },
  ]);

  await Submission.create({
    assignment: assignments[0]._id,
    student: student2._id,
    text: 'Em gửi bài thiết kế REST API và mô tả các endpoint chính trong repository của nhóm.',
    score: 8.5,
    feedback: 'Cấu trúc route/controller tốt. Cần bổ sung kiểm tra dữ liệu đầu vào.',
    gradedBy: teacher._id,
    gradedAt: new Date(),
  });

  console.log(`Seed completed: ${admin.email}, ${teacher.email}, ${student.email}, ${student2.email}`);
}
