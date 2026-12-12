# LƯỢC ĐỒ CƠ SỞ DỮ LIỆU

```mermaid
erDiagram
    USERS ||--o{ COURSES : teaches
    USERS ||--o{ ENROLLMENTS : enrolls
    COURSES ||--o{ ENROLLMENTS : has
    COURSES ||--o{ MATERIALS : contains
    COURSES ||--o{ ASSIGNMENTS : contains
    USERS ||--o{ SUBMISSIONS : submits
    ASSIGNMENTS ||--o{ SUBMISSIONS : receives

    USERS {
      ObjectId _id PK
      string name
      string email UK
      string password
      enum role
      boolean isLocked
    }
    COURSES {
      ObjectId _id PK
      string title
      string code UK
      ObjectId teacher FK
      enum status
      number maxStudents
    }
    ENROLLMENTS {
      ObjectId student FK
      ObjectId course FK
      enum status
      date enrolledAt
    }
    MATERIALS {
      ObjectId course FK
      string title
      enum type
      string content
      string url
    }
    ASSIGNMENTS {
      ObjectId course FK
      string title
      date dueDate
      number maxScore
    }
    SUBMISSIONS {
      ObjectId assignment FK
      ObjectId student FK
      string text
      string fileUrl
      number score
      string feedback
    }
```

## Ràng buộc chính

- `Users.email` và `Courses.code` là duy nhất.
- Cặp `Enrollments(student, course)` là duy nhất, ngăn ghi danh trùng.
- Cặp `Submissions(assignment, student)` là duy nhất; khi nộp lại hệ thống cập nhật bản ghi cũ.
- `Courses.teacher` tham chiếu giảng viên sở hữu khóa học.
- Xóa khóa học sẽ xóa kèm ghi danh, tài liệu, bài tập và bài nộp liên quan.
- Mật khẩu chỉ lưu dưới dạng bcrypt hash và bị loại khỏi query mặc định.
