from pathlib import Path
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.enum.style import WD_STYLE_TYPE
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "BaoCao"
OUT.mkdir(exist_ok=True)
DOCX = OUT / "BaoCao_DoAnCuoiKy_MERN_Phu_Thanh.docx"
PURPLE = "5B5BD6"
DARK = "182033"
MUTED = "6F7890"
LIGHT = "F3F3FC"
LINE = "DDE1EB"


def shade(cell, fill):
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = tc_pr.find(qn("w:shd"))
    if shd is None:
        shd = OxmlElement("w:shd")
        tc_pr.append(shd)
    shd.set(qn("w:fill"), fill)


def set_cell_margins(cell, top=90, start=110, bottom=90, end=110):
    tc = cell._tc
    tc_pr = tc.get_or_add_tcPr()
    tc_mar = tc_pr.first_child_found_in("w:tcMar")
    if tc_mar is None:
        tc_mar = OxmlElement("w:tcMar")
        tc_pr.append(tc_mar)
    for name, value in (("top", top), ("start", start), ("bottom", bottom), ("end", end)):
        node = tc_mar.find(qn(f"w:{name}"))
        if node is None:
            node = OxmlElement(f"w:{name}")
            tc_mar.append(node)
        node.set(qn("w:w"), str(value))
        node.set(qn("w:type"), "dxa")


def set_repeat_table_header(row):
    tr_pr = row._tr.get_or_add_trPr()
    tbl_header = OxmlElement("w:tblHeader")
    tbl_header.set(qn("w:val"), "true")
    tr_pr.append(tbl_header)


def set_cell_text(cell, text, bold=False, color=DARK, size=10):
    cell.text = ""
    p = cell.paragraphs[0]
    p.paragraph_format.space_after = Pt(0)
    r = p.add_run(str(text))
    r.bold = bold
    r.font.name = "Times New Roman"
    r.font.size = Pt(size)
    r.font.color.rgb = RGBColor.from_string(color)
    cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
    set_cell_margins(cell)


def add_table(doc, headers, rows, widths=None, font_size=9.5):
    table = doc.add_table(rows=1, cols=len(headers))
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.style = "Table Grid"
    table.autofit = False
    hdr = table.rows[0]
    set_repeat_table_header(hdr)
    for i, text in enumerate(headers):
        shade(hdr.cells[i], PURPLE)
        set_cell_text(hdr.cells[i], text, True, "FFFFFF", font_size)
        if widths:
            hdr.cells[i].width = Inches(widths[i])
    for row_index, row in enumerate(rows):
        cells = table.add_row().cells
        for i, text in enumerate(row):
            if row_index % 2:
                shade(cells[i], "F8F9FC")
            set_cell_text(cells[i], text, False, DARK, font_size)
            if widths:
                cells[i].width = Inches(widths[i])
    doc.add_paragraph().paragraph_format.space_after = Pt(0)
    return table


def add_heading(doc, text, level=1):
    p = doc.add_heading(text, level=level)
    p.paragraph_format.keep_with_next = True
    return p


def add_body(doc, text, bold_lead=None):
    p = doc.add_paragraph()
    p.style = doc.styles["Normal"]
    if bold_lead and text.startswith(bold_lead):
        r = p.add_run(bold_lead)
        r.bold = True
        p.add_run(text[len(bold_lead):])
    else:
        p.add_run(text)
    return p


def add_bullets(doc, items):
    for item in items:
        p = doc.add_paragraph(style="List Bullet")
        p.add_run(item)


def add_code(doc, text):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.LEFT
    p.paragraph_format.first_line_indent = Inches(0)
    p.paragraph_format.line_spacing = 1.0
    p.paragraph_format.left_indent = Inches(0.25)
    p.paragraph_format.right_indent = Inches(0.25)
    p.paragraph_format.space_before = Pt(3)
    p.paragraph_format.space_after = Pt(6)
    p_pr = p._p.get_or_add_pPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:fill"), "F2F4F8")
    p_pr.append(shd)
    for index, line in enumerate(text.splitlines()):
        if index:
            p.add_run().add_break()
        run = p.add_run(line)
        run.font.name = "Consolas"
        run.font.size = Pt(9)
        run.font.color.rgb = RGBColor.from_string("30384A")
    return p


def add_caption(doc, text):
    p = doc.add_paragraph(text)
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(3)
    p.paragraph_format.space_after = Pt(8)
    for r in p.runs:
        r.italic = True
        r.font.size = Pt(10)
        r.font.color.rgb = RGBColor.from_string(MUTED)
    return p


def add_picture(doc, relative, width=6.65, caption=None):
    path = ROOT / relative
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(4)
    p.paragraph_format.space_after = Pt(2)
    p.add_run().add_picture(str(path), width=Inches(width))
    if caption:
        add_caption(doc, caption)


def add_page_number(paragraph):
    paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = paragraph.add_run()
    begin = OxmlElement("w:fldChar")
    begin.set(qn("w:fldCharType"), "begin")
    instr = OxmlElement("w:instrText")
    instr.set(qn("xml:space"), "preserve")
    instr.text = "PAGE"
    separate = OxmlElement("w:fldChar")
    separate.set(qn("w:fldCharType"), "separate")
    end = OxmlElement("w:fldChar")
    end.set(qn("w:fldCharType"), "end")
    run._r.extend([begin, instr, separate, end])


def add_toc(doc):
    p = doc.add_paragraph()
    run = p.add_run()
    begin = OxmlElement("w:fldChar")
    begin.set(qn("w:fldCharType"), "begin")
    begin.set(qn("w:dirty"), "true")
    instr = OxmlElement("w:instrText")
    instr.set(qn("xml:space"), "preserve")
    instr.text = 'TOC \\o "1-3" \\h \\z \\u'
    separate = OxmlElement("w:fldChar")
    separate.set(qn("w:fldCharType"), "separate")
    placeholder = OxmlElement("w:t")
    placeholder.text = "Nhấn F9 để cập nhật mục lục"
    separate_run = OxmlElement("w:r")
    separate_run.append(placeholder)
    end = OxmlElement("w:fldChar")
    end.set(qn("w:fldCharType"), "end")
    run._r.append(begin)
    run._r.append(instr)
    run._r.append(separate)
    p._p.append(separate_run)
    run._r.append(end)


doc = Document()
section = doc.sections[0]
section.top_margin = Inches(0.7)
section.bottom_margin = Inches(0.7)
section.left_margin = Inches(0.85)
section.right_margin = Inches(0.75)
section.header_distance = Inches(0.3)
section.footer_distance = Inches(0.35)
section.different_first_page_header_footer = True

styles = doc.styles
normal = styles["Normal"]
normal.font.name = "Times New Roman"
normal.font.size = Pt(12.5)
normal.font.color.rgb = RGBColor.from_string(DARK)
normal.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
normal.paragraph_format.line_spacing = 1.25
normal.paragraph_format.space_after = Pt(6)
normal.paragraph_format.first_line_indent = Inches(0.25)
for name, size, color in (("Title", 26, PURPLE), ("Heading 1", 18, DARK), ("Heading 2", 15, PURPLE), ("Heading 3", 13, DARK)):
    style = styles[name]
    style.font.name = "Times New Roman"
    style.font.size = Pt(size)
    style.font.bold = True
    style.font.color.rgb = RGBColor.from_string(color)
    style.paragraph_format.space_before = Pt(12 if name != "Title" else 0)
    style.paragraph_format.space_after = Pt(6)
for list_name in ("List Bullet", "List Number"):
    styles[list_name].font.name = "Times New Roman"
    styles[list_name].font.size = Pt(12.5)
    styles[list_name].paragraph_format.space_after = Pt(4)

# Header/footer
header = section.header.paragraphs[0]
header.text = "LEARNHUB  |  BÁO CÁO ĐỒ ÁN MERN STACK"
header.alignment = WD_ALIGN_PARAGRAPH.RIGHT
for run in header.runs:
    run.font.name = "Arial"
    run.font.size = Pt(8)
    run.font.bold = True
    run.font.color.rgb = RGBColor.from_string(MUTED)
add_page_number(section.footer.paragraphs[0])
section.first_page_header.paragraphs[0].text = ""
section.first_page_footer.paragraphs[0].text = ""

# Cover page
p = doc.add_paragraph("TRƯỜNG ĐẠI HỌC CÔNG NGHỆ ĐỒNG NAI")
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
p.paragraph_format.space_after = Pt(2)
r = p.runs[0]; r.bold = True; r.font.name = "Times New Roman"; r.font.size = Pt(15)
p = doc.add_paragraph("KHOA CÔNG NGHỆ THÔNG TIN")
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = p.runs[0]; r.bold = True; r.font.name = "Times New Roman"; r.font.size = Pt(14); r.font.color.rgb = RGBColor.from_string(PURPLE)
doc.add_paragraph("\n")
p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
run = p.add_run("LEARNHUB")
run.bold = True; run.font.name = "Arial"; run.font.size = Pt(35); run.font.color.rgb = RGBColor.from_string(PURPLE)
p = doc.add_paragraph("HỆ THỐNG LỚP HỌC TRỰC TUYẾN")
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = p.runs[0]; r.bold = True; r.font.name = "Times New Roman"; r.font.size = Pt(22); r.font.color.rgb = RGBColor.from_string(DARK)
p = doc.add_paragraph("BÁO CÁO TIỂU LUẬN CUỐI KỲ")
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
p.paragraph_format.space_before = Pt(30)
r = p.runs[0]; r.bold = True; r.font.name = "Times New Roman"; r.font.size = Pt(18)
p = doc.add_paragraph("MÔN: LẬP TRÌNH WEB (MERN STACK)")
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = p.runs[0]; r.bold = True; r.font.name = "Times New Roman"; r.font.size = Pt(15); r.font.color.rgb = RGBColor.from_string(PURPLE)

table = doc.add_table(rows=6, cols=2)
table.alignment = WD_TABLE_ALIGNMENT.CENTER
table.autofit = False
cover_rows = [
    ("Hình thức", "Bài tập nhóm"),
    ("Sinh viên 1", "Phạm Văn Đức Phú – 1822031444"),
    ("Sinh viên 2", "Đỗ Tuấn Thành – 1822031313"),
    ("Lớp", "22DTH6"),
    ("Giảng viên", "Trần Sơn Hải"),
    ("GitHub", "github.com/1822031444-spec/online-classroom-mern-phu-thanh"),
]
for i, (left, right) in enumerate(cover_rows):
    table.rows[i].cells[0].width = Inches(1.45)
    table.rows[i].cells[1].width = Inches(4.8)
    shade(table.rows[i].cells[0], LIGHT)
    set_cell_text(table.rows[i].cells[0], left, True, PURPLE, 11)
    set_cell_text(table.rows[i].cells[1], right, False, DARK, 11)
table.rows[5].cells[1].paragraphs[0].runs[0].font.size = Pt(9.5)
doc.add_paragraph("\n")
p = doc.add_paragraph("ĐỒNG NAI, THÁNG 12 NĂM 2026")
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = p.runs[0]; r.bold = True; r.font.name = "Times New Roman"; r.font.size = Pt(12)
doc.add_page_break()

# TOC
p = doc.add_paragraph("MỤC LỤC")
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
p.paragraph_format.space_after = Pt(14)
r = p.runs[0]; r.bold = True; r.font.name = "Times New Roman"; r.font.size = Pt(19); r.font.color.rgb = RGBColor.from_string(PURPLE)
add_toc(doc)
doc.add_page_break()

add_heading(doc, "1. GIỚI THIỆU ĐỀ TÀI", 1)
add_heading(doc, "1.1. Bối cảnh và mục tiêu", 2)
add_body(doc, "Sự phát triển của học tập trực tuyến đặt ra nhu cầu về một hệ thống tập trung, nơi giảng viên có thể tổ chức khóa học và sinh viên có thể học tập theo tiến độ cá nhân. Nhóm xây dựng LearnHub bằng MERN Stack nhằm giải quyết đầy đủ luồng nghiệp vụ từ đăng nhập, phân quyền, tạo lớp, ghi danh đến giao bài, nộp bài và chấm điểm.")
add_body(doc, "Mục tiêu kỹ thuật của đồ án là vận dụng kiến trúc client–server, xây dựng RESTful API có kiểm soát truy cập, thiết kế lược đồ MongoDB bằng Mongoose và phát triển giao diện React responsive. Hệ thống phải dễ cài đặt, có dữ liệu mẫu, có kiểm thử và có tài liệu để người chấm có thể chạy lại độc lập.")

add_heading(doc, "1.2. Thành viên nhóm và sản phẩm bàn giao", 2)
add_table(doc, ["STT", "Họ và tên", "MSSV", "Vai trò thực hiện"], [
    ("1", "Phạm Văn Đức Phú", "1822031444", "Frontend, tích hợp API, kiểm thử và báo cáo"),
    ("2", "Đỗ Tuấn Thành", "1822031313", "Backend, cơ sở dữ liệu, chức năng phân quyền"),
], [0.45, 1.8, 1.25, 3.0], 10)
add_bullets(doc, [
    "Mã nguồn đầy đủ trên GitHub, có README và .gitignore đúng yêu cầu.",
    "Báo cáo định dạng DOCX và PDF, có mục lục, ERD, API và ảnh minh họa.",
    "Dữ liệu mẫu cho ba vai trò và lệnh chạy thử không cần MongoDB cài sẵn.",
])

add_heading(doc, "1.3. Công nghệ sử dụng", 2)
add_table(doc, ["Thành phần", "Công nghệ", "Mục đích"], [
    ("Frontend", "React 19, React Router, Context API, Axios, Vite", "Giao diện SPA, quản lý state và gọi REST API"),
    ("Backend", "Node.js, Express.js", "Xử lý nghiệp vụ và cung cấp API"),
    ("Database", "MongoDB, Mongoose", "Lưu dữ liệu dạng document và kiểm tra schema"),
    ("Security", "JWT, bcrypt", "Xác thực, băm mật khẩu và phân quyền"),
    ("Upload", "Multer", "Nhận tệp PDF và bài nộp, giới hạn 10 MB"),
    ("Testing", "Vitest, Supertest, MongoDB Memory Server", "Kiểm thử tích hợp API độc lập"),
], [1.0, 2.55, 3.0], 9.5)

add_heading(doc, "2. PHÂN TÍCH YÊU CẦU VÀ CHỨC NĂNG", 1)
add_heading(doc, "2.1. Các vai trò của hệ thống", 2)
add_table(doc, ["Vai trò", "Quyền chính", "Giới hạn"], [
    ("Admin", "Xem thống kê, quản lý người dùng, khóa/mở khóa và quản lý mọi khóa học", "Không được khóa tài khoản Admin"),
    ("Teacher", "CRUD khóa học của mình, đăng tài liệu, tạo bài tập, xem sinh viên và chấm điểm", "Không truy cập lớp của giảng viên khác"),
    ("Student", "Xem khóa học mở, ghi danh, học tài liệu, nộp bài và xem điểm", "Chỉ xem nội dung sau khi ghi danh"),
], [1.0, 4.0, 1.6], 9.5)

add_heading(doc, "2.2. Chức năng đã hoàn thành", 2)
features = [
    ("Xác thực", "Đăng ký sinh viên; đăng nhập; JWT; kiểm tra tài khoản khóa; tự động khôi phục phiên."),
    ("Khóa học", "Teacher/Admin tạo, xem, sửa, xóa; quản lý trạng thái draft/open/closed và sĩ số."),
    ("Ghi danh", "Student ghi danh lớp đang mở; chặn ghi danh trùng và chặn khi lớp đủ sĩ số."),
    ("Tài liệu", "Bài đọc, video link, website và PDF; kiểm soát quyền truy cập theo lớp."),
    ("Bài tập", "Teacher tạo/xóa bài tập; quy định hạn nộp, điểm tối đa và hình thức bài làm."),
    ("Bài nộp", "Student nộp văn bản hoặc tệp, nộp lại; Teacher chấm điểm và nhập nhận xét."),
    ("Quản trị", "Thống kê số người dùng, khóa học, lượt ghi danh, bài tập; khóa/mở tài khoản."),
    ("Trải nghiệm", "Giao diện responsive, trạng thái tải/lỗi, tìm kiếm, lọc và thông báo thao tác."),
]
add_table(doc, ["Nhóm chức năng", "Kết quả triển khai"], features, [1.35, 5.25], 9.5)

add_heading(doc, "2.3. Các quy tắc nghiệp vụ quan trọng", 2)
add_bullets(doc, [
    "Người dùng tự đăng ký luôn nhận vai trò Student; vai trò không được lấy từ request để tránh leo thang đặc quyền.",
    "Mỗi sinh viên chỉ có một bản ghi ghi danh cho một khóa học; ghi danh lại sẽ kích hoạt bản ghi cũ.",
    "Mỗi sinh viên chỉ có một bài nộp cho một bài tập; thao tác nộp lại cập nhật nội dung và đặt lại điểm chờ chấm.",
    "Teacher chỉ quản lý khóa học có trường teacher trùng với tài khoản hiện tại; Admin có thể quản lý toàn hệ thống.",
    "Tệp tải lên tối đa 10 MB và chỉ nhận PDF, Word, ZIP, TXT, PNG hoặc JPEG.",
])

add_heading(doc, "3. THIẾT KẾ KIẾN TRÚC HỆ THỐNG", 1)
add_heading(doc, "3.1. Kiến trúc MERN Stack", 2)
add_picture(doc, "docs/architecture.png", 6.7, "Hình 3.1. Kiến trúc và luồng xử lý của hệ thống LearnHub")
add_body(doc, "Client React gửi request qua Axios. Interceptor tự động gắn JWT vào header Authorization. Express tiếp nhận request, thực thi middleware xác thực và phân quyền trước khi chuyển đến controller. Controller xử lý nghiệp vụ thông qua Mongoose model, sau đó trả JSON để React cập nhật state và render giao diện tương ứng.")

add_heading(doc, "3.2. Tổ chức mã nguồn", 2)
add_code(doc, "client/src/\n├── components/      # Thành phần dùng chung\n├── context/         # AuthContext\n├── pages/           # Màn hình theo nghiệp vụ\n└── services/        # Axios API\n\nserver/src/\n├── models/          # Mongoose schemas\n├── controllers/     # Xử lý nghiệp vụ\n├── routes/          # REST endpoints\n├── middleware/      # JWT, role, upload, error\n├── config/          # Kết nối MongoDB\n└── utils/           # Token, AppError")
add_body(doc, "Cách tách lớp giúp route chỉ định nghĩa URL và middleware, controller tập trung vào nghiệp vụ, còn model quản lý lược đồ dữ liệu. Cấu trúc này thuận lợi cho kiểm thử, bảo trì và mở rộng chức năng mà không làm server.js trở nên quá lớn.")

add_heading(doc, "3.3. Luồng xác thực JWT", 2)
add_bullets(doc, [
    "Client gửi email và mật khẩu đến POST /api/auth/login.",
    "Server truy vấn User, so sánh mật khẩu với bcrypt hash và kiểm tra isLocked.",
    "Server tạo JWT chứa id và role, thời hạn mặc định 7 ngày.",
    "Client lưu token trong localStorage và Axios gắn Authorization: Bearer <token>.",
    "Middleware protect xác minh chữ ký token, tải người dùng hiện tại và từ chối tài khoản đã khóa.",
    "Middleware allowRoles kiểm tra quyền trước khi controller thực hiện nghiệp vụ.",
])

add_heading(doc, "4. THIẾT KẾ CƠ SỞ DỮ LIỆU", 1)
add_heading(doc, "4.1. Lược đồ ERD", 2)
add_picture(doc, "docs/erd.png", 6.7, "Hình 4.1. Các collection và quan hệ tham chiếu trong OnlineClassroomDB")
add_body(doc, "Hệ thống sử dụng sáu collection nghiệp vụ chính: Users, Courses, Enrollments, Materials, Assignments và Submissions. MongoDB lưu document linh hoạt, trong khi Mongoose cung cấp schema, enum, validation, index và populate để truy xuất các quan hệ tham chiếu.")

add_heading(doc, "4.2. Mô tả các collection", 2)
add_table(doc, ["Collection", "Trường quan trọng", "Ràng buộc/ý nghĩa"], [
    ("Users", "name, email, password, role, isLocked", "email unique; password select:false; role theo enum"),
    ("Courses", "title, code, teacher, status, maxStudents", "code unique; teacher tham chiếu Users"),
    ("Enrollments", "student, course, status, enrolledAt", "Unique compound index student + course"),
    ("Materials", "course, title, type, content, url", "type: pdf/video/article/link"),
    ("Assignments", "course, title, dueDate, maxScore", "Điểm tối đa từ 1 đến 1000"),
    ("Submissions", "assignment, student, text, fileUrl, score", "Unique assignment + student; score có thể null"),
], [1.1, 2.9, 2.6], 9)

add_heading(doc, "4.3. Toàn vẹn dữ liệu và xử lý xóa", 2)
add_body(doc, "MongoDB không tự động cascade như cơ sở dữ liệu quan hệ. Vì vậy controller xóa khóa học chủ động xóa Enrollments, Materials, Assignments và Submissions liên quan trong cùng luồng nghiệp vụ. Các unique compound index ngăn ghi danh trùng và ngăn sinh viên tạo nhiều bài nộp cho một bài tập.")

add_heading(doc, "5. TÀI LIỆU RESTFUL API", 1)
add_heading(doc, "5.1. Quy ước chung", 2)
add_body(doc, "Base URL khi chạy cục bộ: http://localhost:5000/api. Các endpoint bảo vệ yêu cầu header Authorization: Bearer <jwt_token>. Phản hồi thành công có success: true; lỗi có success: false và message mô tả bằng tiếng Việt.")
add_code(doc, '{\n  "success": false,\n  "message": "Bạn không có quyền thực hiện thao tác này."\n}')

add_heading(doc, "5.2. API xác thực và khóa học", 2)
add_table(doc, ["Method", "Endpoint", "Quyền", "Mô tả"], [
    ("POST", "/auth/register", "Public", "Đăng ký tài khoản Student"),
    ("POST", "/auth/login", "Public", "Đăng nhập và nhận JWT"),
    ("GET", "/auth/me", "Login", "Lấy người dùng hiện tại"),
    ("GET", "/courses", "Login", "Danh sách khóa học theo vai trò"),
    ("GET", "/courses/:id", "Login", "Chi tiết khóa học"),
    ("POST", "/courses", "Teacher/Admin", "Tạo khóa học"),
    ("PUT", "/courses/:id", "Owner/Admin", "Cập nhật khóa học"),
    ("DELETE", "/courses/:id", "Owner/Admin", "Xóa khóa học"),
], [0.82, 1.6, 1.15, 2.85], 8.8)

add_heading(doc, "5.3. API ghi danh, tài liệu và bài tập", 2)
add_table(doc, ["Method", "Endpoint", "Quyền", "Mô tả"], [
    ("POST", "/courses/:courseId/enroll", "Student", "Ghi danh khóa học"),
    ("GET", "/courses/enrollments/me", "Student", "Lớp đã ghi danh"),
    ("GET", "/courses/:courseId/students", "Owner/Admin", "Danh sách sinh viên"),
    ("POST", "/courses/:courseId/materials", "Owner/Admin", "Thêm tài liệu"),
    ("DELETE", "/materials/:id", "Owner/Admin", "Xóa tài liệu"),
    ("POST", "/courses/:courseId/assignments", "Owner/Admin", "Tạo bài tập"),
    ("POST", "/assignments/:id/submit", "Student", "Nộp hoặc nộp lại"),
    ("GET", "/assignments/:id/submissions", "Owner/Admin", "Danh sách bài nộp"),
    ("PUT", "/assignments/submissions/:id/grade", "Owner/Admin", "Chấm điểm"),
], [0.82, 2.2, 1.15, 2.25], 8.5)

add_heading(doc, "5.4. API quản trị", 2)
add_table(doc, ["Method", "Endpoint", "Quyền", "Mô tả"], [
    ("GET", "/admin/stats", "Admin", "Thống kê hệ thống"),
    ("GET", "/admin/users", "Admin", "Danh sách người dùng"),
    ("PATCH", "/admin/users/:id/toggle-lock", "Admin", "Khóa hoặc mở khóa tài khoản"),
], [0.8, 2.7, 1.0, 2.2], 9)

add_heading(doc, "6. GIAO DIỆN VÀ KẾT QUẢ CHỨC NĂNG", 1)
add_heading(doc, "6.1. Đăng nhập và tài khoản mẫu", 2)
add_picture(doc, "docs/screenshots/01-dang-nhap.png", 6.55, "Hình 6.1. Màn hình đăng nhập LearnHub và ba tài khoản dùng thử")
add_body(doc, "Màn hình đăng nhập trình bày rõ thông tin thương hiệu, trường email/mật khẩu và ba tài khoản dùng thử. Khi đăng nhập thành công, hệ thống điều hướng đến dashboard đúng vai trò; lỗi xác thực được hiển thị ngay trên form.")

add_heading(doc, "6.2. Dashboard của sinh viên", 2)
add_picture(doc, "docs/screenshots/02-tong-quan-sinh-vien.png", 6.55, "Hình 6.2. Tổng quan tiến độ và các khóa học của sinh viên")
add_body(doc, "Dashboard cho biết số khóa học, lịch học, bài tập cần xử lý và hiển thị các lớp đã ghi danh. Các thẻ khóa học cung cấp mã lớp, lịch học, sĩ số và liên kết truy cập nhanh.")

add_heading(doc, "6.3. Danh sách và tìm kiếm khóa học", 2)
add_picture(doc, "docs/screenshots/03-danh-sach-khoa-hoc.png", 6.55, "Hình 6.3. Danh sách khóa học đang mở")
add_body(doc, "Sinh viên có thể tìm theo tên, mã hoặc danh mục và lọc các lớp đã ghi danh. Server chỉ trả khóa học có trạng thái open cho Student, tránh để lộ các lớp đang ở trạng thái draft.")

add_heading(doc, "6.4. Chi tiết lớp học", 2)
add_picture(doc, "docs/screenshots/04-chi-tiet-lop-hoc.png", 6.55, "Hình 6.4. Thông tin lớp và quyền truy cập nội dung sau khi ghi danh")
add_body(doc, "Trang chi tiết tổ chức nội dung thành bốn tab: Tổng quan, Tài liệu, Bài tập và Sinh viên. Tab Sinh viên chỉ hiển thị cho chủ lớp hoặc Admin; Student chưa ghi danh chỉ xem mô tả và nút ghi danh.")

add_heading(doc, "6.5. Giảng viên quản lý bài tập", 2)
add_picture(doc, "docs/screenshots/05-giang-vien-quan-ly-bai-tap.png", 6.55, "Hình 6.5. Giảng viên tạo, xem bài nộp và xóa bài tập")
add_body(doc, "Giảng viên có thể tạo bài tập kèm hạn nộp, mô tả và điểm tối đa. Nút Bài nộp mở danh sách sinh viên đã nộp để nhập điểm và nhận xét; kết quả được hiển thị lại cho đúng sinh viên.")

add_heading(doc, "6.6. Quản trị người dùng", 2)
add_picture(doc, "docs/screenshots/06-quan-tri-nguoi-dung.png", 6.55, "Hình 6.6. Admin khóa/mở khóa tài khoản và kiểm tra vai trò")
add_body(doc, "Admin xem danh sách tài khoản, vai trò, trạng thái và ngày tạo. Tài khoản Admin không thể bị khóa; tài khoản đã khóa bị từ chối ngay cả khi JWT còn hạn.")

add_heading(doc, "7. HƯỚNG DẪN CÀI ĐẶT VÀ KHỞI CHẠY", 1)
add_heading(doc, "7.1. Yêu cầu môi trường", 2)
add_bullets(doc, [
    "Node.js phiên bản 20 trở lên và npm.",
    "MongoDB Community hoặc MongoDB Atlas; có thể dùng chế độ demo để không cần cài MongoDB.",
    "Git để clone repository và trình duyệt Chrome/Edge/Firefox mới.",
])

add_heading(doc, "7.2. Các bước cài đặt chuẩn", 2)
add_code(doc, "git clone https://github.com/1822031444-spec/online-classroom-mern-phu-thanh.git\ncd online-classroom-mern-phu-thanh\nnpm install")
add_body(doc, "Sao chép server/.env.example thành server/.env và thay JWT_SECRET bằng chuỗi bí mật riêng. Mẫu cấu hình:")
add_code(doc, "PORT=5000\nMONGODB_URI=mongodb://127.0.0.1:27017/OnlineClassroomDB\nJWT_SECRET=replace_with_a_long_random_secret\nJWT_EXPIRES_IN=7d\nCLIENT_URL=http://localhost:5173")
add_code(doc, "npm run seed\nnpm run dev")
add_body(doc, "Sau khi chạy, giao diện ở http://localhost:5173, API ở http://localhost:5000/api và health check ở http://localhost:5000/api/health.")

add_heading(doc, "7.3. Chạy thử nhanh không cần MongoDB cài sẵn", 2)
add_code(doc, "npm run demo")
add_body(doc, "Chế độ demo khởi tạo MongoDB tạm thời, seed bốn tài khoản, ba khóa học, tài liệu, bài tập và bài nộp mẫu. Khi dừng tiến trình, dữ liệu tạm thời được giải phóng. Chế độ này phù hợp để giảng viên chấm nhanh trên máy chưa cài MongoDB.")

add_heading(doc, "7.4. Tài khoản kiểm thử", 2)
add_table(doc, ["Vai trò", "Email", "Mật khẩu"], [
    ("Admin", "admin@lophoc.vn", "Admin@123"),
    ("Teacher", "teacher@lophoc.vn", "Teacher@123"),
    ("Student – Phú", "student@lophoc.vn", "Student@123"),
    ("Student – Thành", "thanh@lophoc.vn", "Student@123"),
], [1.6, 2.8, 2.0], 10)

add_heading(doc, "8. KIỂM THỬ VÀ ĐÁNH GIÁ", 1)
add_heading(doc, "8.1. Kiểm thử tự động", 2)
add_body(doc, "Backend được kiểm thử tích hợp bằng Vitest và Supertest trên MongoDB Memory Server. Mỗi lần test sử dụng database riêng, tạo dữ liệu seed và gọi trực tiếp các endpoint như một client thật.")
add_table(doc, ["STT", "Kịch bản", "Kết quả mong đợi", "Kết quả"], [
    ("1", "GET /api/health", "200 và success=true", "Đạt"),
    ("2", "Đăng ký kèm role=admin", "Server vẫn tạo Student", "Đạt"),
    ("3", "Student tạo khóa học", "403 Forbidden", "Đạt"),
    ("4", "Teacher tạo khóa học", "201 và trả course", "Đạt"),
    ("5", "Student ghi danh lớp mở", "201 và lưu Enrollment", "Đạt"),
    ("6", "Admin xem thống kê", "200 và đủ số liệu", "Đạt"),
], [0.45, 2.15, 2.75, 0.75], 9)
add_code(doc, "npm run check\n\nTest Files  1 passed (1)\nTests       6 passed (6)\n✓ 1772 modules transformed\n✓ built successfully")

add_heading(doc, "8.2. Kết quả kiểm tra bảo mật và build", 2)
add_bullets(doc, [
    "npm audit --omit=dev: 0 lỗ hổng trong dependency dùng khi chạy thật.",
    "Frontend production build thành công, không có lỗi biên dịch.",
    "Sáu ảnh chụp tự động bằng Chrome không ghi nhận page error hoặc console error.",
    "Mật khẩu không xuất hiện trong API response và bị loại khỏi Mongoose query mặc định.",
    "Repository không chứa .env, node_modules hoặc tệp tải lên của người dùng.",
])

add_heading(doc, "8.3. Hạn chế và hướng phát triển", 2)
add_bullets(doc, [
    "Tệp hiện lưu trên ổ đĩa server; khi triển khai thực tế nên chuyển sang Cloudinary, S3 hoặc dịch vụ object storage.",
    "Có thể bổ sung refresh token, xác minh email, quên mật khẩu và giới hạn số lần đăng nhập sai.",
    "Có thể bổ sung thông báo thời gian thực, thảo luận, lịch học, quiz và báo cáo tiến độ chi tiết.",
    "Khi số lượng dữ liệu tăng, cần phân trang, cache và chỉ mục tìm kiếm cho danh sách khóa học/người dùng.",
])

add_heading(doc, "9. GITHUB VÀ QUY CÁCH NỘP BÀI", 1)
add_heading(doc, "9.1. Repository", 2)
add_body(doc, "Mã nguồn được lưu tại repository công khai:")
p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = p.add_run("https://github.com/1822031444-spec/online-classroom-mern-phu-thanh")
r.bold = True; r.font.size = Pt(11); r.font.color.rgb = RGBColor.from_string(PURPLE)
add_body(doc, "Repository sử dụng nhánh main, có README hướng dẫn chạy, tài liệu API, ERD, ảnh chức năng và .gitignore. node_modules và .env không được push lên GitHub.")

add_heading(doc, "9.2. Hai thành phần nộp bài", 2)
add_table(doc, ["Thành phần", "Tên/đường dẫn", "Ghi chú"], [
    ("Báo cáo PDF", "BaoCao_DoAnCuoiKy_MERN_Phu_Thanh.pdf", "Nộp trực tiếp lên hệ thống"),
    ("Mã nguồn", "Link GitHub trong báo cáo", "Repository công khai, giảng viên có thể clone"),
], [1.3, 3.4, 1.7], 9.5)

add_heading(doc, "10. KẾT LUẬN", 1)
add_body(doc, "Nhóm đã hoàn thành hệ thống lớp học trực tuyến LearnHub theo đúng yêu cầu MERN Stack. Sản phẩm có kiến trúc client–server rõ ràng, MongoDB schema đầy đủ, xác thực JWT, phân quyền ba vai trò và các chức năng cốt lõi cho toàn bộ vòng đời khóa học. Giao diện responsive, có trạng thái tải/lỗi và dữ liệu mẫu giúp người dùng trải nghiệm ngay.")
add_body(doc, "Quá trình thực hiện giúp nhóm củng cố kỹ năng thiết kế RESTful API, mô hình hóa dữ liệu NoSQL, tổ chức React state, bảo vệ route và kiểm thử tích hợp. Mã nguồn, báo cáo và hướng dẫn cài đặt đã được chuẩn hóa để thuận tiện cho việc chấm điểm, bảo trì và phát triển tiếp trong tương lai.")

add_heading(doc, "PHỤ LỤC A. CÁC LỆNH THƯỜNG DÙNG", 1)
add_table(doc, ["Lệnh", "Ý nghĩa"], [
    ("npm install", "Cài toàn bộ dependency của root, client và server"),
    ("npm run dev", "Chạy client và server với MongoDB cấu hình trong .env"),
    ("npm run demo", "Chạy nhanh với MongoDB tạm và dữ liệu mẫu"),
    ("npm run seed", "Tạo tài khoản, khóa học và bài tập mẫu"),
    ("npm run test", "Chạy 6 kiểm thử tích hợp API"),
    ("npm run build", "Build React production"),
    ("npm run check", "Chạy test rồi build để kiểm tra toàn bộ"),
], [2.0, 4.4], 10)

doc.core_properties.title = "Báo cáo đồ án cuối kỳ MERN – LearnHub"
doc.core_properties.subject = "Hệ thống lớp học trực tuyến"
doc.core_properties.author = "Phạm Văn Đức Phú; Đỗ Tuấn Thành"
doc.core_properties.keywords = "MERN, MongoDB, Express, React, Node.js, Online Classroom"
doc.save(DOCX)
print(DOCX)
