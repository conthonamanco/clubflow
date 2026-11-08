# Kế hoạch thực hiện PA#2 — ClubFlow Responsive Prototype

**Ngày lập:** 08/11/2026.  
**Trạng thái:** Đã triển khai ba màn hình, build và kiểm tra tự động; đã bổ sung 9 ảnh Browser thật và số đo. Scheduling 360 còn tràn ngang; QA tổng thể và tự chấm chưa hoàn tất. Chưa nộp Classroom.
**Học phần:** CSC13008 — 24KTPM1.  
**Quy mô:** Nhóm 2 thành viên; PA#2 chiếm 3% điểm học phần, chấm trên thang 100.  
**Hạn nộp:** 22:00, thứ Hai, ngày 09/11/2026, giờ Việt Nam (UTC+07:00).  
**Mốc nộp nội bộ:** Trước 20:00 ngày 09/11/2026.

| Thành viên | MSSV | Tài khoản sinh viên |
| --- | --- | --- |
| Trần Minh Hiển | 24127037 | 24127037@student.hcmus.edu.vn |
| Võ Nguyên Khoa | 24127191 | 24127191@student.hcmus.edu.vn |

## 1. Tài liệu căn cứ và mục tiêu

Kế hoạch được tổng hợp từ:

1. [PA2-rubric-responsive-prototype.md](PA2-rubric-responsive-prototype.md).
2. [ClubFlow-final-project-brief.pdf](ClubFlow-final-project-brief.pdf).
3. [ClubFlow_Business_Description-1.docx.md](ClubFlow_Business_Description-1.docx.md), phiên bản 1.1, gồm BR-01 đến BR-14.
4. [AI-LOG-TEMPLATE.md](AI-LOG-TEMPLATE.md).
5. [SELF_ASSESSMENT_REPORT template.pdf](<SELF_ASSESSMENT_REPORT template.pdf>).
6. Nội dung giao bài bổ sung: cách mở/chấm prototype, thành phần ZIP, cách đặt tên và tài khoản nộp bài.

Rubric là căn cứ chấm điểm PA#2. Final project brief xác định tính năng của ba màn hình và danh sách “Fix these”. Bản mô tả nghiệp vụ làm rõ logic, dữ liệu và quyền truy cập của dự án toàn kỳ. Không dùng các tính năng ngoài ba màn hình để thay thế yêu cầu PA#2.

Mục tiêu là hoàn thành đúng ba màn hình theo luồng:

**Create Recruitment Campaign → Application Review → Interview Scheduling.**

Ba màn hình phải liên kết đúng, có nội dung ClubFlow thực tế, dùng được ở 360, 768 và 1280 px, đạt W3C 0 errors và có bằng chứng kiểm tra. Nhóm sử dụng AI trong quá trình thực hiện, lưu prompt thật, ghi nhật ký và kiểm tra những gì AI tạo ra.

Các phần dưới giữ phạm vi và lịch dự kiến đã chốt. Tiến độ thực tế được cập nhật ở mục 1.1; kết quả phải đối chiếu với file trong `checks/`, không dùng kế hoạch làm bằng chứng đã đạt điểm. Các checkbox nghiệm thu chưa xác minh trong Browser vẫn để trống.

### 1.1. Tiến độ thực hiện ngày 08/11/2026

| Hạng mục | Kết quả thực tế | Bằng chứng / phần còn lại |
| --- | --- | --- |
| Repository, rules, brief và AI log | Đã tạo và commit rules trước khi triển khai | `AGENTS.md`, `brief.md`, `AI-LOG.md`, `.git`; giữ danh tính Git đang cấu hình của Hiển, ghi rõ Codex thực hiện |
| Ba màn hình và tích hợp | Đã triển khai React/Vite/CSS thuần; các thao tác chính hoạt động trong kiểm tra component | `src/`; nhật ký kiểm tra tại `checks/component-checks.json`; cần kiểm tra lại trong Browser thật |
| Nghiệp vụ và dữ liệu | 16 kiểm thử domain đạt; đủ sáu bộ demo, lưu/khôi phục, xếp lịch và khóa Confirmed | `tests/domain.test.js`, `checks/domain-tests.txt` |
| Build và tài nguyên | Build thành công; HTTP phục vụ đúng năm file build, có CV PDF cục bộ | `dist/`, `checks/build-assets.json`; chưa xác minh khi chặn mạng trong Browser |
| Semantic và Nu Validator | Ba bản HTML React SSR đạt 0 errors, 0 warnings bằng Nu cục bộ | `checks/validator-*.txt/json`; vẫn cần outerHTML từ Browser và Accessibility pane |
| Responsive / ảnh | Đã chụp đủ chín ảnh Browser full-page, đo clientWidth 360/768/1280 và lưu AX/hash; Scheduling 360 có scrollWidth 398 nên chưa đạt | `screenshots/README.md`, `checks/responsive-checks.md`, `checks/browser-evidence/`; các trạng thái lỗi/dialog khác vẫn chờ |
| Tài liệu và tự chấm | Đã có hướng dẫn, báo cáo kiểm tra và bản nháp tự chấm tiếng Anh | `PROTOTYPE.md`, `SELF_ASSESSMENT_REPORT.md`; chưa claim tổng điểm khi còn thiếu QA |
| Đóng gói và nộp | Đã tạo và giải nén thử gói review có source, dist và Git; so sánh byte, ZIP CRC và Git fsck đạt | `submission/ClubFlow-review.zip`, `submission/package-review.json`; chưa phải ZIP có tổng điểm, chưa upload Classroom |

Chi tiết và giới hạn kiểm chứng được ghi trong `checks/execution-status.md`. Các kiểm tra jsdom dùng DOM giả lập; không thay ảnh responsive, thao tác bàn phím native hay trình duyệt tắt mạng. Việc gửi HTML ra W3C công khai bị xét duyệt tự động từ chối; đã dùng Nu chính thức chạy cục bộ, không tải nội dung dự án lên dịch vụ ngoài.

**Cập nhật lượt tiếp tục mới:** Người dùng đã cho phép tiếp tục toàn bộ kế hoạch sau lượt chụp ảnh, đồng thời cho biết còn có kết quả/bản sửa bổ sung; đang chờ đường dẫn để đối chiếu. Chín ảnh hiện tại, JPEG gốc, metadata và năm file `dist/` đã vượt qua kiểm tra tính toàn vẹn bằng `scripts/audit-evidence.py`; source runtime chưa đổi so với commit chụp ảnh. Phiên hiện tại báo “The browser access host is unavailable”, nên chưa có lượt kiểm tra Browser mới. QA-SHOT-01 vẫn mở theo bằng chứng đang có; chưa chốt điểm hoặc ZIP cuối khi chưa kiểm tra kết quả bổ sung. Giới hạn chỉ chụp ảnh thuộc lượt trước, không còn là phạm vi yêu cầu hiện tại. Chi tiết: `checks/evidence-audit.json` và `checks/execution-status.md`.

## 2. Phương án kỹ thuật và phạm vi

### 2.1. Phương án đề xuất

Chọn **React + Vite + CSS thuần**, với ba hash route:

| Route | Màn hình | Người dùng làm gì |
| --- | --- | --- |
| `/#/` | Create Recruitment Campaign | Thiết lập đợt tuyển, lưu nháp, xem trước, công bố |
| `/#/review` | Application Review | Xem danh sách và duyệt từng hồ sơ |
| `/#/scheduling` | Interview Scheduling | Tạo, chỉnh sửa, kiểm tra và xác nhận lịch |

`index.html` là điểm vào đầu tiên. Hash route cho phép mở trực tiếp từng màn hình khi phục vụ `dist/` bằng static server mà không cần cấu hình rewrite cho từng đường dẫn.

React được chọn để các thao tác duyệt hồ sơ, cập nhật thống kê, sửa lịch và xác nhận có phản hồi thực trong trình duyệt, đồng thời có thể tiếp nối ở PA#3. HTML tĩnh vẫn là phương án được rubric cho phép; React là lựa chọn của kế hoạch này, không phải yêu cầu bắt buộc của môn.

### 2.2. Phần sẽ thực hiện

- Đúng ba màn hình Executive, không mở rộng thành dashboard hoặc cổng ứng viên riêng.
- Dữ liệu mẫu thống nhất và trạng thái dùng chung giữa các màn hình.
- Dùng `localStorage` để giữ dữ liệu đã lưu khi tải lại; khởi tạo và khôi phục các bộ dữ liệu theo mục 6.2–6.3, phân biệt bản đang sửa với bản đã lưu theo mục 6.6.
- Các thao tác chính có phản hồi và kiểm tra điều kiện: lưu/công bố, duyệt hồ sơ, tạo/chỉnh lịch, xác nhận.
- Mỗi route mở trực tiếp phải có nội dung hợp lệ, không phụ thuộc việc đã bấm qua màn trước.
- CSS, ảnh, biểu tượng, CV mẫu và tài nguyên cần thiết đều có trong bản build để chạy khi chặn mạng ngoài.
- Nộp cả source và bản build `dist/` cuối cùng.

### 2.3. Phần chưa xây dựng ở PA#2

- Backend, API, database và phân quyền máy chủ.
- Đăng nhập thật, đăng ký, khôi phục tài khoản, SSO hoặc xác minh sinh viên.
- Màn hình Applicant nộp hồ sơ/xem kết quả và màn hình Interviewer gửi đánh giá.
- Email, SMS, push, đồng bộ lịch bên ngoài hoặc trung tâm thông báo riêng.
- Nhiều CLB, nhiều đợt hoạt động song song, nhiều ngày/vòng phỏng vấn, nhiều interviewer trong một buổi.
- Tạo phòng động, đặt phòng trường, kiểm tra trùng lịch ngoài đợt hiện tại hoặc tối ưu lịch quy mô lớn.
- AI chấm CV, tự xếp hạng ứng viên, báo cáo nâng cao, audit log, chat, sự kiện, thanh toán hoặc ứng dụng di động.

Xử lý state trong trình duyệt là cách nhóm chọn để prototype có phản hồi rõ ràng. Không mô tả nó như một hệ thống backend hoặc cơ chế bảo mật production đã hoàn thành.

## 3. Ma trận rubric và bằng chứng

| # | Tiêu chí | Điểm tối đa | Điều kiện hoàn thành | Bằng chứng dự kiến |
| --- | --- | ---: | --- | --- |
| 1 | Three linked screens | 20 | Đủ tính năng ba màn hình; đúng luồng; liên kết hoạt động; không có lỗi “Fix these” | Ba route, `PROTOTYPE.md`, checklist luồng và “Fix these” |
| 2 | Responsive | 25 | Ba màn hình dùng được ở cả 360/768/1280 px; không tràn/cắt/đè; tap target đạt yêu cầu | Chín ảnh full-page, `checks/responsive-checks.md` |
| 3 | Semantic, valid HTML | 20 | W3C 0 errors trên từng màn hình; landmarks, headings, labels, buttons/links, alt đúng | Ba kết quả validator và kiểm tra Accessibility |
| 4 | Design you can check | 10 | Spacing thống nhất; body text ≥16 px; tương phản ≥4.5:1; tối đa một framework; CSS tự viết không `!important` | CSS, `PROTOTYPE.md`, kiểm tra thiết kế |
| 5 | Brief and rules file | 10 | Prompt thật có đủ ràng buộc; rules dùng chung ở root | `brief.md`, `AGENTS.md`, commit khởi đầu PA#2 |
| 6 | AI-LOG.md | 10 | Entry theo từng trang/nhiệm vụ; có yêu cầu, quyết định và check cụ thể | `AI-LOG.md`, commit liên quan |
| 7 | Commit history | 5 | Commit rules, ít nhất một commit/trang và một responsive pass; tác giả và thông điệp đúng | Thư mục `.git`, lịch sử commit |
| | **Tổng** | **100** | Chỉ tự chấm sau khi kiểm tra bản cuối | `SELF_ASSESSMENT_REPORT.md` |

Ba tiêu chí đầu chiếm 65 điểm, cần được ưu tiên trước trang trí hoặc hiệu ứng. Ảnh và báo cáo phải phản ánh bản nộp cuối; khi bằng chứng khác kết quả chạy của giảng viên, kết quả chạy thực tế là căn cứ chấm.

## 4. Cấu trúc repository dự kiến

```text
ClubFlow/
├── .git/
├── .gitignore
├── AGENTS.md
├── package.json
├── package-lock.json
├── index.html
├── plan.md
│
├── src/
│   ├── main.jsx
│   ├── App.jsx
│   ├── pages/
│   │   ├── CampaignPage.jsx
│   │   ├── ReviewPage.jsx
│   │   └── SchedulingPage.jsx
│   ├── components/
│   │   ├── AppShell.jsx
│   │   ├── StatusBadge.jsx
│   │   ├── ApplicationDetails.jsx
│   │   └── ConfirmationDialog.jsx
│   ├── data/
│   │   └── demoData.js
│   ├── state/
│   │   └── CampaignProvider.jsx
│   ├── domain/
│   │   ├── campaignValidation.js
│   │   └── scheduling.js
│   └── styles/
│       ├── tokens.css
│       └── styles.css
│
├── public/
│   └── assets/
│       └── cv/
│           └── sample-cv.pdf
│
├── dist/                         ← bản build cuối, bắt buộc trong ZIP
│   ├── index.html
│   └── assets/...
│
├── PROTOTYPE.md
├── brief.md
├── AI-LOG.md
├── SELF_ASSESSMENT_REPORT.md
│
├── screenshots/
│   ├── index-360.png
│   ├── index-768.png
│   ├── index-1280.png
│   ├── review-360.png
│   ├── review-768.png
│   ├── review-1280.png
│   ├── scheduling-360.png
│   ├── scheduling-768.png
│   └── scheduling-1280.png
│
└── checks/
    ├── validator-index.png
    ├── validator-review.png
    ├── validator-scheduling.png
    ├── responsive-checks.md
    ├── accessibility-checks.md
    ├── behavior-checks.md
    └── fix-these-checklist.md
```

Ghi chú:

- `dist/` do build sinh ra, không chỉnh trực tiếp để thay cho sửa source.
- `dist/` có thể bị Git ignore nhưng vẫn bắt buộc có trong ZIP; cần kiểm tra riêng khi đóng gói.
- Kết quả validator có thể là `.png` hoặc `.txt`, giữ đúng tên tương ứng từng màn hình.
- Các checklist Markdown trong `checks/` là đề xuất để thuận tiện kiểm chứng, không phải tên file bắt buộc của rubric.
- Tài liệu nguồn hiện có có thể giữ tại root hoặc một thư mục tham chiếu phù hợp; nếu di chuyển thì cập nhật liên kết liên quan.
- Không đưa `node_modules/`, file tạm hoặc dữ liệu nhạy cảm vào bài nộp.
- Giữ nguyên lịch sử repository nhóm nếu đã có; không xóa và dựng lại lịch sử.

## 5. Giai đoạn 1 — Chuẩn bị rules, brief và nhật ký

### 5.1. Việc cần làm trước khi triển khai màn hình

- [x] Dùng repository của nhóm, xác định người phụ trách từng phần; ghi riêng việc Codex thực hiện trong phiên này.
- [x] Chốt stack, route, cấu trúc dữ liệu và các file dùng chung.
- [x] Chốt hợp đồng dữ liệu, thao tác cập nhật state và các file dùng chung theo mục 6.5–6.6.
- [x] Viết `AGENTS.md` ở root.
- [x] Ghi yêu cầu thật và bản dịch được nhận diện rõ trong `brief.md`, không bịa prompt tiếng Anh.
- [x] Bắt đầu `AI-LOG.md` theo template.
- [x] Tạo commit khởi đầu PA#2 chứa rules và định hướng trước khi triển khai các trang.

### 5.2. Nội dung bắt buộc của rules và prompt

| Nhóm ràng buộc | Nội dung |
| --- | --- |
| Công nghệ | React + Vite + CSS thuần; xác định các dependency cần thiết từ đầu; không tự ý thêm dependency/framework |
| Responsive | Mobile first; breakpoints đã chốt; không dùng fixed width gây tràn; kiểm tra đủ ba kích thước |
| Thiết kế | Một spacing scale; chữ chính ≥16 px; tương phản ≥4.5:1; không `!important` trong CSS tự viết |
| Semantic | Landmarks; một `h1` mỗi màn hình; không nhảy cấp heading; label hiển thị và liên kết đúng input; ảnh có alt |
| Điều hướng | Anchor/router link cho chuyển màn hình; button cho hành động; không dùng `href="#"` làm đích giả |
| Dữ liệu | Cùng đợt tuyển; thống kê hồ sơ/ứng viên riêng; quyết định theo hồ sơ; không tạo hồ sơ khi điều hướng |
| Hoàn thành | Ba kích thước, W3C, Accessibility pane, mở trực tiếp từng route, chạy bản build khi chặn mạng ngoài |

Never list dùng chung cần cấm ít nhất: thêm framework ngoài React, phụ thuộc CDN, giấu tràn bằng `overflow-x: hidden` toàn trang, điều hướng bằng button chỉ gọi handler chuyển trang, nút/liên kết giả trên luồng chính, dữ liệu thật hoặc bí mật trong prompt, và mở rộng ngoài scope trước khi đủ ba màn hình.

### 5.3. Quy trình dùng AI

Mỗi nhiệm vụ theo thứ tự:

1. Giao prompt có đầu vào, file cần làm, ràng buộc và điều kiện đạt.
2. Kiểm tra kết quả trong trình duyệt hoặc bằng công cụ phù hợp.
3. Ghi nhận lỗi thực tế và giao yêu cầu sửa cụ thể nếu có.
4. Cập nhật AI log ngay trong quá trình làm.
5. Commit phần công việc đã kiểm tra, với thông điệp mô tả thay đổi.

Từ giai đoạn triển khai, gửi prompt bằng tiếng Anh để có thể chép nguyên văn vào `brief.md`. Không viết lại một prompt tốt hơn vào cuối rồi trình bày như prompt đã dùng. Nếu có nhiều prompt thì lưu theo thứ tự. Việc đọc/phân tích tài liệu và lập kế hoạch cũng có thể được ghi trung thực thành các nhiệm vụ trong AI log.

Mỗi entry AI log giữ đúng các trường: **Tool, Asked for, Kept, Changed, Rejected**. Khi có lỗi, ghi check phát hiện, điều đã yêu cầu sửa và commit có thể đối chiếu. Nếu không lỗi, ghi những check thật đã chạy. Không tạo hoặc bịa lỗi để làm nhật ký trông đầy đủ.

### 5.4. Điều kiện bàn giao trong từng giai đoạn

| Mốc | Điều kiện trước khi đánh dấu hoàn thành |
| --- | --- |
| Chuẩn bị | Có rules/brief, hợp đồng dữ liệu và action tại mục 6.5–6.6; người sửa file chung đã được xác định |
| App shell và dữ liệu | Mở trực tiếp cả ba route từ dữ liệu mặc định; shell dùng được ở 360/768/1280 px, có landmarks và liên kết đúng |
| Từng màn hình | Đủ hành vi chính; kiểm tra ở 360 px với tên dài và trạng thái lỗi/chi tiết mở; W3C trên HTML đã render đạt 0 errors; kiểm tra label, heading, focus và bàn phím; ghi kết quả thật trước khi bàn giao |
| Tích hợp | Các ca mục 10.3 đạt; số liệu và khóa chỉnh sửa nhất quán khi đi qua lại ba route và tải lại |
| Bản nộp | Kiểm tra lại đủ chín tổ hợp trên build cuối theo mục 11; evidence khớp bản đóng gói |

Kiểm tra sớm được ghi trong checklist với commit và trạng thái dữ liệu đã dùng. Kết quả đó giúp phát hiện lỗi khi triển khai; bằng chứng nộp bài vẫn phải lấy từ build cuối. Khi đổi CSS hoặc component dùng chung, kiểm tra lại các trang bị ảnh hưởng.

## 6. Giai đoạn 2 — Thiết kế giao diện và dữ liệu mẫu

### 6.1. Hệ thống thiết kế

| Thành phần | Quy ước đề xuất |
| --- | --- |
| CSS | CSS thuần, dùng token/custom properties chung |
| Spacing | 4, 8, 12, 16, 24, 32, 48, 64 px |
| Chữ chính | Tối thiểu 16 px, dùng font hệ thống để tránh phụ thuộc mạng |
| Breakpoints | Mobile mặc định; thay đổi bố cục từ 768 px và 1024 px |
| Kích thước kiểm tra | Chính xác 360, 768 và 1280 px |
| Tap target | Nút và link độc lập cao ít nhất 44 px tại 360 px; icon button nên đạt 44 × 44 px |
| Tương phản | Body text và button đạt ít nhất 4.5:1 |
| Trạng thái | Có chữ giải thích, không chỉ phân biệt bằng màu |
| CSS tự viết | Không `!important`; hạn chế giá trị spacing ngoài scale |
| Ngôn ngữ trang | Có thể dùng tiếng Việt; đặt ngôn ngữ tài liệu phù hợp |

Mỗi trang có trọng tâm rõ ràng: công bố đợt tuyển, duyệt hồ sơ, xử lý/xác nhận lịch. Desktop cần tận dụng chiều rộng thay vì kéo dài bố cục điện thoại.

### 6.2. Dữ liệu dùng chung

- Một campaign ID và một bộ thông tin đợt tuyển thống nhất trên cả ba màn hình.
- Timeline mẫu: mở đơn **01/11/2026 lúc 08:00**, đóng đơn **07/11/2026 lúc 22:00**, phỏng vấn **10/11/2026 từ 09:00 đến 12:00**, mặc định 20 phút/buổi, theo giờ Việt Nam.
- Dùng thời điểm tham chiếu cố định của từng bộ dữ liệu tại mục 6.3 để kiểm tra điều kiện đóng đơn; hiển thị rõ đây là dữ liệu mô phỏng và thời điểm đang dùng. Không để ngày chạy trên máy làm thay đổi kết quả demo.
- Không tạo hồ sơ ứng viên chỉ vì người dùng chuyển từ trang 1 sang trang 2. Hồ sơ mẫu đại diện cho các lượt nộp đã nhận sau khi công bố.
- Có tên dài và tên vị trí dài, ví dụ “Nguyễn Thị Hoàng Anh Phương” hoặc “Cộng tác viên Nội dung và Truyền thông Đa phương tiện”, để kiểm tra wrap.
- Danh sách interviewer tách biệt với danh sách applicant trong dữ liệu mẫu.
- CV mẫu là PDF cục bộ, mở được và không chứa dữ liệu cá nhân thật.

**Khởi tạo và khôi phục:**

1. Khi chưa có dữ liệu lưu, nạp bộ `review-pending` một lần ở state dùng chung, bất kể route được mở đầu tiên. Campaign đã Published; Review có 10 hồ sơ; Scheduling có sáu hồ sơ Shortlisted ở trạng thái Unassigned và đủ cấu hình để bắt đầu xếp lịch.
2. Khi có dữ liệu lưu hợp lệ, dùng dữ liệu đó cho cả ba route. Chuyển route không nạp lại seed, đổi tình huống, tạo hồ sơ hoặc tự duyệt hồ sơ.
3. App shell có mục thu gọn “Dữ liệu mô phỏng” để chọn và khôi phục một bộ tại mục 6.3. Đây là tiện ích demo trong ba màn hình, không thêm màn hình chính. Hỏi xác nhận trước khi thay dữ liệu đã lưu và phần đang sửa.
4. Khôi phục thay **toàn bộ** campaign, hồ sơ, phân công, lịch, thời điểm tham chiếu và state giao diện; không ghép dữ liệu mới vào bộ cũ. Dùng cùng campaign ID để mô tả các giai đoạn khác nhau, chỉ một bộ hoạt động tại một thời điểm.
5. Bộ Draft không có hồ sơ. Publish chỉ công bố cấu hình; Review và Scheduling khi đó hiển thị trạng thái rỗng có giải thích. Để mô phỏng giai đoạn đã nhận hồ sơ, người kiểm tra chủ động nạp `review-pending`; Applications chỉ điều hướng.
6. Dữ liệu lưu có `schemaVersion`. Nếu dữ liệu hỏng hoặc khác phiên bản, thông báo và cho khôi phục bộ mặc định. Nếu không ghi được `localStorage`, báo rõ dữ liệu chỉ còn trong phiên, không thông báo đã lưu thành công.

`PROTOTYPE.md` phải ghi bộ mặc định, cách bắt đầu từ Draft, bước nạp hồ sơ mẫu và cách khôi phục để kiểm tra lại. Nhãn Draft/Published trên Campaign phải phản ánh bộ đang hoạt động.

### 6.3. Các bộ tình huống kiểm tra

| Mã bộ dữ liệu | Trạng thái khởi đầu | Thời điểm tham chiếu, UTC+07:00 | Mục đích |
| --- | --- | --- | --- |
| `campaign-draft` | Draft; 0 hồ sơ; chưa có phân công | 31/10/2026 09:00 | Lưu nháp, Preview, Publish và trạng thái rỗng sau công bố |
| `review-pending` — mặc định | Published; 10 hồ sơ/9 ứng viên; 2 Pending Review, 6 Shortlisted, 2 Rejected; 6 Unassigned do chưa xếp | 08/11/2026 09:00 | Duyệt hồ sơ, cập nhật thống kê, bắt đầu lập lịch khi còn hồ sơ chờ duyệt |
| `schedule-conflicts` | Published; 10 hồ sơ/9 ứng viên; 8 Shortlisted, 2 Rejected; 4 Proposed, 2 Conflict, 2 Unassigned | 08/11/2026 09:00 | Sửa lịch và chặn xác nhận khi còn lỗi |
| `schedule-valid` | Published; 10 hồ sơ/9 ứng viên; 8 Shortlisted, 2 Rejected; 8 Proposed, 0 Conflict, 0 Unassigned | 08/11/2026 09:00 | Xác nhận thành công, sau đó kiểm tra khóa và tải lại |
| `applications-open` | Như `schedule-valid`, nhưng đơn chưa đóng tại thời điểm tham chiếu | 06/11/2026 12:00 | Cô lập điều kiện chặn xác nhận vì còn nhận đơn |
| `no-shortlisted` | Published; 10 hồ sơ/9 ứng viên; 10 Rejected; không có phân công | 08/11/2026 09:00 | Bỏ qua xác nhận lịch; không tạo trạng thái Confirmed giả |

Mỗi bộ là một snapshot đầy đủ, có thể khôi phục để kiểm tra lặp lại. Các hồ sơ mẫu được nộp trong thời gian nhận đơn, trước thời điểm tham chiếu; các quyết định cũng không được mang mốc tương lai. `applications-open` tái sử dụng dữ liệu hợp lệ đã chuẩn bị trước 06/11 lúc 12:00. Không trộn số liệu của nhiều bộ trong một giao diện hoặc một lần chụp bằng chứng.

Bộ `schedule-conflicts` có tám hồ sơ sang lịch:

- 4 Proposed.
- 2 Conflict: hai hồ sơ của cùng một sinh viên bị xếp trùng giờ dù khác vị trí, interviewer hoặc phòng.
- 2 Unassigned, có lý do cụ thể như thiếu interviewer phụ trách hoặc thiếu giờ rảnh chung.

Tổng `4 + 2 + 2 = 8` phải bằng số dòng. Cả hai buổi bị trùng đều đánh dấu Conflict. Phân biệt số phân công bị xung đột với số nhóm xung đột nếu hiển thị cả hai. Bộ lịch có xung đột có thể mô phỏng một bản nháp đã bị chỉnh thủ công; thuật toán sinh lịch hợp lệ không được cố ý tạo xung đột.

Giữ ID ổn định giữa các bộ có hồ sơ; dành `A01` và `A02` cho hai vị trí của cùng một ứng viên, đều Shortlisted trong `review-pending`, `schedule-conflicts`, `schedule-valid` và `applications-open`. Bộ mặc định có hai Pending Review và đủ số dòng để kiểm tra phân trang, ví dụ 5 dòng/trang. Lịch Confirmed được tạo bằng thao tác xác nhận thật từ `schedule-valid`, không cần một bộ dữ liệu riêng.

### 6.4. Quy tắc nghiệp vụ xuyên suốt

- Phân biệt **người ứng tuyển** và **hồ sơ ứng tuyển**. Một người nộp hai vị trí là hai hồ sơ nhưng một ứng viên.
- Khóa nghiệp vụ hồ sơ: ứng viên + đợt tuyển + vị trí; các quyết định theo từng hồ sơ.
- Phân biệt trạng thái CV, trạng thái lịch và kết quả tuyển cuối.
- Shortlisted chỉ có nghĩa qua vòng CV, chưa có lịch xác nhận và chưa trúng tuyển.
- Chỉ tiêu dùng để lập kế hoạch, không giới hạn số hồ sơ nhận trong thời gian mở đơn.
- Phòng chọn từ danh mục có sẵn; một phòng chỉ phục vụ một buổi tại cùng thời điểm.
- Trong dự án đầy đủ, ghi chú CV chỉ dành cho Executive; assessment dành cho interviewer được giao và Executive; applicant chỉ xem dữ liệu/kết quả được phép của mình. Không tuyên bố prototype frontend đã thực thi phân quyền máy chủ.

### 6.5. Hợp đồng dữ liệu và state

Hai thành viên dùng chung cấu trúc tối thiểu sau; chốt tên trường và action trước khi triển khai từng trang:

| Đối tượng | Trường và liên kết chính | Ràng buộc |
| --- | --- | --- |
| Campaign | `id`, `name`, `clubName`, `description`, `instructions`, `opensAt`, `closesAt`, `publishedAt`, `status`, `interviewStartAt`, `interviewEndAt`, `durationMinutes`, `activeRoomIds` | `status`: Draft hoặc Published; hai mốc phỏng vấn thuộc cùng một ngày; cấu hình chỉ lưu ở đây và được cả Campaign/Scheduling sử dụng |
| Position | `id`, `campaignId`, `departmentName`, `title`, `quota`, `description`, `requirements` | Thuộc đúng campaign; giữ ID khi sửa tên; chặn xóa nếu còn hồ sơ |
| Applicant | `id`, `studentId`, tên và thông tin sinh viên mẫu | Một người có một ID ổn định, kể cả khi có nhiều hồ sơ |
| Application | `id`, `campaignId`, `applicantId`, `positionId`, `submittedAt`, `reviewedAt`, `cvPath`, `sop`, `availability`, `cvStatus`, `internalNote` | Bộ ba applicant/campaign/position duy nhất; `cvStatus`: Pending Review, Shortlisted hoặc Rejected |
| Interviewer | `id`, `name`, `positionIds`, `availability` | Phân công theo vị trí; ID/người tách biệt Applicant |
| Room | `id`, `name` | Danh mục có sẵn; chỉ chọn phòng đang được bật trong campaign |
| Schedule | `campaignId`, `status`, `assignments`, `confirmedAt` | `status`: Draft hoặc Confirmed; mỗi assignment có `applicationId`, `interviewerId`, `roomId`, `startAt`, `endAt`; tối đa một assignment/hồ sơ |
| Metadata của bộ dữ liệu | `schemaVersion`, `scenarioId`, `referenceNow` | Lưu cùng toàn bộ snapshot; dùng cho khôi phục và tái hiện kiểm tra |

- Thời điểm lưu dưới dạng ISO 8601 có múi giờ `+07:00`; ngày phỏng vấn có thể dùng `YYYY-MM-DD`, khi kết hợp giờ phải quy về giờ Việt Nam. Khoảng thời gian dùng quy ước `[start, end)` để hai buổi liền kề không xung đột.
- State nghiệp vụ dùng chung nằm trong `CampaignProvider`. Các trang gọi action có tên rõ ràng cho lưu campaign, công bố, lưu quyết định/ghi chú, lưu lịch, xác nhận và khôi phục; không tự ghi các bản sao nghiệp vụ riêng.
- Tổng hồ sơ, ứng viên duy nhất, trạng thái CV, danh sách đủ điều kiện xếp lịch và số liệu lịch được tính từ dữ liệu gốc. Không lưu thêm bộ đếm độc lập ở từng trang.
- Proposed/Conflict/Unassigned là kết quả kiểm tra trên các hồ sơ Shortlisted hiện tại: chưa có assignment là Unassigned; có assignment sai ràng buộc là Conflict; hợp lệ là Proposed khi chưa xác nhận. Một dòng chỉ thuộc một nhóm; sau xác nhận hiển thị Confirmed.
- Bộ lọc, sắp xếp, trang hiện tại và hồ sơ đang mở là state giao diện; không làm thay đổi dữ liệu gốc. Danh sách rỗng vẫn có thông báo và điều hướng hợp lệ.

### 6.6. Lưu thay đổi và chuyển trạng thái

- Campaign và Scheduling có bản đang sửa tách khỏi snapshot đã lưu. Preview và kiểm tra tức thời dùng bản đang sửa; Save as Draft/Save Changes mới ghi thay đổi. Lưu nháp Campaign cho phép thiếu trường bắt buộc; Publish phải kiểm tra đầy đủ.
- Với Campaign đã Published, dùng Save Changes để sửa cấu hình được phép và kiểm tra tính hợp lệ như khi Publish; không chuyển ngược về Draft khi đã nhận hồ sơ. Publish thành công lưu cấu hình và trạng thái Published, không sinh hồ sơ mẫu.
- Save Changes ở Scheduling yêu cầu cấu hình chung hợp lệ, nhưng cho lưu bản nháp còn Conflict/Unassigned để tiếp tục xử lý. Việc lưu phải cập nhật cấu hình, phân công interviewer và lịch trong cùng snapshot.
- Quyết định CV được lưu khi bấm Shortlist/Reject; ghi chú có thao tác lưu rõ ràng. Các action cập nhật dữ liệu liên quan trong cùng một lần lưu snapshot.
- Khi còn thay đổi chưa lưu mà rời màn hình, cho chọn lưu, bỏ thay đổi hoặc ở lại; dùng cảnh báo rời trang khi tải lại/đóng tab. Khôi phục sau tải lại dựa vào snapshot đã lưu. Không báo Save Changes thành công nếu dữ liệu chưa được lưu.
- Chỉ mở bước xác nhận lịch sau khi đã lưu phần đang sửa. Kiểm tra điều kiện lần nữa lúc xác nhận cuối và lưu trạng thái Confirmed cùng lịch; không dựa vào trạng thái nút từ lần render trước.

| Thao tác trước Confirmed | Tác động bắt buộc lên dữ liệu liên quan |
| --- | --- |
| Shortlisted → Rejected | Xóa assignment của đúng hồ sơ khỏi lịch nháp đã lưu; kiểm tra lại xung đột của các buổi còn lại |
| Pending Review/Rejected → Shortlisted | Đưa hồ sơ vào danh sách cần xếp ở trạng thái Unassigned; không khôi phục một assignment cũ đã xóa |
| Lưu thay đổi ngày, khung giờ, thời lượng, phòng hoạt động hoặc phân công/giờ rảnh interviewer | Kiểm tra lại toàn bộ lịch; giữ assignment còn hợp lệ, đánh dấu Conflict kèm lý do cho assignment không hợp lệ; không tự dịch giờ hoặc tạo lại lịch |
| Sửa/gán thủ công một buổi | Kiểm tra lại cả lịch đang sửa, gồm các buổi dùng chung người/phòng; cập nhật cả hai phía nếu có trùng giờ |
| Generate/Regenerate | Xếp từ các hồ sơ Shortlisted hiện tại theo thứ tự cố định; hỏi trước khi thay bản nháp đã có; hủy thì giữ nguyên; kết quả mới là bản đang sửa cho đến Save Changes |
| Xác nhận thành công | Khóa cấu hình, nội dung hồ sơ, quyết định CV và mọi chỉnh sửa/tạo lại lịch, kể cả khi mở route trực tiếp hoặc tải lại |

Các action nghiệp vụ cũng phải kiểm tra khóa Confirmed, không chỉ dựa vào việc ẩn hoặc disable control. Khôi phục dữ liệu demo là thao tác đặt lại toàn bộ tình huống, không phải chức năng đổi lịch đã xác nhận.

## 7. Giai đoạn 3 — Màn hình Create Recruitment Campaign

### 7.1. Nội dung và hành vi

- [ ] Tên đợt tuyển, CLB, mô tả và hướng dẫn nộp hồ sơ.
- [ ] Thời điểm mở/đóng đơn thống nhất với các trang khác.
- [ ] Ban và vị trí: tên, chỉ tiêu, mô tả công việc, yêu cầu/kỹ năng.
- [ ] Thông tin ngày và khung phỏng vấn để chuẩn bị availability.
- [ ] Save as Draft lưu trạng thái nháp trong phạm vi prototype.
- [ ] Preview hiển thị nội dung ứng viên sẽ thấy, không mở thêm một màn hình chính ngoài scope.
- [ ] Publish kiểm tra điều kiện và phản hồi rõ ràng.
- [ ] Liên kết Applications mở đúng Review của cùng campaign.

### 7.2. Điều kiện kiểm tra

- Trường bắt buộc không được thiếu; thời điểm mở trước thời điểm đóng.
- Ngày/khung phỏng vấn hợp lệ, bắt đầu sau thời điểm đóng đơn; khung đủ dài cho ít nhất một buổi với thời lượng đã chọn. Kiểm tra lại khi sửa cấu hình ở Scheduling.
- Có ít nhất một vị trí; chỉ tiêu mỗi vị trí là số nguyên dương.
- Khi sai, giữ dữ liệu hợp lệ đã nhập và chỉ rõ mục cần sửa.
- Không xóa vị trí đang gắn với hồ sơ nếu làm mất liên kết nghiệp vụ.
- Có trạng thái nháp/công bố phù hợp với tình huống đang kiểm tra.
- Khi lịch đã Confirmed, cấu hình bị khóa theo nghiệp vụ.

**Đầu ra:** Trang Campaign dùng được, liên kết Review đúng, đạt điều kiện bàn giao từng màn hình tại mục 5.4, entry AI log và commit riêng.

## 8. Giai đoạn 4 — Màn hình Application Review

### 8.1. Nội dung và hành vi

- [ ] Tiêu đề Application Review đúng, không còn tiêu đề hoặc badge Draft của màn hình tạo đợt.
- [ ] Thống kê tổng hồ sơ, tổng ứng viên và trạng thái CV.
- [ ] Tìm kiếm, lọc theo vị trí/trạng thái, sắp xếp và phân trang.
- [ ] Danh sách thể hiện ứng viên, vị trí, thời điểm nộp, trạng thái.
- [ ] Chi tiết hồ sơ có thông tin sinh viên, SOP, CV, mốc nộp/duyệt, ghi chú nội bộ.
- [ ] CV mở được từ file cục bộ.
- [ ] Shortlist/Reject cập nhật đúng một hồ sơ và số liệu liên quan.
- [ ] Xuất CSV theo phạm vi lọc, với thông tin phù hợp.
- [ ] Đóng chi tiết giữ bộ lọc hiện tại.
- [ ] Khi có Shortlisted, liên kết Continue mở Scheduling cùng đợt.

### 8.2. Drawer responsive

| Chiều rộng | Bố cục |
| --- | --- |
| 1280 px | Danh sách và panel cạnh nhau nếu đủ chỗ đọc |
| 768 px | Chuyển thành một cột nếu hai cột quá chật |
| 360 px | Chi tiết nằm trong luồng trang, dưới danh sách hoặc ngay sau mục được chọn |

Không dùng overlay che phần lớn danh sách. Thông tin và thao tác phải tiếp cận được khi panel đang mở.

### 8.3. Điều kiện kiểm tra

- Một người có hai hồ sơ: quyết định hồ sơ A không đổi hồ sơ B.
- Tổng hồ sơ tính theo bản ghi; tổng ứng viên tính theo người khác nhau.
- Nếu thống kê theo bộ lọc, ghi rõ phạm vi.
- Chỉ hồ sơ Shortlisted của đúng campaign được đưa sang Scheduling.
- Đổi quyết định CV cập nhật lịch theo mục 6.6; không còn assignment của hồ sơ vừa bị loại.
- Không để ghi chú CV trở thành nội dung hiển thị công khai hoặc gộp vào xuất dữ liệu không phù hợp.
- Khi lịch Confirmed, quyết định CV và nội dung hồ sơ không còn chỉnh sửa.

**Đầu ra:** Trang Review, drawer responsive, CSV, đạt điều kiện bàn giao từng màn hình tại mục 5.4, entry AI log và commit riêng.

## 9. Giai đoạn 5 — Màn hình Interview Scheduling

### 9.1. Nội dung và hành vi

- [ ] Ngày phỏng vấn, khoảng giờ, thời lượng chung 15/20/30 phút.
- [ ] Phân công interviewer theo vị trí; một người có thể phụ trách nhiều vị trí.
- [ ] Nhập/chỉnh thời gian rảnh interviewer; sử dụng availability ứng viên từ dữ liệu mẫu.
- [ ] Chọn phòng từ danh mục có sẵn.
- [ ] Generate tạo lịch cho hồ sơ Shortlisted bằng cách chọn tuần tự tổ hợp hợp lệ đầu tiên.
- [ ] Proposed, Conflict, Unassigned và lý do cụ thể.
- [ ] Edit, Resolve, Assign Slot; kiểm tra lại sau mỗi thay đổi.
- [ ] Hỏi xác nhận trước khi tạo lại và thay thế bản nháp đang có.
- [ ] Save Changes lưu nháp, không tự xác nhận.
- [ ] Xuất bảng lịch ra file có thể mở được.
- [ ] Approve & Confirm kiểm tra điều kiện và hiển thị tóm tắt trước xác nhận.
- [ ] Confirmed chuyển các phần liên quan sang read-only.

### 9.2. Ràng buộc xếp lịch

- Mỗi hồ sơ tối đa một buổi; mỗi buổi đúng một interviewer.
- Interviewer phải phụ trách vị trí của hồ sơ.
- Buổi nằm trọn trong khoảng giờ đợt và phù hợp giờ rảnh của hai bên.
- Mọi buổi cùng thời lượng đã chọn.
- Hai buổi giao nhau không được chung ứng viên, interviewer hoặc phòng.
- So ứng viên theo người, kể cả khi có hai hồ sơ ở hai vị trí.
- Hai buổi liền kề như 09:00–09:20 và 09:20–09:40 được phép.
- Không xếp được thì giữ Shortlisted, đánh dấu Unassigned và nêu lý do; không tự Reject.
- Thuật toán chỉ cần first-fit theo thứ tự xác định, không mở rộng thành bài toán tối ưu.
- Thứ tự xét: hồ sơ theo `submittedAt` rồi `id`, khung giờ tăng dần, interviewer theo ID, phòng theo ID. Các slot sinh từ đầu khung với bước bằng thời lượng chung; bỏ phần cuối không đủ thời lượng. Cùng dữ liệu đầu vào phải cho cùng kết quả.
- Lý do Unassigned phải phản ánh tình trạng đang xét: chưa xếp, thiếu người phụ trách, không có giờ rảnh chung hoặc không còn tổ hợp người/phòng/giờ trống trong bản nháp. First-fit không cam kết tìm được lịch tối ưu.

### 9.3. Điều kiện xác nhận

Chỉ xác nhận khi đồng thời:

1. Đã đóng đơn.
2. Toàn bộ hồ sơ đã được duyệt.
3. Mỗi hồ sơ Shortlisted có đúng một phân công hợp lệ.
4. Còn 0 Unassigned và 0 Conflict.

Nếu chưa đạt, chỉ rõ mục cần xử lý và giữ bản nháp. Nếu không có hồ sơ Shortlisted, bỏ qua xác nhận lịch. Sau xác nhận, khóa cấu hình đợt, nội dung hồ sơ, quyết định CV và lịch; phần đánh giá và kết quả cuối thuộc giai đoạn sau.

Không diễn giải xác nhận lịch là công bố trúng tuyển. Thống kê phải cập nhật từ dữ liệu thật của prototype sau mỗi lần thay đổi.

**Đầu ra:** Trang Scheduling, kiểm tra xung đột, xuất lịch, luồng xác nhận, đạt điều kiện bàn giao từng màn hình tại mục 5.4, entry AI log và commit riêng.

## 10. Giai đoạn 6 — Tích hợp và kiểm tra “Fix these”

### 10.1. Kiểm tra luồng

- [ ] Mở được trực tiếp cả ba route bằng dữ liệu xác định.
- [ ] Liên kết chính đi đúng màn hình, đúng campaign.
- [ ] Không có `href="#"`, route/file thiếu hoặc nút chuyển trang không đúng semantic trên luồng chính.
- [ ] Chuyển màn hình không tự tạo ứng viên hoặc tự duyệt hồ sơ.
- [ ] Dữ liệu, thống kê và trạng thái nhất quán sau thao tác.
- [ ] Không đưa toàn bộ hành động cốt lõi vào “Not wired yet”.

### 10.2. Đủ tám mục “Fix these”

| # | Vấn đề phải tránh | Điều kiện đạt |
| --- | --- | --- |
| 1 | Ngày tháng không thống nhất | Mọi nơi cùng timeline; phỏng vấn sau đóng đơn |
| 2 | Tiêu đề Review sai | Tiêu đề, `h1`, badge đúng ngữ cảnh |
| 3 | Drawer che danh sách | Cả danh sách và chi tiết vẫn đọc được ở ba kích thước |
| 4 | Số liệu lịch không khớp | Tổng các trạng thái bằng số bản ghi tương ứng |
| 5 | Xung đột giả | Có giao nhau thực và chung người/phòng; chỉ rõ các buổi bị ảnh hưởng |
| 6 | Dữ liệu mẫu trùng vai trò | Applicant và interviewer không trùng người |
| 7 | Nội dung “Verified” ngoài phạm vi | Không ngụ ý xác minh sinh viên hoặc tài khoản trường |
| 8 | Footer mẫu | Bỏ copyright 2025, Privacy Policy, Terms of Service, Support Center mẫu |

### 10.3. Ca kiểm tra hành vi và tích hợp

Mỗi ca bắt đầu bằng khôi phục bộ dữ liệu được chỉ định, trừ bước kiểm tra lưu/tải lại. Khi cần biến thể dữ liệu để cô lập một ràng buộc, ghi rõ giá trị đã đổi và kiểm tra các ràng buộc còn lại vẫn hợp lệ.

| Mã | Dữ liệu và thao tác | Kết quả mong đợi |
| --- | --- | --- |
| TC-01 | Với storage sạch, lần lượt mở trực tiếp từng route trong phiên độc lập | Cùng bộ `review-pending`, cùng campaign ID; Review có 10 hồ sơ/9 ứng viên; Scheduling có 6 Unassigned; chuyển route không thay số liệu |
| TC-02 | Khôi phục `campaign-draft`; lưu, Preview, Publish rồi mở Applications; sau đó chủ động nạp `review-pending` | Publish không tạo hồ sơ; hai trang sau có trạng thái rỗng hợp lệ. Chỉ thao tác nạp bộ demo mới thay toàn bộ dữ liệu; hủy khôi phục thì giữ nguyên |
| TC-03 | Từ Draft, thử thiếu tên, mở ≥ đóng, quota 0 hoặc số lẻ, khung phỏng vấn trước đóng đơn hoặc quá ngắn | Publish bị chặn và chỉ đúng lỗi; dữ liệu nhập được giữ; sửa hợp lệ thì công bố được |
| TC-04 | `review-pending`: Reject A01, giữ A02 của cùng người; sau đó Shortlist một hồ sơ Pending Review | Quyết định A02 không đổi; tổng vẫn 10 hồ sơ/9 ứng viên; sau hai thao tác có 1 Pending Review, 6 Shortlisted, 3 Rejected |
| TC-05 | Review: lọc/sắp xếp, mở rồi đóng chi tiết, chuyển trang và xuất CSV; thử bộ lọc không có kết quả | Giữ bộ lọc khi đóng chi tiết; phân trang hợp lệ; CSV chứa toàn bộ tập đã lọc, không chỉ trang đang xem, và không có ghi chú nội bộ; bộ lọc rỗng có thông báo rõ |
| TC-06 | Từ cùng `review-pending`, Generate hai lần với cùng cấu hình, lưu kết quả | Kết quả xác định, chỉ gồm 6 hồ sơ Shortlisted; tối đa một buổi/hồ sơ; không tạo Conflict; hồ sơ chưa xếp vẫn Shortlisted |
| TC-07 | Trên lịch hợp lệ, lần lượt tạo hai buổi giao nhau chỉ chung ứng viên, chỉ chung interviewer, chỉ chung phòng; thử hai buổi liền kề | Mỗi biến thể giao nhau đánh dấu cả hai buổi Conflict và chỉ đúng nguyên nhân; 09:00–09:20 và 09:20–09:40 được phép khi các điều kiện khác hợp lệ |
| TC-08 | Với hồ sơ Shortlisted, lần lượt bỏ interviewer phụ trách, làm giờ rảnh hai bên không giao nhau, hoặc để không còn phòng trống; Generate | Hồ sơ bị ảnh hưởng là Unassigned, có lý do tương ứng; không tự Reject hoặc tạo phân công thiếu tài nguyên |
| TC-09 | `review-pending`: Generate và lưu; Reject một hồ sơ đã được xếp, rồi Shortlist một hồ sơ Pending Review | Assignment của hồ sơ bị loại được xóa; hồ sơ mới là Unassigned; các buổi còn lại được kiểm tra lại, số liệu khớp danh sách |
| TC-10 | `schedule-valid`: đổi thời lượng, thu hẹp giờ rảnh hoặc bỏ phòng đang được dùng rồi lưu; thử chỉnh buổi ra ngoài khung | Các assignment bị ảnh hưởng báo Conflict với lý do; không tự đổi giờ; xác nhận bị chặn đến khi sửa hoặc tạo lại lịch hợp lệ |
| TC-11 | Thử xác nhận riêng từng điều kiện: `applications-open`; còn Pending Review nhưng lịch đã xếp hợp lệ; còn Unassigned; còn Conflict | Mỗi lần đều chặn và chỉ đúng điều kiện chưa đạt. Chuẩn bị các điều kiện còn lại hợp lệ để kiểm tra độc lập từng lý do |
| TC-12 | `schedule-valid`: sửa nhưng chưa lưu; thử rời trang và bỏ thay đổi; hủy Regenerate; sau đó sửa hợp lệ, Save Changes rồi tải lại | Bỏ thay đổi trở về bản đã lưu; hủy tạo lại giữ nguyên bản đang sửa; dữ liệu đã lưu được khôi phục đúng; Save Changes không tự Confirmed |
| TC-13 | `schedule-valid`: xác nhận, đi qua cả ba route, tải lại và mở trực tiếp từng route | Lịch vẫn Confirmed; cấu hình, quyết định CV, nội dung hồ sơ và lịch bị khóa; không chỉnh/tạo lại lịch bằng action; vẫn xem và xuất lịch được |
| TC-14 | `no-shortlisted`: mở Scheduling | Hiển thị không cần phỏng vấn; không tạo assignment và không yêu cầu xác nhận lịch rỗng |

Ghi vào `checks/behavior-checks.md`: mã ca, bộ dữ liệu/biến thể, bước thực hiện, kết quả thực tế, đạt/chưa đạt, người kiểm tra và commit/build. Các ca đã có kết quả kiểm tra domain/component tại `checks/behavior-checks.md` và `checks/component-checks.json`; lượt xác minh bằng Browser thật vẫn **chưa chạy**. Dùng các ca thuật toán để kiểm tra trực tiếp hàm khi phù hợp; các ca điều hướng, lưu và khóa phải được kiểm tra thêm trong trình duyệt.

## 11. Giai đoạn 7 — Responsive, semantic, W3C và kiểm tra offline

### 11.1. Ma trận chín tổ hợp

| Màn hình | 360 px | 768 px | 1280 px |
| --- | --- | --- | --- |
| Campaign | Chưa kiểm tra | Chưa kiểm tra | Chưa kiểm tra |
| Review | Chưa kiểm tra | Chưa kiểm tra | Chưa kiểm tra |
| Scheduling | Chưa kiểm tra | Chưa kiểm tra | Chưa kiểm tra |

Ở mỗi tổ hợp cần kiểm tra:

- Viewport meta có và `clientWidth` đúng chiều rộng đang đặt.
- Không cuộn ngang toàn trang, cắt nội dung hoặc chồng lấn.
- Nội dung dài tự xuống dòng; ảnh không vượt vùng chứa.
- Bảng chỉ cuộn trong wrapper riêng nếu cần.
- Drawer, thông báo lỗi và cảnh báo lịch không phá bố cục.
- Chữ đọc được không cần zoom; nút/link độc lập cao ít nhất 44 px tại 360 px.
- Bố cục desktop tận dụng không gian.

Các kiểm tra Console theo rubric:

- `document.documentElement.scrollWidth > document.documentElement.clientWidth` phải trả về `false`.
- `document.documentElement.clientWidth` phải bằng kích thước đang đặt.
- `[...document.querySelectorAll('body *')].filter(e => e.getBoundingClientRect().right > document.documentElement.clientWidth)` phải không có phần tử tràn ngoài ý muốn; nội dung nằm trong wrapper bảng cuộn có chủ đích là ngoại lệ được rubric cho phép.

Không dùng `overflow-x: hidden` ở `html`, `body` hoặc wrapper để che nội dung tràn.

### 11.2. Semantic và Accessibility

- [ ] Dùng `header`, `nav`, `main`, `footer` đúng vai trò.
- [ ] Mỗi màn hình đúng một `h1`, không bỏ cấp heading.
- [ ] Action dùng button; điều hướng dùng anchor/router link hoặc submit form phù hợp.
- [ ] Mọi input có label hiển thị, gắn đúng; bấm chữ label kích hoạt input.
- [ ] Ảnh có alt phù hợp; hình trang trí có alt rỗng nếu thích hợp.
- [ ] Bảng có header tương ứng và ngữ cảnh rõ ràng.
- [ ] Focus nhìn thấy; thứ tự focus hợp lý; thao tác chính dùng được bằng bàn phím.
- [ ] Body text ≥16 px; body text và button đạt tương phản ≥4.5:1.
- [ ] Kiểm tra Accessibility pane bên cạnh W3C, vì HTML hợp lệ chưa chắc semantic đúng.

### 11.3. W3C đối với React

Thực hiện cho từng route:

1. Mở màn hình đã render.
2. Sao chép `outerHTML` của phần tử `html` trong DevTools.
3. Thêm DOCTYPE phía trước.
4. Dùng Text input của [W3C Nu Validator](https://validator.w3.org/nu/).
5. Sửa đến khi có **0 errors**; warnings được phép.
6. Lưu kết quả tương ứng vào `checks/validator-<page>.png` hoặc `.txt`.

Không dùng `dist/index.html` làm bằng chứng duy nhất: file shell có thể không phản ánh lỗi HTML của màn hình đã render.

### 11.4. Kiểm tra bản build và mạng ngoài

Theo thứ tự:

1. Build source mới nhất bằng `npm run build`.
2. Chạy `npx vite preview`.
3. Chặn mạng ngoài nhưng giữ server local hoạt động.
4. Mở trực tiếp `/#/`, `/#/review`, `/#/scheduling`, không dựa vào click từ màn trước.
5. Kiểm tra đủ ba kích thước; React được chấm với JavaScript bật.
6. Kiểm tra CSS, tài nguyên, CV mẫu, file xuất và liên kết.
7. Chụp bằng chứng từ bản build đã kiểm tra.

Không yêu cầu giảng viên chạy npm hoặc build lại. Nhóm phải nộp `dist/` có thể phục vụ trực tiếp. Nếu sửa sau đó, build lại và cập nhật các bằng chứng bị ảnh hưởng.

### 11.5. Bằng chứng ảnh

- Chụp đúng chín ảnh theo tên đã liệt kê trong cấu trúc thư mục.
- Dùng DevTools đặt width chính xác, chọn Capture full size screenshot.
- Chụp full-page, không chỉ vùng nhìn thấy ban đầu.
- Dùng bộ dữ liệu/trạng thái được xác định rõ và khớp phiên bản cuối.
- Ghi `scenarioId`, thời điểm tham chiếu, trạng thái UI và commit source dùng để build trong checklist. Bộ ảnh đề xuất: Campaign dùng `campaign-draft`, Review dùng `review-pending` với chi tiết mở, Scheduling dùng `schedule-conflicts`; mỗi bộ ba chiều rộng giữ nguyên tình huống. Đây là ba tình huống được nạp có chủ đích, không mô tả chúng như ảnh chụp liên tiếp của một phiên.
- Lưu ghi nhận kiểm tra thật, không đánh dấu đạt khi mới chỉ dự kiến.

## 12. Giai đoạn 8 — Hoàn thiện tài liệu tiếng Anh

### 12.1. PROTOTYPE.md

Đủ sáu phần:

1. **Team:** tên đầy đủ và MSSV hai thành viên.
2. **How to open it:** cách chạy source khi cần (`npm ci`, build khi thay đổi, `npx vite preview`); cách phục vụ `dist/`; JavaScript bật; bản build không phụ thuộc mạng ngoài.
3. **Screens:** một dòng mỗi route, màn hình ClubFlow tương ứng, thao tác người dùng và đích các liên kết.
4. **Your design choices:** các khác biệt so với hình mẫu và lý do.
5. **Not wired yet:** giới hạn thực tế hoặc control ngoài ba màn hình để milestone sau. Không dùng mục này để bỏ chức năng chính.
6. **CSS:** CSS thuần, spacing scale, breakpoints và quy ước chung.

Trong **How to open it**, bổ sung bộ mặc định và thời điểm demo, cách khôi phục từng tình huống, bước chuyển từ Draft sang dữ liệu hồ sơ đã nhận, hành vi lưu/tải lại và cách kiểm tra storage sạch. Trong **Screens**, giải thích trạng thái rỗng khi mở Review/Scheduling ở bộ Draft.

Nếu không cần Settings/Log out hoặc mục ngoài scope, có thể không đưa chúng lên giao diện. Nếu giữ lại control chưa nối, khai báo chính xác; không để đích giả trên luồng chính.

### 12.2. brief.md

- Prompt thực sự đã giao AI, theo thứ tự.
- Có đầu vào ClubFlow, stack, scale, breakpoints, dependency policy, semantic, links và cách kiểm tra.
- Không thay prompt thật bằng bản tổng kết viết sau.

### 12.3. AI-LOG.md

- Theo template `Tool / Asked for / Kept / Changed / Rejected`.
- Có entry theo từng trang hoặc nhiệm vụ, gồm sửa responsive và kiểm tra nếu AI tham gia.
- Khi có lỗi: ghi lỗi gì, check nào phát hiện, yêu cầu sửa và commit liên quan.
- Nếu không lỗi: ghi check đã chạy; không bịa Changed/Rejected.
- Nhóm phải giải thích được code và cách đã kiểm tra, kể cả phần do AI viết.

### 12.4. SELF_ASSESSMENT_REPORT.md

- Đổi tiêu đề ví dụ IA#1 trong template thành **PA#2 — Responsive prototype**.
- Ghi đủ hai thành viên.
- Có bảy dòng tiêu chí PA#2, với điểm tối đa 20/25/20/10/10/10/5.
- Mỗi dòng có điểm claim và evidence trỏ tới file, ảnh, checker result hoặc commit cụ thể.
- Có tổng điểm, **What we did not manage** và **What we would do differently**.
- Không dùng các tiêu chí ví dụ IA#1 như Behaviour/Tests/Harness thay rubric PA#2.
- Không chốt trước điểm 100 hoặc dùng kế hoạch thay bằng chứng.

`PROTOTYPE.md`, `brief.md`, `AI-LOG.md`, `SELF_ASSESSMENT_REPORT.md` phải viết bằng **tiếng Anh**. Nội dung trên ba màn hình có thể dùng tiếng Việt. `plan.md` là tài liệu nội bộ, không thay thế bốn file trên.

## 13. Lịch sử commit và phân công

### 13.1. Các mốc commit dự kiến

| Mốc | Nội dung |
| --- | --- |
| Khởi đầu PA#2 | Rules và định hướng, trước phần triển khai trang |
| Nền giao diện | App shell, token CSS, dữ liệu và state dùng chung |
| Campaign | Ít nhất một commit cho trang 1 |
| Review | Ít nhất một commit cho trang 2 |
| Scheduling | Ít nhất một commit cho trang 3 |
| Responsive pass | Các sửa đổi thực tế cho ba kích thước |
| Semantic/Accessibility | Các lỗi đã phát hiện và sửa nếu có |
| Hoàn tất | Tài liệu, bằng chứng và bản build cuối |

Thông điệp phải nói điều đã đổi, không chỉ “update”. Không gom toàn bộ vào một commit và không dựng lịch sử giả sau khi xong. Thiết lập tên/email Git của người thực hiện trên máy tương ứng; ZIP mang thông tin tác giả Git, không thay thế bằng tài khoản GitHub.

### 13.2. Phân công đề xuất

| Người phụ trách | Công việc chính | Kiểm tra chéo |
| --- | --- | --- |
| Trần Minh Hiển — 24127037 | Repository, rules/brief, app shell/CSS chung, Campaign, giao diện Scheduling, tổng hợp tài liệu và đóng gói | Review, dữ liệu và kết quả thuật toán lịch |
| Võ Nguyên Khoa — 24127191 | Dữ liệu demo, state/action dùng chung, Review, thuật toán xếp lịch và kiểm tra ràng buộc | Campaign, giao diện Scheduling và khóa chỉnh sửa |
| Cả hai | Chốt hợp đồng dữ liệu, tích hợp, responsive, W3C/Accessibility, bằng chứng và tự chấm | Mỗi người mở bản cuối độc lập |

Người phụ trách file: Hiển giữ `App.jsx`, `AppShell.jsx`, CSS chung, `CampaignPage.jsx`, `campaignValidation.js` và `SchedulingPage.jsx`; Khoa giữ `demoData.js`, `CampaignProvider.jsx`, `ReviewPage.jsx`, `ApplicationDetails.jsx` và `scheduling.js`. Khi cần sửa file của nhau, thống nhất bàn giao trước để tránh ghi đè. Tên action và dữ liệu trả về chốt ở T01; UI có thể làm với dữ liệu mẫu đúng hợp đồng trong lúc hoàn thiện logic.

Cả hai cần hiểu toàn bộ luồng, không chỉ phần mình viết. Không mặc định yêu cầu chia điểm thành viên; rubric áp dụng cùng điểm nhóm trừ khi nhóm yêu cầu khác.

### 13.3. Đầu việc, phụ thuộc và ước lượng

Đây là ước lượng lập kế hoạch, chưa phải thời gian đã làm. Tổng cơ sở **24 giờ-người**, khoảng **12 giờ mỗi thành viên**, đã gồm kiểm tra sơ bộ ở từng đầu việc và chưa gồm khoảng dự phòng cuối ngày 09/11. Đầu phiên cần đối chiếu với thời gian thực tế còn có thể làm.

| Mã | Đầu việc | Phụ trách / ước lượng | Phụ thuộc | Điều kiện xong |
| --- | --- | --- | --- | --- |
| T01 | Rules, prompt, hợp đồng dữ liệu/action, phân công | Cả hai / 0,5 giờ mỗi người | Không | Commit khởi đầu; thống nhất mục 6.5–6.6 |
| T02 | App shell, ba route, token CSS | Hiển / 1,5 giờ | T01 | Ba route mở được; shell đạt ba chiều rộng |
| T03 | Dữ liệu demo, khôi phục, lưu snapshot và action dùng chung | Khoa / 1,5 giờ | T01 | Các bộ đúng số liệu; khởi tạo không phụ thuộc route; action đúng hợp đồng |
| T04 | Campaign, Preview và kiểm tra công bố | Hiển / 2 giờ | T02, T03 khi tích hợp | Hành vi chính và kiểm tra từng trang tại mục 5.4 đạt |
| T05 | Review, chi tiết, quyết định, lọc/phân trang và CSV | Khoa / 2,5 giờ | T02, T03 | Quyết định theo hồ sơ; kiểm tra từng trang đạt |
| T06 | Giao diện cấu hình/chỉnh lịch, cảnh báo và xác nhận | Hiển / 2,5 giờ | T02, T03; T07 khi nối logic | Scheduling đầy đủ thao tác, responsive và semantic sơ bộ đạt |
| T07 | First-fit, kiểm tra ràng buộc, cập nhật lịch và khóa Confirmed | Khoa / 2,5 giờ | T03 | Kết quả xác định; xử lý đúng người/phòng/giờ và điều kiện xác nhận |
| T08 | Tích hợp và chạy TC-01 đến TC-14 | Cả hai / 1 giờ mỗi người | T04–T07 | Không còn sai lệch state giữa các trang; lưu kết quả thực tế |
| T09 | Kiểm tra build ở chín tổ hợp, W3C, Accessibility và offline | Cả hai / 2 giờ mỗi người | T08 | Checklist đạt, lỗi ảnh hưởng luồng chính đã sửa |
| T10 | Build cuối, chín ảnh, kết quả validator, tài liệu và tự chấm | Cả hai / 1,5 giờ mỗi người | T09 | Evidence khớp build, đủ bốn tài liệu tiếng Anh |
| T11 | ZIP, giải nén, mở độc lập và nộp | Hiển / 1 giờ; Khoa / 0,5 giờ | T10 | Đủ `.git`/`dist`, kiểm tra bản giải nén, xác nhận đã nộp |

T02/T03 và T06/T07 có thể làm đồng thời theo hợp đồng đã chốt. Đường phụ thuộc dài nhất đi qua state/dữ liệu → logic lịch → tích hợp → kiểm tra build → đóng gói; cần ưu tiên gỡ vướng ở chuỗi này. Người phụ trách cập nhật thời gian còn lại sau mỗi đầu việc, không chờ đến hạn bàn giao.

## 14. Lịch thực hiện đề xuất

| Thời gian, giờ Việt Nam | Công việc | Đầu ra |
| --- | --- | --- |
| 08/11 — 30 phút đầu phiên | T01: chốt scope, hợp đồng và thời gian có thể làm | Commit rules/brief, chủ sở hữu file và ước lượng đã rà soát |
| 08/11 — sau khoảng 2 giờ từ đầu phiên | T02/T03: shell và dữ liệu dùng chung | Ba route có dữ liệu mặc định; shell đạt 360/768/1280 px |
| 08/11 — phần còn lại | T04–T07; kiểm tra 360 px/W3C ngay khi hoàn thành từng trang | Campaign/Review hoạt động; ba màn hình có bố cục, Scheduling đang được nối logic; cập nhật việc còn lại cuối phiên |
| 09/11 — trước 12:00 | Hoàn tất T04–T08 và kiểm tra chéo | Đủ chức năng chính; các ca tích hợp có kết quả; chốt phạm vi tính năng |
| 09/11 — 13:00–16:00 | T09: kiểm tra tổng, sửa lỗi responsive/semantic/W3C/offline | Bản ứng viên để nộp; đây là lượt kiểm tra đầy đủ sau các lượt sơ bộ |
| 09/11 — 16:00–18:00 | T10: build cuối, ảnh, validator và hoàn thiện tài liệu đã ghi trong quá trình làm | Chín ảnh, ba kết quả W3C, báo cáo tự chấm có evidence |
| 09/11 — 18:00–19:00 | T11: đóng gói, giải nén và mở bản cuối độc lập | ZIP đã kiểm tra; Hiển nộp, Khoa kiểm tra tên file/nội dung |
| 09/11 — 19:00–20:00 | Hoàn tất nộp và xác nhận trạng thái | Bài nộp đầu tiên thành công trước 20:00 |
| 09/11 — 20:00–22:00 | Dự phòng | Sửa và nộp lại nếu cần |

**Mốc điều chỉnh khi chậm:** nếu một đầu việc vượt ước lượng hơn 30 phút, ghi nguyên nhân và điều chỉnh phân công ngay. Nếu sau khoảng hai giờ chưa mở được cả ba route với dữ liệu chung, ưu tiên hoàn tất T02/T03 trước khi thêm chi tiết giao diện. Cuối 08/11, kiểm tra riêng phần Scheduling và chia lại các lỗi còn lại theo file.

Từ 12:00 ngày 09/11, ưu tiên hoàn tất yêu cầu còn thiếu và sửa lỗi; không thêm tính năng phụ hoặc đổi kiến trúc. Nếu phải rút thời gian, giảm trang trí, hiệu ứng, cách trình bày cầu kỳ và tái cấu trúc chưa cần thiết trước. Giữ đủ tính năng ba màn hình theo brief, ba kích thước, validator, bằng chứng, AI log, `.git` và self-assessment. Mục chưa hoàn thành phải được báo cáo trung thực, không đánh dấu đạt để kịp mốc.

## 15. Tự chấm và điều chỉnh độ trung thực

Chỉ chốt điểm sau kiểm tra bản cuối. Evidence phải chỉ tới một đối tượng cụ thể; “đã làm tốt” không phải bằng chứng. Một tiêu chí claim không có evidence bị xem là claimed-and-not-done khi đối chiếu.

| Chênh lệch: điểm tự chấm − điểm thực tế | Điều chỉnh |
| --- | --- |
| Trong ±10 | Không điều chỉnh |
| +11 đến +20 | −3 |
| +21 đến +30 | −6 |
| Trên +30 | −10 |
| −21 hoặc thấp hơn | −3 |
| Thiếu `SELF_ASSESSMENT_REPORT.md` | −10, bỏ qua tổng trong tên ZIP |

Điều chỉnh không làm điểm dưới 0. Tổng trong bảng tự đánh giá phải bằng số trong tên ZIP. Không tự chấm thấp tùy ý hoặc khai cao để đặt mục tiêu. PA#2 đóng góp vào học phần theo công thức điểm / 100 × 3.

## 16. Đóng gói, kiểm tra ZIP và nộp bài

### 16.1. Tên file

**`24127037-24127191_<total>.zip`**

MSSV đã theo thứ tự tăng dần. `<total>` là tổng điểm thực tế nhóm tự chấm trong `SELF_ASSESSMENT_REPORT.md`, chỉ điền sau QA. Ví dụ định dạng không phải điểm mặc định của nhóm.

### 16.2. Kiểm tra trước đóng gói

- [ ] Source mở/build được theo tài liệu.
- [ ] `dist/` là build sau lần sửa cuối và chạy được khi chặn mạng ngoài.
- [ ] Có rules file tại root.
- [ ] Đủ bốn tài liệu tiếng Anh.
- [ ] Có chín ảnh full-page đúng tên và đúng bản cuối.
- [ ] Có ba kết quả W3C 0 errors từ HTML đã render.
- [ ] `.git` có lịch sử thật và thông tin tác giả đúng.
- [ ] Không có `node_modules/`, bí mật hoặc dữ liệu người thật.
- [ ] Tổng self-assessment bằng số trong tên ZIP.

### 16.3. Cách đóng gói và kiểm tra lại

1. ZIP **cả thư mục repository làm việc**, bao gồm thư mục ẩn `.git`.
2. Không dùng GitHub Download ZIP hoặc `git archive`, vì chúng không chứa `.git`.
3. Không lấy fresh clone làm bản nộp nếu làm mất `dist/` đang bị ignore; ZIP cần phản ánh thư mục làm việc hoàn chỉnh.
4. Giải nén sang thư mục khác, kiểm tra `.git`, `dist/`, tài liệu và bằng chứng.
5. Phục vụ `dist/` bằng static server, mở trực tiếp cả ba route và kiểm tra tài nguyên.
6. Xác nhận ảnh/checker results khớp với bản nộp.
7. Một thành viên nộp bằng tài khoản `24127037@student.hcmus.edu.vn` hoặc `24127191@student.hcmus.edu.vn`.
8. Kiểm tra tên file và trạng thái nộp thành công; nếu sửa, nộp lại trước hạn. Bản cuối được chấm.

Mục tiêu nộp trước 20:00 ngày 09/11/2026 để còn hai giờ dự phòng. Hạn chính thức là 22:00 cùng ngày. Theo rubric, nộp trễ dưới 2 giờ bị trừ 20% tổng, từ 2–24 giờ bị trừ 50%, sau 24 giờ không được nhận.

## 17. Điều kiện kết thúc kế hoạch

Chỉ xem PA#2 hoàn thành khi:

- [ ] Đủ ba màn hình với các chức năng và liên kết chính.
- [ ] Khởi tạo/khôi phục dữ liệu rõ ràng; các ca TC-01 đến TC-14 có kết quả đạt trên phiên bản cuối và lưu trong `checks/behavior-checks.md`.
- [ ] Không còn vấn đề thuộc tám mục “Fix these”.
- [ ] Đạt kiểm tra ở cả chín tổ hợp màn hình/kích thước.
- [ ] W3C 0 errors từng màn hình; semantic và Accessibility đã được kiểm tra.
- [ ] Bản build cuối chạy offline với từng route mở trực tiếp.
- [ ] Có bằng chứng, prompt thật, AI log và lịch sử commit đối chiếu được.
- [ ] Self-assessment đủ bảy tiêu chí, có evidence và tổng đúng.
- [ ] ZIP có `.git`, `dist/` và đủ tài liệu; đã giải nén thử.
- [ ] Bài nộp cuối đã được gửi bằng tài khoản sinh viên trước hạn.

Những checkbox này là tiêu chí hoàn thành dự kiến, chưa phải kết quả thực hiện.
