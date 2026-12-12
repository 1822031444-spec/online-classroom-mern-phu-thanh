import User from '../models/User.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { signToken } from '../utils/token.js';

function publicUser(user) {
  return { id: user._id, name: user.name, email: user.email, role: user.role, avatarColor: user.avatarColor };
}

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) throw new AppError('Vui lòng nhập họ tên, email và mật khẩu.', 400);
  if (password.length < 6) throw new AppError('Mật khẩu phải có ít nhất 6 ký tự.', 400);
  if (await User.exists({ email: email.toLowerCase() })) throw new AppError('Email đã được sử dụng.', 409);

  const user = await User.create({ name, email, password, role: 'student' });
  res.status(201).json({ success: true, token: signToken(user), user: publicUser(user) });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw new AppError('Vui lòng nhập email và mật khẩu.', 400);

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(password))) throw new AppError('Email hoặc mật khẩu không đúng.', 401);
  if (user.isLocked) throw new AppError('Tài khoản đã bị quản trị viên khóa.', 403);

  res.json({ success: true, token: signToken(user), user: publicUser(user) });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ success: true, user: publicUser(req.user) });
});
