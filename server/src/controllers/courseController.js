import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import Material from '../models/Material.js';
import Assignment from '../models/Assignment.js';
import Submission from '../models/Submission.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';

async function assertCanManage(courseId, user) {
  const course = await Course.findById(courseId);
  if (!course) throw new AppError('Không tìm thấy khóa học.', 404);
  const owner = course.teacher.toString() === user._id.toString();
  if (user.role !== 'admin' && !owner) throw new AppError('Bạn không quản lý khóa học này.', 403);
  return course;
}

export const listCourses = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.mine === 'true' && req.user.role === 'teacher') filter.teacher = req.user._id;
  else if (req.user.role === 'student') filter.status = 'open';
  else if (req.query.status) filter.status = req.query.status;

  const courses = await Course.find(filter).populate('teacher', 'name email avatarColor').sort({ createdAt: -1 }).lean();
  const ids = courses.map((course) => course._id);
  const counts = await Enrollment.aggregate([
    { $match: { course: { $in: ids }, status: 'active' } },
    { $group: { _id: '$course', count: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((item) => [item._id.toString(), item.count]));
  let enrolled = new Set();
  if (req.user.role === 'student') {
    const rows = await Enrollment.find({ student: req.user._id, status: 'active' }).select('course');
    enrolled = new Set(rows.map((row) => row.course.toString()));
  }
  res.json({
    success: true,
    courses: courses.map((course) => ({
      ...course,
      enrolledCount: countMap.get(course._id.toString()) || 0,
      isEnrolled: enrolled.has(course._id.toString()),
    })),
  });
});

export const getCourse = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id).populate('teacher', 'name email avatarColor').lean();
  if (!course) throw new AppError('Không tìm thấy khóa học.', 404);

  const isOwner = course.teacher._id.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';
  const enrollment = req.user.role === 'student'
    ? await Enrollment.findOne({ course: course._id, student: req.user._id, status: 'active' })
    : null;
  if (course.status !== 'open' && !isOwner && !isAdmin) throw new AppError('Khóa học chưa mở.', 403);

  const canAccessContent = isOwner || isAdmin || Boolean(enrollment);
  const [materials, assignments, enrolledCount] = await Promise.all([
    canAccessContent ? Material.find({ course: course._id }).sort({ order: 1, createdAt: 1 }).lean() : [],
    canAccessContent ? Assignment.find({ course: course._id }).sort({ dueDate: 1 }).lean() : [],
    Enrollment.countDocuments({ course: course._id, status: 'active' }),
  ]);

  let submissions = [];
  if (req.user.role === 'student' && assignments.length) {
    submissions = await Submission.find({ student: req.user._id, assignment: { $in: assignments.map((a) => a._id) } }).lean();
  }
  res.json({
    success: true,
    course: { ...course, enrolledCount, isEnrolled: Boolean(enrollment) },
    materials,
    assignments,
    submissions,
    canManage: isOwner || isAdmin,
  });
});

export const createCourse = asyncHandler(async (req, res) => {
  const { title, code, description, category, status, coverColor, schedule, maxStudents } = req.body;
  if (!title || !code || !description || !category) throw new AppError('Vui lòng nhập đủ thông tin khóa học.', 400);
  const course = await Course.create({
    title, code, description, category, status, coverColor, schedule, maxStudents,
    teacher: req.user.role === 'teacher' ? req.user._id : req.body.teacher || req.user._id,
  });
  res.status(201).json({ success: true, course });
});

export const updateCourse = asyncHandler(async (req, res) => {
  const course = await assertCanManage(req.params.id, req.user);
  const allowed = ['title', 'code', 'description', 'category', 'status', 'coverColor', 'schedule', 'maxStudents'];
  for (const key of allowed) if (req.body[key] !== undefined) course[key] = req.body[key];
  await course.save();
  res.json({ success: true, course });
});

export const deleteCourse = asyncHandler(async (req, res) => {
  const course = await assertCanManage(req.params.id, req.user);
  const assignments = await Assignment.find({ course: course._id }).select('_id');
  await Promise.all([
    Enrollment.deleteMany({ course: course._id }),
    Material.deleteMany({ course: course._id }),
    Submission.deleteMany({ assignment: { $in: assignments.map((a) => a._id) } }),
    Assignment.deleteMany({ course: course._id }),
    course.deleteOne(),
  ]);
  res.json({ success: true, message: 'Đã xóa khóa học.' });
});

export { assertCanManage };
