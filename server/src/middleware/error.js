import multer from 'multer';

export function notFound(req, res) {
  res.status(404).json({ success: false, message: `Không tìm thấy ${req.method} ${req.originalUrl}` });
}

export function errorHandler(error, _req, res, _next) {
  let status = error.statusCode || 500;
  let message = error.message || 'Đã xảy ra lỗi máy chủ.';

  if (error.name === 'ValidationError') {
    status = 400;
    message = Object.values(error.errors).map((item) => item.message).join(', ');
  }
  if (error.code === 11000) {
    status = 409;
    message = 'Dữ liệu đã tồn tại trong hệ thống.';
  }
  if (error.name === 'CastError') {
    status = 400;
    message = 'Mã dữ liệu không hợp lệ.';
  }
  if (error instanceof multer.MulterError) {
    status = 400;
    message = error.code === 'LIMIT_FILE_SIZE' ? 'Tệp vượt quá giới hạn 10 MB.' : error.message;
  }

  if (process.env.NODE_ENV !== 'test' && status >= 500) console.error(error);
  res.status(status).json({ success: false, message, details: error.details || undefined });
}
