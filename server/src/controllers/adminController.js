import User from '../models/User.js';
import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import Assignment from '../models/Assignment.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';

export const listUsers = asyncHandler(async (_req, res) => {
  const users = await User.find().sort({ createdAt: -1 }).lean();
  res.json({ success: true, users });
});

export const toggleLock = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new AppError('Không tìm thấy người dùng.', 404);
  if (user.role === 'admin') throw new AppError('Không thể khóa tài khoản quản trị viên.', 400);
  user.isLocked = !user.isLocked;
  await user.save();
  res.json({ success: true, user, message: user.isLocked ? 'Đã khóa tài khoản.' : 'Đã mở khóa tài khoản.' });
});

export const dashboardStats = asyncHandler(async (_req, res) => {
  const [users, courses, enrollments, assignments] = await Promise.all([
    User.countDocuments(), Course.countDocuments(), Enrollment.countDocuments({ status: 'active' }), Assignment.countDocuments(),
  ]);
  res.json({ success: true, stats: { users, courses, enrollments, assignments } });
});
