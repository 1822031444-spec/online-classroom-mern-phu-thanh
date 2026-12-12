# TÀI LIỆU REST API

Base URL: `http://localhost:5000/api`

Các endpoint được bảo vệ nhận token theo định dạng:

```http
Authorization: Bearer <jwt_token>
```

## Xác thực

| Method | Endpoint | Quyền | Mô tả |
|---|---|---|---|
| POST | `/auth/register` | Công khai | Đăng ký tài khoản sinh viên |
| POST | `/auth/login` | Công khai | Đăng nhập và nhận JWT |
| GET | `/auth/me` | Đã đăng nhập | Lấy thông tin phiên hiện tại |

## Khóa học và ghi danh

| Method | Endpoint | Quyền | Mô tả |
|---|---|---|---|
| GET | `/courses` | Đã đăng nhập | Danh sách khóa học theo vai trò |
| GET | `/courses/:id` | Đã đăng nhập | Chi tiết khóa học, tài liệu, bài tập |
| POST | `/courses` | Teacher, Admin | Tạo khóa học |
| PUT | `/courses/:id` | Chủ lớp, Admin | Cập nhật khóa học |
| DELETE | `/courses/:id` | Chủ lớp, Admin | Xóa khóa học và dữ liệu liên quan |
| POST | `/courses/:courseId/enroll` | Student | Ghi danh khóa học đang mở |
| GET | `/courses/enrollments/me` | Student | Danh sách lớp đã ghi danh |
| GET | `/courses/:courseId/students` | Chủ lớp, Admin | Danh sách sinh viên của lớp |

## Tài liệu

| Method | Endpoint | Quyền | Mô tả |
|---|---|---|---|
| POST | `/courses/:courseId/materials` | Chủ lớp, Admin | Thêm bài đọc, link, video hoặc PDF |
| DELETE | `/materials/:id` | Chủ lớp, Admin | Xóa tài liệu |

Khi tải tệp, request dùng `multipart/form-data`, field tệp là `file`.

## Bài tập và bài nộp

| Method | Endpoint | Quyền | Mô tả |
|---|---|---|---|
| POST | `/courses/:courseId/assignments` | Chủ lớp, Admin | Tạo bài tập |
| DELETE | `/assignments/:id` | Chủ lớp, Admin | Xóa bài tập |
| POST | `/assignments/:id/submit` | Student đã ghi danh | Nộp/nộp lại văn bản hoặc tệp |
| GET | `/assignments/:id/submissions` | Chủ lớp, Admin | Xem các bài nộp |
| PUT | `/assignments/submissions/:id/grade` | Chủ lớp, Admin | Chấm điểm và nhận xét |

## Quản trị

| Method | Endpoint | Quyền | Mô tả |
|---|---|---|---|
| GET | `/admin/stats` | Admin | Thống kê tổng quan |
| GET | `/admin/users` | Admin | Danh sách người dùng |
| PATCH | `/admin/users/:id/toggle-lock` | Admin | Khóa hoặc mở khóa tài khoản |

## Cấu trúc phản hồi lỗi

```json
{
  "success": false,
  "message": "Bạn không có quyền thực hiện thao tác này."
}
```

Mã trạng thái chính: `200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`.
