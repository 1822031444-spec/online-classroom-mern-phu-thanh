import Material from '../models/Material.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { assertCanManage } from './courseController.js';

export const createMaterial = asyncHandler(async (req, res) => {
  await assertCanManage(req.params.courseId, req.user);
  const { title, type, content, url, order } = req.body;
  if (!title || !type) throw new AppError('Tên và loại tài liệu là bắt buộc.', 400);
  if (type === 'pdf' && !req.file) throw new AppError('Vui lòng chọn tệp PDF.', 400);
  if (['video', 'link'].includes(type) && !url) throw new AppError('Vui lòng nhập đường dẫn tài liệu.', 400);
  if (type === 'article' && !content) throw new AppError('Vui lòng nhập nội dung bài đọc.', 400);

  const material = await Material.create({
    course: req.params.courseId,
    title,
    type,
    content: content || '',
    url: req.file ? `/uploads/${req.file.filename}` : url || '',
    fileName: req.file?.originalname || '',
    order: Number(order) || 0,
    createdBy: req.user._id,
  });
  res.status(201).json({ success: true, material });
});

export const deleteMaterial = asyncHandler(async (req, res) => {
  const material = await Material.findById(req.params.id);
  if (!material) throw new AppError('Không tìm thấy tài liệu.', 404);
  await assertCanManage(material.course, req.user);
  await material.deleteOne();
  res.json({ success: true, message: 'Đã xóa tài liệu.' });
});
