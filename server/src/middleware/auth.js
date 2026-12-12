import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';

export const protect = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) throw new AppError('Vui lòng đăng nhập để tiếp tục.', 401);

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET || 'development-secret-change-me');
  } catch {
    throw new AppError('Phiên đăng nhập không hợp lệ hoặc đã hết hạn.', 401);
  }

  const user = await User.findById(payload.id);
  if (!user) throw new AppError('Tài khoản không còn tồn tại.', 401);
  if (user.isLocked) throw new AppError('Tài khoản đã bị quản trị viên khóa.', 403);
  req.user = user;
  next();
});

export function allowRoles(...roles) {
  return (req, _res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(new AppError('Bạn không có quyền thực hiện thao tác này.', 403));
    }
    next();
  };
}
