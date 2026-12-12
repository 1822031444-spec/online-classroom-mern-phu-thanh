import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { assertCanManage } from './courseController.js';

export const enroll = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.courseId);
  if (!course || course.status !== 'open') throw new AppError('Khóa học không mở ghi danh.', 400);
  const activeCount = await Enrollment.countDocuments({ course: course._id, status: 'active' });
  if (activeCount >= course.maxStudents) throw new AppError('Lớp học đã đủ số lượng sinh viên.', 409);

  const existing = await Enrollment.findOne({ course: course._id, student: req.user._id });
  if (existing?.status === 'active') throw new AppError('Bạn đã ghi danh khóa học này.', 409);
  if (existing) {
    existing.status = 'active';
    existing.enrolledAt = new Date();
    await existing.save();
  } else {
    await Enrollment.create({ course: course._id, student: req.user._id });
  }
  res.status(201).json({ success: true, message: 'Ghi danh thành công.' });
});

export const myEnrollments = asyncHandler(async (req, res) => {
  const enrollments = await Enrollment.find({ student: req.user._id, status: 'active' })
    .populate({ path: 'course', populate: { path: 'teacher', select: 'name email' } })
    .sort({ enrolledAt: -1 });
  res.json({ success: true, enrollments });
});

export const courseStudents = asyncHandler(async (req, res) => {
  await assertCanManage(req.params.courseId, req.user);
  const enrollments = await Enrollment.find({ course: req.params.courseId, status: 'active' })
    .populate('student', 'name email avatarColor')
    .sort({ enrolledAt: 1 });
  res.json({ success: true, enrollments });
});
