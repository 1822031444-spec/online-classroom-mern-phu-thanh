# LEARNHUB – HỆ THỐNG LỚP HỌC TRỰC TUYẾN

Đồ án cuối kỳ môn **Lập trình Web (MERN Stack)**.

| Thành viên | Mã số sinh viên |
|---|---:|
| Phạm Văn Đức Phú | 1822031444 |
| Đỗ Tuấn Thành | 1822031313 |

**Repository:** https://github.com/1822031444-spec/online-classroom-mern-phu-thanh

LearnHub là nền tảng lớp học trực tuyến dành cho ba vai trò: Quản trị viên, Giảng viên và Sinh viên. Hệ thống sử dụng JWT để xác thực, phân quyền API ở server và cung cấp đầy đủ quy trình tạo lớp, ghi danh, đăng tài liệu, giao bài, nộp bài và chấm điểm.

![Màn hình đăng nhập](docs/screenshots/01-dang-nhap.png)

## 1. Công nghệ sử dụng

- **Frontend:** React 19, React Router, Context API, Axios, Lucide Icons, Vite.
- **Backend:** Node.js, Express.js, kiến trúc Routes – Controllers – Models.
- **Cơ sở dữ liệu:** MongoDB, Mongoose.
- **Bảo mật:** JWT, bcrypt, middleware xác thực và phân quyền theo vai trò.
- **Tệp tải lên:** Multer, giới hạn 10 MB và kiểm soát định dạng.
- **Kiểm thử:** Vitest, Supertest, MongoDB Memory Server.

## 2. Chức năng chính

### Xác thực và phân quyền

- Đăng ký tài khoản sinh viên, đăng nhập bằng email và mật khẩu.
- Mật khẩu được băm bằng bcrypt; server cấp JWT có thời hạn.
- Middleware kiểm tra token, trạng thái khóa và vai trò trước khi xử lý API.

### Giảng viên

- Tạo, xem, cập nhật và xóa khóa học của mình.
- Đăng bài đọc, liên kết, video và tệp PDF vào từng khóa học.
- Tạo bài tập, xem danh sách sinh viên, xem bài nộp và chấm điểm kèm nhận xét.

### Sinh viên

- Xem các khóa học đang mở và ghi danh trực tuyến.
- Truy cập tài liệu sau khi ghi danh.
- Nộp bài bằng văn bản hoặc tệp, nộp lại và xem điểm/nhận xét.

### Quản trị viên

- Xem thống kê toàn hệ thống.
- Quản lý danh sách người dùng, khóa hoặc mở khóa tài khoản.
- Quản lý toàn bộ danh mục khóa học.

## 3. Cài đặt và chạy dự án

Yêu cầu: Node.js 20 trở lên và MongoDB cục bộ hoặc MongoDB Atlas.

```bash
git clone https://github.com/1822031444-spec/online-classroom-mern-phu-thanh.git
cd online-classroom-mern-phu-thanh
npm install
```

Sao chép `server/.env.example` thành `server/.env`, sau đó cấu hình:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/OnlineClassroomDB
JWT_SECRET=thay_bang_chuoi_bi_mat_dai_va_ngau_nhien
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

Tạo dữ liệu mẫu và chạy ứng dụng:

```bash
npm run seed
npm run dev
```

- Giao diện: http://localhost:5173
- REST API: http://localhost:5000/api
- Kiểm tra server: http://localhost:5000/api/health

### Chạy thử không cần cài MongoDB

```bash
npm run demo
```

Lệnh này sử dụng một tiến trình MongoDB tạm thời, tự tạo dữ liệu mẫu và chạy đồng thời client/server. Dữ liệu sẽ được làm mới khi dừng ứng dụng.

## 4. Tài khoản mẫu

| Vai trò | Email | Mật khẩu |
|---|---|---|
| Quản trị viên | admin@lophoc.vn | Admin@123 |
| Giảng viên | teacher@lophoc.vn | Teacher@123 |
| Sinh viên – Phú | student@lophoc.vn | Student@123 |
| Sinh viên – Thành | thanh@lophoc.vn | Student@123 |

## 5. Kiểm thử và build

```bash
npm run test
npm run build
npm run check
```

`npm run check` chạy toàn bộ kiểm thử API trước, sau đó build React ở chế độ production. Hiện có 6 kiểm thử tích hợp bao phủ health check, đăng ký, JWT/phân quyền, tạo khóa học, ghi danh và thống kê quản trị.

## 6. Cấu trúc thư mục

```text
online-classroom-mern-phu-thanh/
├── client/                       # React + Vite
│   └── src/
│       ├── components/           # Layout, CourseCard, Route guard...
│       ├── context/              # AuthContext quản lý phiên đăng nhập
│       ├── pages/                # Các màn hình theo vai trò
│       └── services/             # Axios và interceptor JWT
├── server/                       # Node.js + Express
│   ├── src/
│   │   ├── config/               # Kết nối MongoDB
│   │   ├── controllers/          # Xử lý nghiệp vụ
│   │   ├── middleware/           # Auth, role, upload, error
│   │   ├── models/               # Mongoose schemas
│   │   ├── routes/               # REST API routes
│   │   └── utils/                # AppError, token, asyncHandler
│   └── tests/                    # Kiểm thử API
├── docs/
│   ├── API.md                    # Tài liệu endpoint
│   ├── ERD.md                    # Mô tả lược đồ dữ liệu
│   └── screenshots/              # Ảnh minh họa chức năng
└── README.md
```

## 7. Tài liệu dự án

- [Danh sách REST API](docs/API.md)
- [Lược đồ cơ sở dữ liệu](docs/ERD.md)
- Báo cáo PDF và DOCX nằm trong thư mục `BaoCao/` của gói bài nộp.

> Lưu ý: `.env`, `node_modules` và tệp người dùng tải lên đã được loại khỏi Git bằng `.gitignore`.
