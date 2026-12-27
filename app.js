/* ==========================================================================
   MyMedJourn — Core Application Logic (Vanilla JS, Offline-first + GitHub Gist Sync)
   ========================================================================== */

(function () {
  "use strict";
  const MMJ = (window.MMJ = window.MMJ || {});

  const STORAGE_KEY = "mymedjourn_state_v2";
  /* App version is the newest entry in VERSION_HISTORY. Run
     scripts/bump-version.js for each release to increment MINOR and sync assets. */

  // type: "new" = Mới, "improve" = Cải thiện, "fix" = Sửa lỗi
  const VERSION_HISTORY = [
    {
      version: "1.7.271226",
      date: "27/12/2026",
      title: "Tách module JS/CSS gọn nhẹ (không đổi tính năng)",
      items: [
        { type: "improve", title: "Tách app.js và styles.css thành các module độc lập (gist-sync, tab5-calendar, tab9-examprep, atmosph", detail: "Tái cấu trúc app.js và styles.css thành các file module rõ ràng (gist-sync.js, tab5-calendar.js, tab9-examprep.js, atmosphere.js, styles-tab9.css) và cập nhật index.html + sw.js." },
      ],
    },
    {
      version: "1.6.271226",
      date: "27/12/2026",
      title: "Bật chọn tất cả đề theo nhóm & giới hạn số câu ở Tab 9",
      items: [
        { type: "improve", title: "Kích hoạt nút chọn tất cả theo nhóm (Pretest/Đề thi) & thanh giới hạn Số câu", detail: "Thay ô vuông giả cạnh tiêu đề nhóm (Đề thi các năm, Pretest, Bài tập slide...) bằng nút chọn/bỏ chọn tất cả đề trong nhóm, đồng thời kích hoạt mục 3. SỐ CÂU hiển thị tổng số câu kh" },
      ],
    },
    {
      version: "1.5.271226",
      date: "27/12/2026",
      title: "Gỡ bỏ 40 câu Case lâm sàng khỏi Bài 13 Nội tiết & chặn gán nhầm",
      items: [
        { type: "fix", title: "Tự động dọn 40 câu nt-cls-* khỏi Bài 13 Nội tiết và ẩn khỏi thanh Gán bài", detail: "Tự động gỡ 40 câu Case lâm sàng (nt-cls-*) vừa bị gán nhầm vào Bài 13 Nội tiết trong IndexedDB/Gist, đồng thời loại bỏ các câu có skipLessonMatch khỏi bộ đếm chưa gán bài." },
      ],
    },
    {
      version: "1.4.271226",
      date: "27/12/2026",
      title: "Sửa lỗi không mở được giao diện bên trong môn ở Tab 9",
      items: [
        { type: "fix", title: "Fix ReferenceError: bank is not defined trong renderExamPrepSubjectDetail", detail: "Sửa lỗi dùng biến bank chưa khai báo thành bankMcqs khi gom nhóm danh sách đề/Pretest ở Tab 9, giúp bấm vào mọi môn học mở vào giao diện ôn tập bình thường." },
      ],
    },
    {
      version: "1.3.271226",
      date: "27/12/2026",
      title: "Thêm 40 câu Pretest Case lâm sàng cho môn Nội tiết (Y3)",
      items: [
        { type: "improve", title: "Nạp 4 bộ Pretest Case lâm sàng (ĐTĐ, Cường giáp, Cushing, Bướu giáp) vào môn Nội tiết", detail: "Thêm 40 câu hỏi Pretest Case lâm sàng cho môn Nội tiết (Đái tháo đường, Cường giáp, Hội chứng Cushing, Bướu giáp) vào mục Theo đề -> Pretest và tách biệt khỏi danh sách Bài 1..15." },
      ],
    },
    {
      version: "1.2.271226",
      date: "27/12/2026",
      title: "Thêm môn Cơ xương khớp (Y3) & 59 câu Pretest Bài 1–5",
      items: [
        { type: "improve", title: "Tạo môn Cơ xương khớp Y3 (8 bài) và nạp 59 câu hỏi Pretest vào mục Pretest & Theo bài", detail: "Thêm môn Cơ xương khớp vào Y3 với đủ 8 bài học, biểu tượng khớp xương và 59 câu hỏi Pretest (Bài 1–5 kèm sơ đồ tái tu chỉnh xương ở Bài 1 Câu 8; Bài 6–8 ghi chú chưa có pretest) hi" },
      ],
    },
    {
      version: "1.1.271226",
      date: "27/12/2026",
      title: "Hiển thị ngày giờ cập nhật câu hỏi Tab 9 ở khung dưới cùng",
      items: [
        { type: "improve", title: "Hiển thị thời gian cập nhật câu hỏi gần nhất (dd/mm/yyyy hh:mm) ở Footer", detail: "Tự động lấy thời gian cập nhật bộ câu hỏi/thẻ Tab 9 gần nhất theo múi giờ GMT+7 (định dạng dd/mm/yyyy hh:mm 24h) và hiển thị dưới mục Câu hỏi cập nhật gần nhất ở khung dưới cùng." },
      ],
    },
    {
      version: "1.0.271226",
      date: "27/12/2026",
      title: "Tự ẩn cột mốc thi & Pretest đã qua giờ thi ở Tab Tổng quan",
      items: [
        { type: "improve", title: "Tự động ẩn lịch thi / Pretest đã thi xong khỏi mục Cột mốc thi gần nhất", detail: "Lọc bỏ các sự kiện thi hoặc Pretest đã quá giờ bắt đầu khỏi danh sách 3 cột mốc sắp tới ở Tab Tổng quan và tự động cập nhật ngay khi bộ đếm ngược kết thúc." },
      ],
    },
    {
      version: "3.3.261226",
      date: "26/12/2026",
      title: "Tối ưu hiệu năng đồng bộ Gist, nén ảnh & nén Gzip Tab 9",
      items: [
        { type: "improve", title: "Tách file tiến độ/kho đề trên Gist, tự nén ảnh khi nhập .zip & nén Gzip JSON", detail: "Tách mymedjourn-ep-progress.json (tiến độ nhẹ) và mymedjourn-ep-bank.json (câu hỏi/ảnh) khi đồng bộ Gist, tự động resize/nén ảnh sang WebP/JPEG khi nhập .zip và nén Gzip cho đồng b" },
      ],
    },
    {
      version: "3.2.261226",
      date: "26/12/2026",
      title: "Sửa lỗi activeTab khi đồng bộ Gist Tab 9 & thêm Copy/Dán mã JSON",
      items: [
        { type: "fix", title: "Fix lỗi activeTab is not defined trong pushEpToGist & hỗ trợ Copy/Dán mã JSON trực tiếp", detail: "Sửa lỗi ReferenceError: activeTab is not defined thành state.activeTab khi đẩy dữ liệu Tab 9 lên Gist, đồng thời bổ sung nút Copy mã JSON và ô dán trực tiếp mã JSON ở cuối mục Thốn" },
      ],
    },
    {
      version: "3.1.261226",
      date: "26/12/2026",
      title: "Đồng bộ Gist Tab 9 & Trung tâm Sao lưu JSON",
      items: [
        { type: "improve", title: "Tự động đồng bộ bộ câu hỏi/tiến độ Tab 9 qua Gist (mymedjourn-ep-sync.json) & Sao lưu/Nhập JSON cuối", detail: "Thêm đồng bộ GitHub Gist tách file riêng cho toàn bộ câu hỏi, ảnh, thẻ Anki và tiến độ Tab 9, đồng thời tích hợp Trung tâm Sao lưu/Nhập .json (xem trước diff, gộp thông minh, ghi đ" },
      ],
    },
    {
      version: "3.0.261226",
      date: "26/12/2026",
      title: "Tinh gọn thanh trên phiên làm bài & nâng cấp thanh tiến độ Glassmorphic Tab 9",
      items: [
        { type: "improve", title: "Giữ lại đồng hồ đếm giờ bên phải & thanh tiến độ Glassmorphic đa phân đoạn ở giữa", detail: "Xóa 2 nút bật/tắt nền và đóng/mở bảng câu hỏi ở góc phải thanh trên phiên làm bài (giữ cố định BẢNG CÂU HỎI), đồng thời nâng cấp thanh tiến độ giữa thành capsule Glassmorphic hiển " },
      ],
    },
    {
      version: "2.9.261226",
      date: "26/12/2026",
      title: "Nâng cấp chuyển cảnh vào bài làm & bố cục đọc rộng Tab 9",
      items: [
        { type: "improve", title: "View Transitions vào phiên làm bài, bố cục đọc rộng 1120px & nút loại trừ đáp án trong thẻ", detail: "Thêm chuyển cảnh View Transitions/GPU khi vào và thoát phiên làm bài, đẩy bảng câu hỏi 260px sát mép phải, tăng cỡ chữ đọc câu hỏi/đáp án và đưa nút gạch bỏ đáp án nhiễu (EyeOff/Ey" },
      ],
    },
    {
      version: "2.8.261226",
      date: "26/12/2026",
      title: "Thiết kế lại giao diện Làm đề & Thi thử toàn màn hình (Focus Mode)",
      items: [
        { type: "improve", title: "Không gian làm bài 2 cột, gạch bỏ đáp án nhiễu, gắn thẻ lỗi sai, bảng câu hỏi & phím tắt", detail: "Ẩn thanh điều hướng chính khi vào làm bài, thêm topbar đếm giờ/tiến độ, gạch bỏ đáp án nhiễu (chuột phải/×), thẻ nguyên nhân sai, bảng câu hỏi bên phải (drawer trên iPad) và tự độn" },
      ],
    },
    {
      version: "2.7.261226",
      date: "26/12/2026",
      title: "Sửa hiển thị số bộ đề trên thẻ môn Tab 9",
      items: [
        { type: "fix", title: "Hiển thị đúng số bộ đề thi thay cho số bộ câu hỏi nhập vào", detail: "Đổi nhãn và số đếm trên thẻ môn và header chi tiết Tab 9 về đúng số bộ đề (item.exams) thay vì đếm deckTag từ file .tsv nhập vào." },
      ],
    },
    {
      version: "2.6.261226",
      date: "26/12/2026",
      title: "Gán câu hỏi vào từng bài học (Bài 13) & cập nhật tiến độ theo bài",
      items: [
        { type: "new", title: "Thêm thanh gán nhanh câu hỏi chưa phân bài vào Bài 13 và đồng bộ số câu từng bài", detail: "Hiển thị số câu thực tế và tiến độ ở từng ô Bài học, thêm chọn Bài khi nhập .tsv/.zip và thanh gán nhanh câu chưa phân bài (chọn sẵn Bài 13) ngay trong tab Luyện tập." },
      ],
    },
    {
      version: "2.5.261226",
      date: "26/12/2026",
      title: "Đồng bộ subtitle môn & hướng dẫn rõ MCQ vs Cloze ở tab Anki",
      items: [
        { type: "fix", title: "Hiển thị đúng số câu/bộ/thẻ trên header môn và nút chuyển sang Luyện tập khi nhập MCQ", detail: "Cập nhật subtitle dưới tên môn theo dữ liệu thực tế và hiển thị thông báo kèm nút Mở Luyện tập ngay trong tab Anki khi file vừa nhập là bộ câu hỏi trắc nghiệm MCQ - KIET." },
      ],
    },
    {
      version: "2.4.261226",
      date: "26/12/2026",
      title: "Sửa lỗi khoảng trống thanh tab Tab 9 & ẩn nút nhập khi không chọn Anki",
      items: [
        { type: "fix", title: "Ẩn nút Nhập .tsv/.zip ngoài tab Anki và sửa lỗi .has-liquid-indicator làm trống đầu thanh tab", detail: "Chỉ hiển thị nút Nhập .tsv/.zip khi đang ở tab Anki, đồng thời sửa CSS .has-liquid-indicator để không chèn khoảng trống 100px ở đầu .ep-mode-bar và .ep-stats-subnav." },
      ],
    },
    {
      version: "2.3.261226",
      date: "26/12/2026",
      title: "Nhập file .tsv / .zip (Notion-to-Anki) & Trình làm đề + Anki Cloze",
      items: [
        { type: "new", title: "Hỗ trợ nhập MCQ - KIET, Cloze card - KIET, giải nén .zip kèm ảnh media, làm bài & học Anki SRS", detail: "Tích hợp bộ đọc .tsv/.zip (kèm ảnh media trong IndexedDB), trình làm đề Luyện tập/Thi thử/Ôn câu sai với phím tắt và trình học thẻ Cloze Anki SRS ngay trong Tab 9." },
      ],
    },
    {
      version: "2.2.261226",
      date: "26/12/2026",
      title: "Làm rõ số môn Y1–Y6 & đóng mặc định mục Đã thi xong (Tab 9)",
      items: [
        { type: "improve", title: "Tăng độ tương phản badge số môn cạnh Y1–Y6 và thu gọn mục Đã thi xong", detail: "Tăng độ sáng và viền cho badge số môn (.exam-prep-year-count) ở Tab 9, đồng thời đóng mặc định danh sách môn Đã thi xong để giao diện gọn hơn." },
      ],
    },
    {
      version: "2.1.261226",
      date: "26/12/2026",
      title: "Cập nhật mô tả chi tiết Lịch sử phiên bản",
      items: [
        { type: "improve", title: "Hiển thị rõ tên chức năng ở từng bản cập nhật thay cho chữ chung chung", detail: "Viết lại tiêu đề và chi tiết cho các phiên bản ngày 26/12/2026 và nâng cấp scripts/bump-version.js để tự động ghi rõ chức năng thay đổi." },
      ],
    },
    {
      version: "2.0.261226",
      date: "26/12/2026",
      title: "Thiết kế lại Tab 5. Lịch (bố cục 2 cột)",
      items: [
        { type: "improve", title: "Mini-calendar, Kỳ thi sắp tới & Agenda gom theo ngày", detail: "Gom thanh công cụ còn 2 hàng, thêm cột trái Mini-calendar + đếm ngược kỳ thi, gom sự kiện theo ngày với vạch màu 3px và bỏ nút Ẩn THLS Nội sáng / đếm số sự kiện." },
      ],
    },
    {
      version: "1.9.261226",
      date: "26/12/2026",
      title: "Thanh tab thoáng hơn & đồng bộ font số",
      items: [
        { type: "improve", title: "Nới rộng thanh tab, áp dụng font Tab 9 toàn web & đóng mặc định Tab 7, Tab 8", detail: "Tăng khoảng cách giữa 9 tab trên cùng, bật tabular-nums lining-nums toàn trang và đóng mặc định khối kiến thức Tab 7 cùng mục Sinh lý Tab 8." },
      ],
    },
    {
      version: "1.8.261226",
      date: "26/12/2026",
      title: "Dynamic Atmosphere — Không khí & Thời tiết thực",
      items: [
        { type: "new", title: "Thay nút tuyết Noel bằng Dynamic Atmosphere (Live & Thủ công)", detail: "Tự động đổi ánh sáng nền và hiệu ứng hạt (sao đêm, mưa, giông, tuyết, nắng) theo vị trí, giờ địa phương, mùa và thời tiết Open-Meteo hoặc chọn thủ công." },
      ],
    },
    {
      version: "1.7.261226",
      date: "26/12/2026",
      title: "Nâng cấp giao diện Tab 1. Tổng quan",
      items: [
        { type: "improve", title: "Tinh gọn thẻ KPI và bố cục tổng quan học tập", detail: "Cải tiến phân cấp thị giác, độ tương phản và sắp xếp gọn các khối thống kê trên Tab 1. Tổng quan." },
      ],
    },
    {
      version: "1.6.261226",
      date: "26/12/2026",
      title: "Rút gọn tiêu đề tab trình duyệt",
      items: [
        { type: "improve", title: "Hiển thị ngắn gọn MyMedJourn trên thanh tab Chrome", detail: "Rút gọn thẻ <title> để tên web gọn gàng trên thanh tab trình duyệt." },
      ],
    },
    {
      version: "1.5.261226",
      date: "26/12/2026",
      title: "Cập nhật lịch thi OSCE Nội & chỉnh giờ thi Tab 9",
      items: [
        { type: "new", title: "OSCE Nội tháng 4/2027 & sửa ngày giờ thi trực tiếp trên header Tab 9", detail: "Cho phép bấm vào ngày giờ thi ở thanh đếm ngược Tab 9 để chỉnh độc lập mà không ảnh hưởng tới Tab 5. Lịch." },
      ],
    },
    {
      version: "1.4.261226",
      date: "26/12/2026",
      title: "Đồng bộ động lịch thi từ Tab 5 sang Tab 9",
      items: [
        { type: "improve", title: "Tự động ghép lịch thi từ Tab 5. Lịch sang thẻ môn và đếm ngược Tab 9", detail: "Loại bỏ ngày thi hardcode, tự động khớp tên môn với sự kiện thi chính thức trong Tab 5 theo múi giờ GMT+7." },
      ],
    },
    {
      version: "1.3.261226",
      date: "26/12/2026",
      title: "Chuẩn hóa bộ đếm ngược kỳ thi GMT+7",
      items: [
        { type: "fix", title: "Đồng bộ thời gian còn lại giữa thẻ môn và trang chi tiết", detail: "Thống nhất một hàm tính đếm ngược GMT+7 cho toàn app, tránh lệch ngày do múi giờ UTC." },
      ],
    },
    {
      version: "1.2.261226",
      date: "26/12/2026",
      title: "Biểu tượng Y khoa 3D & Đếm ngược trực tiếp",
      items: [
        { type: "new", title: "Nâng cấp emblem các môn Y1–Y6 và bộ đếm ngược theo thời gian thực", detail: "Thiết kế icon SVG đa lớp theo từng chuyên khoa (Nội tiết, Dinh dưỡng, OSCE Nội/Ngoại, Dịch tễ, Dân số) và đếm ngược trực tiếp." },
      ],
    },
    {
      version: "1.1.261226",
      date: "26/12/2026",
      title: "Thiết kế lại Tab 4. Todolist",
      items: [
        { type: "improve", title: "Thêm KPI strip, thêm nhanh 1 dòng, lọc Cần làm ngay & xem Theo hạn", detail: "Tinh gọn thao tác quản lý đầu việc theo môn học và hạn chót." },
      ],
    },
    {
      version: "1.0.261226",
      date: "26/12/2026",
      title: "Tinh gọn Tab 7. Chương trình & Tab 8. BSNT",
      items: [
        { type: "improve", title: "Đóng mở theo khối kiến thức (accordion) và gộp header BSNT gọn hơn", detail: "Giảm chiều dài trang ở Tab 7 và Tab 8 giúp theo dõi tiến độ nhanh hơn." },
      ],
    },
    {
      version: "2.5.251226",
      date: "25/12/2026",
      title: "Cập nhật tự động",
      items: [
        { type: "improve", title: "Thay đổi mới trên GitHub", detail: "Phiên bản tự động tăng sau cập nhật pull request: Tối ưu Card-to-Page 60-120fps và bỏ hiệu ứng blur-in khi chuyển tab" },
      ],
    },
    {
      version: "2.4.251226",
      date: "25/12/2026",
      title: "Cập nhật tự động",
      items: [
        { type: "improve", title: "Thay đổi mới trên GitHub", detail: "Phiên bản tự động tăng sau cập nhật pull request: Nâng cấp Liquid Dark Glass, LiquidTabGroup, DepthTabPanel, Card-to-Page FLIP và tối ưu 60-120fps" },
      ],
    },
    {
      version: "2.3.251226",
      date: "25/12/2026",
      title: "Cập nhật tự động",
      items: [
        { type: "improve", title: "Thay đổi mới trên GitHub", detail: "Phiên bản tự động tăng sau cập nhật pull request: Hoàn thiện Bản đồ tuyến SVG, Tùy chọn luyện tập, Ôn tập câu sai và Thống kê 4 tab" },
      ],
    },
    {
      version: "2.2.251226",
      date: "25/12/2026",
      title: "Morph chuyển tab 60fps, Lộ trình & Luyện nhanh 1 chạm",
      items: [
        { type: "new", title: "Lộ trình tới ngày thi & Luyện nhanh 1 chạm", detail: "Xuất hiện mượt trong chế độ Luyện tập (tự ẩn khi chuyển sang Thi thử/Anki/Ôn tập/Thống kê), kèm lưới chọn bài 6 cột và chi tiết ưu tiên câu cần ôn." },
        { type: "improve", title: "Font Plus Jakarta Sans & định dạng số tabular-nums", detail: "Chuẩn hóa toàn bộ số liệu sang sans-serif hình học đều cột, nâng phân cấp chữ và thêm hiệu ứng spotlight rAF khi di chuột lên các thẻ lớn." },
        { type: "improve", title: "Hiệu ứng Morph thanh tab 60fps", detail: "Thanh pill trượt mượt bằng transform: translate3d + scaleX trên cả thanh tab chính và thanh chế độ Tab 9, kèm chuyển cảnh nội dung theo hướng bấm." },
      ],
    },
    {
      version: "2.1.251226",
      date: "25/12/2026",
      title: "Trang chi tiết môn học Tab 9",
      items: [
        { type: "new", title: "Giao diện làm đề theo môn", detail: "Khi bấm vào từng môn ở Tab 9 sẽ mở không gian ôn tập gồm 6 KPI (mặc định 0), thanh chế độ (Luyện tập, Anki, Ôn tập câu sai, Thi thử, Thống kê), trình tạo bài làm 4 bước và tiến độ theo bài." },
        { type: "new", title: "Bản đồ tuyến & 16 bài học Nội tiết", detail: "Bổ sung Bản đồ tuyến (5 tuyến nội tiết có thể bấm để lọc bài) và danh sách 16 bài học cho môn Nội tiết với số liệu mặc định bằng 0." },
      ],
    },
    {
      version: "2.0.251226",
      date: "25/12/2026",
      title: "Quy tắc đánh số phiên bản mới",
      items: [
        { type: "improve", title: "1.0 → 1.9 → 2.0 trong ngày, sang ngày mới về 1.0", detail: "Mỗi ngày mới bắt đầu từ 1.0.ddmmyy, tăng 1.1 đến 1.9 rồi chuyển sang 2.0, 2.1...; qua ngày tiếp theo tự reset về 1.0.ddmmyy của ngày mới." },
      ],
    },
    {
      version: "1.9.251226",
      date: "25/12/2026",
      title: "Đẩy hàng loạt Google Calendar ổn định hơn",
      items: [
        { type: "fix", title: "Tự đẩy từng buổi khi batch_upsert lỗi", detail: "Nếu đẩy hàng loạt gặp sự kiện có gcalEventId cũ không còn trên Google Calendar, web tự chuyển sang đẩy từng buổi và tự tạo lại sự kiện mới thay vì làm hỏng cả nhóm." },
      ],
    },
    {
      version: "1.8.251226",
      date: "25/12/2026",
      title: "Hoàn thiện đồng bộ 2 chiều Google Calendar",
      items: [
        { type: "fix", title: "Đồng bộ khi đổi loại lịch (Học ↔ Thi)", detail: "Khi chuyển lịch từ Lịch học sang Thi chính thức (hoặc ngược lại), web tự xóa sự kiện ở lịch Google cũ trước khi tạo ở lịch mới để không bị trùng ở ngày cũ." },
        { type: "fix", title: "Ghi nhận đủ gcalEventId khi kéo lịch", detail: "Tự lấy item.id làm gcalEventId nếu Apps Script không trả riêng trường gcalEventId, giúp chuyển ngày trên Google Calendar cập nhật đúng chỗ trên web." },
        { type: "improve", title: "Thông báo trạng thái đẩy lịch", detail: "Hiển thị thông báo rõ ràng khi đồng bộ chỉnh sửa từ web lên Google Calendar thành công hoặc gặp lỗi." },
      ],
    },
    {
      version: "1.7.251226",
      date: "25/12/2026",
      title: "Tự tạo lại sự kiện Google Calendar khi mất ID cũ",
      items: [
        { type: "fix", title: "Tự tạo lại sự kiện đã bị xóa trên GG Calendar", detail: "Khi sửa lịch mà gcalEventId cũ báo không tồn tại hoặc đã bị xóa, web tự xóa ID cũ và tạo mới lại trên Google Calendar thay vì báo lỗi." },
      ],
    },
    {
      version: "1.6.251226",
      date: "25/12/2026",
      title: "Sửa xung đột đồng bộ Google Calendar",
      items: [
        { type: "fix", title: "Chống mất lịch khi kéo từ GG Calendar", detail: "Không xóa lịch gốc/lịch tạo trên web khi Google Calendar chưa trả về đủ; khớp theo gcalEventId để cập nhật tại chỗ." },
        { type: "fix", title: "Khóa xung đột đẩy/kéo & cờ gcalDirty", detail: "Đánh dấu lịch vừa sửa trên web (gcalDirty) và chặn kéo lịch khi đang đẩy hàng loạt lên Google Calendar." },
        { type: "new", title: "Khôi phục lịch gốc bị thiếu", detail: "Thêm nút Khôi phục lịch gốc bị thiếu trong hộp thoại Google Calendar để lấy lại ngay các buổi học mặc định (như THLS Nội 2)." },
      ],
    },
    {
      version: "1.5.251226",
      date: "25/12/2026",
      title: "Giao diện Glassmorphism & chuyển động 60fps",
      items: [
        { type: "improve", title: "Chiều sâu Glassmorphism", detail: "Thẻ nội dung, thanh điều hướng, modal và footer dùng nền bán trong suốt, viền 1px mảnh và độ mờ vừa phải (8–12px), tránh lồng lớp gây nặng GPU." },
        { type: "improve", title: "Chuyển cảnh & phản hồi chạm 60fps", detail: "Chỉ animate transform/opacity với đường cong spring cubic-bezier(0.22, 1, 0.36, 1), thêm hiệu ứng xuất hiện tuần tự cho thẻ KPI/Tab 9/lịch sử và hỗ trợ prefers-reduced-motion." },
        { type: "fix", title: "Giải phóng bộ nhớ GPU", detail: "Chỉ bật will-change: transform, opacity trong lúc chuyển tab và tự gỡ ngay khi kết thúc, bỏ các transition box-shadow." },
      ],
    },
    {
      version: "1.4.251226",
      date: "25/12/2026",
      title: "Sửa logic ngày tháng phiên bản",
      items: [
        { type: "fix", title: "Đồng bộ ngày 25/12 cho 1.2 và 1.3", detail: "Sửa lại các bản 1.2 và 1.3 từ 24/12 thành 25/12/2026 và chặn script phát hành lùi ngày khi đồng hồ runner lệch múi giờ." },
        { type: "improve", title: "Tăng MAJOR khi sang ngày mới", detail: "Cùng ngày tăng MINOR (1.3.251226 → 1.4.251226); sang ngày mới có chỉnh sửa tự chuyển sang MAJOR+1.1 (2.1.261226)." },
      ],
    },
    {
      version: "1.3.251226",
      date: "25/12/2026",
      title: "Đồng bộ cách phát hành",
      items: [
        { type: "improve", title: "Cập nhật phiên bản nhất quán", detail: "Thêm script phát hành để tăng MINOR, ghi lịch sử cập nhật và đồng bộ nhãn phiên bản cùng cache." },
        { type: "improve", title: "Font chữ toàn giao diện", detail: "Chuẩn hóa Nunito thành font giao diện dùng chung; giữ JetBrains Mono cho số liệu." },
      ],
    },
    {
      version: "1.2.251226",
      date: "25/12/2026",
      title: "Cập nhật phiên bản và giao diện",
      items: [
        { type: "improve", title: "Quy tắc tăng phiên bản", detail: "Script phát hành tăng MINOR, thêm mục lịch sử và đồng bộ các nhãn phiên bản cùng cache." },
        { type: "improve", title: "Font chữ thống nhất", detail: "Dùng Nunito cho toàn bộ giao diện; giữ JetBrains Mono riêng cho các số liệu cần căn đều." },
        { type: "improve", title: "Trang thông tin gọn hơn", detail: "Gỡ thanh tab phụ khỏi Phiên bản và Lịch sử cập nhật; bỏ lớp tuyết trang trí trên thẻ mới nhất." },
      ],
    },
    {
      version: "1.1.251226",
      date: "25/12/2026",
      title: "Điều hướng mượt và footer gọn hơn",
      items: [
        { type: "improve", title: "Chuyển trang nhẹ nhàng hơn", detail: "Thêm hiệu ứng mờ và trượt nhẹ khi chuyển giữa các tab và trang thông tin; cuộn về đầu trang cũng mượt hơn." },
        { type: "improve", title: "Footer gọn và rõ ràng hơn", detail: "Liên kết phiên bản mở thẳng Lịch sử cập nhật; dòng Câu hỏi cập nhật gần nhất là văn bản tĩnh, không có biểu hiện tương tác." },
        { type: "improve", title: "Trang thiết bị sử dụng", detail: "Bỏ thanh điều hướng phụ để tập trung vào thông tin thiết bị." },
      ],
    },
    {
      version: "1.0.251226",
      date: "25/12/2026",
      title: "Trang thông tin riêng, mùa Giáng sinh",
      items: [
        { type: "new", title: "Phân hệ 9. Ôn tập và làm đề", detail: "Thêm tab Ôn tập và làm đề, chia theo môn với số câu hỏi, số đề và slide (hiện đang để 0, chờ bổ sung dữ liệu)." },
        { type: "new", title: "Tuyết rơi 3 lớp chiều sâu", detail: "Tuyết rơi nhiều lớp xa gần, vẽ bằng sprite để nhẹ máy. Tự tắt sau ngày 31/12, không cần xoá tay." },
        { type: "new", title: "Ảnh nền trường ban đêm", detail: "Ảnh nền ĐHYD TP.HCM ban đêm, chỉ nhòe nhẹ để vẫn nhìn rõ khung cảnh." },
        { type: "new", title: "Khung thông tin cuối trang", detail: "Footer cố định ở cuối trang: giới thiệu MyMedJourn, Thiết bị, Thông tin phiên bản và Dữ liệu." },
        { type: "new", title: "Trang Quản lý thiết bị riêng", detail: "Quản lý thiết bị sử dụng chuyển từ Tab 1 sang trang riêng, mở từ cuối trang." },
        { type: "new", title: "Trang lịch sử phiên bản", detail: "Lịch sử cập nhật mở thành trang mới, mỗi dòng bấm vào để xem chi tiết." },
        { type: "improve", title: "Định dạng phiên bản mới", detail: "Phiên bản theo dạng MAJOR.MINOR.ngàythángnăm, ví dụ 1.0.251226." },
        { type: "improve", title: "Chuyển trang tức thì", detail: "Hiệu ứng chuyển trang 0.12 giây, chạy bằng GPU, bỏ cuộn mượt gây trễ." },
        { type: "improve", title: "Hover và chạm mượt hơn", detail: "Bỏ hiệu ứng theo chuột và nghiêng thẻ 3D; chỉ chuyển động các thuộc tính cần thiết." },
        { type: "improve", title: "Nút Back của trình duyệt", detail: "Mỗi trang thông tin có địa chỉ riêng (#page/...), nút Back quay về tab trước đó." },
        { type: "fix", title: "Tab 9 trống trên laptop", detail: "Đồng bộ số phiên bản giữa các file để trình duyệt không dùng lại bản cũ trong bộ nhớ đệm." },
        { type: "fix", title: "Giảm giật khi lướt", detail: "Gỡ lớp tuyết đọng, người tuyết và các hiệu ứng làm mờ trực tiếp gây lag." },
      ],
    },
    {
      version: "Trước 1.0",
      date: "12/2026",
      title: "Các bản nền tảng",
      items: [
        { type: "new", title: "Thiết bị Online/Offline", detail: "Theo dõi Online/Offline và lần online gần nhất của Laptop, iPad, iPhone qua GitHub Gist, kèm cảnh báo xung đột dữ liệu." },
        { type: "new", title: "Phân hệ 8. BSNT", detail: "BSNT ĐHYD Huế & YDS với trang chi tiết bài học, nhiều link tài liệu và ghi chú nổi bật." },
        { type: "new", title: "Điểm rèn luyện & SV5T", detail: "Quản lý ĐRL theo học kỳ và tiêu chí Sinh viên 5 Tốt." },
        { type: "new", title: "Đồng bộ Google Calendar", detail: "Đồng bộ 2 chiều lịch học/thi với Google Calendar." },
        { type: "improve", title: "Khoá GPA bằng FaceID/PIN", detail: "Ẩn chỉ số học tập, mở bằng sinh trắc học hoặc mã PIN." },
      ],
    },
  ];
  const APP_VERSION = VERSION_HISTORY[0].version;
  const DEVICE_ID_KEY = "mymedjourn_device_id_v1";
  const SYNC_CFG_KEY = "mymedjourn_gist_sync_cfg_v1";
  const GCAL_CFG_KEY = "mymedjourn_gcal_cfg_v1";
  const BIO_CRED_KEY = "mymedjourn_bio_cred_v1";
  const KPI_PIN = "988290";
  const GIST_FILENAME = "mymedjourn-sync.json";
  const EP_GIST_FILENAME = "mymedjourn-ep-sync.json";
  const EP_GIST_PROGRESS_FILENAME = "mymedjourn-ep-progress.json";
  const EP_GIST_BANK_FILENAME = "mymedjourn-ep-bank.json";
  const EP_SYNC_META_KEY = "mymedjourn_ep_sync_meta_v1";
  const TARGET_GPA = 3.2;
  const TOTAL_PROGRAM_CREDITS = 203;

  const GRADE_POINTS = {
    "A+": 4.0,
    "A": 4.0,
    "B+": 3.5,
    "B": 3.0,
    "C+": 2.5,
    "C": 2.0,
    "D+": 1.5,
    "D": 1.0,
    "F": 0.0
  };

  const GRADE_ORDER = ["A+", "A", "B+", "B", "C+", "C", "D+", "D", "F"];

  const HK2_PRESET_FLOOR = {
    "11012019": "A",
    "11012032": "B+",
    "11012023": "B+",
    "11012021": "B+",
    "11012018": "B+",
    "11012020": "B+",
    "11012022": "B+",
    "11012024": "B",
    "11013003": "B",
    "11013004": "B+"
  };

  const HK2_PRESET_BOOST = {
    "11012019": "A",
    "11012032": "A",
    "11012023": "A",
    "11012021": "A",
    "11012018": "B+",
    "11012020": "B+",
    "11012022": "B+",
    "11012024": "B+",
    "11013003": "B+",
    "11013004": "B"
  };

  const WEEKDAYS_VI = [
    "Chủ nhật",
    "Thứ Hai",
    "Thứ Ba",
    "Thứ Tư",
    "Thứ Năm",
    "Thứ Sáu",
    "Thứ Bảy"
  ];

  const WEEKDAYS_SHORT_MON = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];

  const SPECIAL_TASK_SUBJECTS = [
    { id: "__general_clinical__", code: "LS", name: "Thực hành Lâm sàng chung" },
    { id: "__general_study__", code: "CHUNG", name: "Ôn thi & Kế hoạch chung" }
  ];

  const TASK_TAG_LABELS = {
    theory: { label: "Lý thuyết", cls: "pill-blue" },
    case: { label: "Case lâm sàng", cls: "pill-brand" },
    practice: { label: "Thực hành", cls: "pill-amber" },
    anatomy: { label: "Giải phẫu", cls: "pill-purple" },
    other: { label: "Khác", cls: "pill-neutral" }
  };

  const TASK_PRIORITY_LABELS = {
    high: { label: "Ưu tiên cao", cls: "pill-rose" },
    medium: { label: "Trung bình", cls: "pill-neutral" },
    low: { label: "Thấp", cls: "pill-neutral" }
  };

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function getTodayISO() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function parseISO(iso) {
    const [y, m, d] = iso.split("-").map(Number);
    return new Date(y, m - 1, d);
  }

  function toISO(dt) {
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, "0");
    const d = String(dt.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function addDaysISO(iso, delta) {
    const dt = parseISO(iso);
    dt.setDate(dt.getDate() + delta);
    return toISO(dt);
  }

  function getMondayISO(iso) {
    const dt = parseISO(iso);
    const day = dt.getDay(); // 0=Sun..6=Sat
    const diff = day === 0 ? -6 : 1 - day;
    dt.setDate(dt.getDate() + diff);
    return toISO(dt);
  }

  function daysBetween(todayISO, targetISO) {
    const [y1, m1, d1] = todayISO.split("-").map(Number);
    const [y2, m2, d2] = targetISO.split("-").map(Number);
    const t1 = Date.UTC(y1, m1 - 1, d1);
    const t2 = Date.UTC(y2, m2 - 1, d2);
    return Math.round((t2 - t1) / 86400000);
  }

  function formatDateVN(iso) {
    if (!iso || !iso.includes("-")) return iso || "";
    const [y, m, d] = iso.split("-").map(Number);
    const dt = new Date(y, m - 1, d);
    const wd = WEEKDAYS_VI[dt.getDay()];
    return `${wd}, ${String(d).padStart(2, "0")}/${String(m).padStart(2, "0")}/${y}`;
  }

  function formatShortDateVN(iso) {
    if (!iso || !iso.includes("-")) return iso || "";
    const [y, m, d] = iso.split("-");
    return `${d}/${m}/${y}`;
  }

  function formatDayMonthVN(iso) {
    if (!iso || !iso.includes("-")) return iso || "";
    const [, m, d] = iso.split("-");
    return `${d}/${m}`;
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // Normalize courses from any MyMedJourn JSON backup format
  function normalizeCourses(rawCourses) {
    if (!Array.isArray(rawCourses) || rawCourses.length === 0) {
      return deepClone(window.INITIAL_COURSES);
    }
    const catMap = {
      general: "general",
      basic: "basic",
      foundation: "basic",
      major: "major",
      elective: "elective",
      graduation: "graduation"
    };
    return rawCourses.map((c, idx) => {
      const block = catMap[c.block || c.category] || "major";
      const status = ["completed", "hk2", "hk1", "remaining"].includes(c.status) ? c.status : "remaining";
      const grade = c.grade || "";
      const hk2Target = c.hk2Target || "";
      const simGrade = c.simGrade || (status === "hk2" ? hk2Target || "B+" : status === "hk1" ? "B+" : "");
      return {
        id: c.id || `c_${idx + 1}`,
        code: c.code && !String(c.code).startsWith("TC-") ? String(c.code) : "",
        slotLabel: c.slotLabel || (block === "elective" ? `Học phần tự chọn` : ""),
        name: c.name || "— Chưa chốt môn tự chọn —",
        credits: Number(c.credits) || 1,
        block,
        status,
        grade,
        simGrade,
        hk2Target
      };
    });
  }

  function normalizeEvents(rawEvents) {
    if (!Array.isArray(rawEvents)) {
      return deepClone(window.INITIAL_EVENTS);
    }
    return rawEvents.map((ev, idx) => ({
      id: ev.id || `ev_custom_${idx + 1}`,
      gcalEventId: ev.gcalEventId || "",
      gcalDirty: Boolean(ev.gcalDirty),
      date: ev.date || getTodayISO(),
      start: ev.start || "07:00",
      end: ev.end || "08:30",
      title: ev.title || "Sự kiện học tập",
      location: ev.location || "",
      type: ["exam", "pretest", "class", "event"].includes(ev.type) ? ev.type : "class"
    }));
  }

  function normalizeTodos(rawTodos) {
    if (!Array.isArray(rawTodos)) return [];
    const legacyTagMap = { clinical: "case", exam: "theory" };
    const validTags = ["theory", "case", "practice", "anatomy", "other"];
    return rawTodos.map((t, idx) => {
      const mappedTag = legacyTagMap[t.tag] || t.tag;
      return {
        id: t.id || `todo_${idx + 1}_${Date.now()}`,
        courseId: t.courseId || "__general_study__",
        title: String(t.title || "").trim() || "Đầu việc học tập",
        tag: validTags.includes(mappedTag) ? mappedTag : "theory",
        priority: ["high", "medium", "low"].includes(t.priority) ? t.priority : "medium",
        dueDate: t.dueDate || "",
        done: Boolean(t.done),
        createdAt: t.createdAt || new Date().toISOString()
      };
    });
  }

  const DRL_META = {
    culture: { title: "🎭 Văn hóa", max: 20, pillCls: "pill-purple", fillCls: "progress-fill-purple" },
    academic: { title: "🎓 Học thuật", max: 10, pillCls: "pill-blue", fillCls: "progress-fill-blue" },
    volunteer: { title: "🤝 Tình nguyện", max: 10, pillCls: "pill-amber", fillCls: "progress-fill-amber" }
  };

  const INITIAL_DRL_ACTIVITIES = [
    // Học thuật (HK1 2026-2027)
    { id: "drl_hk1_a1", category: "academic", points: 2, semester: "HK1 2026-2027", date: "", title: "Tham gia Cận lâm sàng hè 2026", note: "Đoàn Trường Y - DS tham gia" },
    { id: "drl_hk1_a2", category: "academic", points: 2, semester: "HK1 2026-2027", date: "", title: "Chương trình “Booth minigame: Giải mã hoạt chất - Giải cứu làn da mụn”", note: "Forum Trường Y" },
    { id: "drl_hk1_a3", category: "academic", points: 2, semester: "HK1 2026-2027", date: "", title: "Thi thử OSCE Y3", note: "Forum Trường Y - OSCE Y3 HK1" },
    { id: "drl_hk1_a4", category: "academic", points: 2, semester: "HK1 2026-2027", date: "", title: "ATCS INSIDE 2026", note: "Đoàn Trường Y" },
    { id: "drl_hk1_a5", category: "academic", points: 3, semester: "HK1 2026-2027", date: "", title: "Talkshow “Chinh phục tiếng Anh trong giao tiếp quốc tế và phương pháp học tiếng Anh hiệu quả Linearthinking”", note: "Cấp ĐHYD" },
    { id: "drl_hk1_a6", category: "academic", points: 3, semester: "HK1 2026-2027", date: "", title: "Tọa đàm \"Nhận diện & Phòng tránh lừa đảo trên không gian mạng\" - Sức trẻ UMP 2026", note: "Cấp ĐHYD" },

    // Văn hóa (HK1 2026-2027)
    { id: "drl_hk1_c1", category: "culture", points: 2, semester: "HK1 2026-2027", date: "", title: "Chào đón Tân sinh viên - “Your Blouse, Your Future”", note: "CLB TNTY" },
    { id: "drl_hk1_c2", category: "culture", points: 2, semester: "HK1 2026-2027", date: "", title: "Chào đón Tân sinh viên Y2026 “FIRST TUNE: WELCOME Y2026”", note: "ĐCTY" },
    { id: "drl_hk1_c3", category: "culture", points: 2, semester: "HK1 2026-2027", date: "", title: "Chương trình “The Open Book”", note: "CLBBCXTSTY" },
    { id: "drl_hk1_c4", category: "culture", points: 2, semester: "HK1 2026-2027", date: "", title: "Chương trình “Chào đón Tân sinh viên: Welcome Y26”", note: "S.E.E. CLUB" },
    { id: "drl_hk1_c5", category: "culture", points: 2, semester: "HK1 2026-2027", date: "", title: "Chương trình “Nhịp cầu văn hoá mùa 2: Cổ sắc tân thanh”", note: "S.E.E. CLUB" },
    { id: "drl_hk1_c6", category: "culture", points: 2, semester: "HK1 2026-2027", date: "", title: "Chương trình “S.E.E. FACT”", note: "S.E.E. CLUB" },
    { id: "drl_hk1_c7", category: "culture", points: 3, semester: "HK1 2026-2027", date: "", title: "CLUBDAY 2026", note: "HSVTY - Cấp ĐHYD" },
    { id: "drl_hk1_c8", category: "culture", points: 3, semester: "HK1 2026-2027", date: "", title: "Ngày hội Thanh niên khỏe \"Guinness Y Dược\" năm 2026", note: "Cấp ĐHYD" },
    { id: "drl_hk1_c9", category: "culture", points: 3, semester: "HK1 2026-2027", date: "", title: "CHƯƠNG TRÌNH LE RÊVE EN BLANC", note: "CFump - Cấp ĐHYD" },
    { id: "drl_hk1_c10", category: "culture", points: 1, semester: "HK1 2026-2027", date: "", title: "BTC Chương trình “Chào đón Tân sinh viên: Welcome Y26”", note: "S.E.E. CLUB" },
    { id: "drl_hk1_c11", category: "culture", points: 1, semester: "HK1 2026-2027", date: "", title: "BTC Chương trình “Nhịp cầu văn hoá mùa 2: Cổ sắc tân thanh”", note: "S.E.E. CLUB" },
    { id: "drl_hk1_c12", category: "culture", points: 1, semester: "HK1 2026-2027", date: "", title: "BTC Chương trình “S.E.E. FACT”", note: "S.E.E. CLUB" },
    { id: "drl_hk1_c13", category: "culture", points: 2, semester: "HK1 2026-2027", date: "", title: "Thành viên hoàn thành xuất sắc nhiệm vụ (S.E.E. CLUB)", note: "S.E.E. CLUB" },
    { id: "drl_hk1_c14", category: "culture", points: 2, semester: "HK1 2026-2027", date: "", title: "Đạt Danh hiệu Thanh niên Khỏe cấp Đại học Y Dược", note: "Điểm thưởng 3.2.3" },

    // Tình nguyện (HK1 2026-2027)
    { id: "drl_hk1_v1", category: "volunteer", points: 3, semester: "HK1 2026-2027", date: "", title: "Tham gia Ngày chủ nhật xanh lần thứ 166 năm 2026", note: "Cấp ĐHYD" },
    { id: "drl_hk1_v2", category: "volunteer", points: 5, semester: "HK1 2026-2027", date: "2026-07-12", title: "Hiến máu tình nguyện", note: "Điểm thưởng 4.2" }
  ];

  function normalizeDrl(rawDrl) {
    if (!Array.isArray(rawDrl)) return [];
    const validCats = ["culture", "academic", "volunteer"];
    return rawDrl.map((d, idx) => ({
      id: d.id || `drl_${idx + 1}_${Date.now()}`,
      title: String(d.title || "").trim() || "Hoạt động rèn luyện",
      category: validCats.includes(d.category) ? d.category : "culture",
      points: Math.max(0, Number(d.points) || 0),
      semester: d.semester || "HK2 2026-2027",
      date: d.date || "",
      note: d.note || "",
      createdAt: d.createdAt || new Date().toISOString()
    }));
  }

  function getCurrentDrlSemester(dateObj = new Date()) {
    const year = dateObj.getFullYear();
    const month = dateObj.getMonth() + 1;
    if (month >= 6 && month <= 9) {
      return `HK1 ${year}-${year + 1}`;
    }
    if (month >= 10) {
      return `HK2 ${year}-${year + 1}`;
    }
    return `HK2 ${year - 1}-${year}`;
  }

  function parseDrlSemester(semStr) {
    const m = /^HK([12])\s+(\d{4})-(\d{4})$/.exec(String(semStr || "").trim());
    if (!m) return null;
    return { hk: Number(m[1]), startYear: Number(m[2]), endYear: Number(m[3]) };
  }

  function getDrlSemesterOptions() {
    const current = getCurrentDrlSemester();
    const curParsed = parseDrlSemester(current) || { hk: 2, startYear: 2026, endYear: 2027 };
    const set = new Set();
    for (let y = 2026; y <= curParsed.startYear; y++) {
      set.add(`HK1 ${y}-${y + 1}`);
      if (y < curParsed.startYear || curParsed.hk >= 2) {
        set.add(`HK2 ${y}-${y + 1}`);
      }
    }
    set.add(current);
    (state.drlActivities || []).forEach((d) => {
      if (d && d.semester) set.add(d.semester);
    });
    return Array.from(set).sort((a, b) => {
      const pa = parseDrlSemester(a);
      const pb = parseDrlSemester(b);
      if (pa && pb) {
        if (pb.startYear !== pa.startYear) return pb.startYear - pa.startYear;
        return pb.hk - pa.hk;
      }
      if (pa) return -1;
      if (pb) return 1;
      return b.localeCompare(a);
    });
  }

  function getCurrentSv5tYear(dateObj = new Date()) {
    const year = dateObj.getFullYear();
    const month = dateObj.getMonth() + 1;
    // Năm học SV5T tính từ cuối tháng 7 năm trước đến tháng 7 năm sau (VD: 12/2026 -> 2026-2027)
    if (month >= 7) return `${year}-${year + 1}`;
    return `${year - 1}-${year}`;
  }

  function normalizeSv5tActivities(list) {
    if (!Array.isArray(list)) return [];
    return list.map((item, idx) => ({
      id: item.id || `sv5t_${Date.now()}_${idx}`,
      criterion: item.criterion || "hoctap_opt",
      title: String(item.title || "").trim(),
      points: Number(item.points) || 0,
      year: item.year || getCurrentSv5tYear(),
      date: item.date || "",
      note: String(item.note || "").trim(),
      hasProof: Boolean(item.hasProof),
      createdAt: item.createdAt || new Date().toISOString()
    }));
  }

  const SV5T_PILLARS = [
    {
      id: "daoduc",
      title: "1. Đạo đức tốt",
      icon: "❤️",
      pillCls: "pill-rose",
      targetSummary: "Bắt buộc đạt đủ cả 2 điều kiện (ĐRL TB năm ≥ 75đ, từng HK ≥ 70đ & không vi phạm).",
      criteriaKeys: ["daoduc"],
      checks: [
        { id: "daoduc_drl", label: "ĐRL trung bình cả năm ≥ 75 điểm (từng HK ≥ 70 điểm)" },
        { id: "daoduc_conduct", label: "Không vi phạm pháp luật, nội quy lớp/trường/địa phương; có lòng yêu nước" }
      ],
      details: [
        "Có lòng yêu nước, trung thành với mục tiêu, lý tưởng cách mạng của Đảng.",
        "Không vi phạm pháp luật, các nội quy, quy chế của lớp, trường, địa phương nơi cư trú và công cộng.",
        "ĐRL TB cả năm ≥ 75đ (từng HK ≥ 70đ).",
        "Minh chứng: Giấy ghi ĐRL cả 2 HK & TB cả năm có xác nhận Lớp trưởng hoặc Bí thư."
      ]
    },
    {
      id: "hoctap",
      title: "2. Học tập tốt",
      icon: "📚",
      pillCls: "pill-blue",
      targetSummary: "Đạt 2.1 (ĐTB năm ≥ 7.0/10 hoặc ≥ 2.8/4, không nợ môn) VÀ ≥ 1 tiêu chí 2.2 (VD: ≥ 03 HĐ học thuật cấp Trường Y+).",
      criteriaKeys: ["hoctap_req", "hoctap_opt"],
      checks: [
        { id: "hoctap_gpa", label: "2.1 Bắt buộc: ĐTB cả năm ≥ 7.00 (hệ 10) hoặc ≥ 2.8 (hệ 4), không nợ môn/kỷ luật thi" },
        { id: "hoctap_other", label: "2.2 Hoặc đạt tiêu chí khác: Giải học thuật / NCKH ≥ 7.0đ / Bài báo / Đội tuyển / BCN-CTV ≥ 3 HĐ" }
      ],
      details: [
        "2.1 Bắt buộc: Trung thực thi cử, chuyên cần, không nợ học phần/tín chỉ (trừ GDTC, GDQP). ĐTB cả năm ≥ 7.00 (hệ 10) hoặc ≥ 2.8 (hệ 4).",
        "2.2 Chọn ít nhất 1: Tham gia ≥ 03 HĐ học thuật cấp Trường Y trở lên (hội thảo, seminar, cuộc thi học thuật... không tính online/minigame); HOẶC đạt giải học thuật cấp Trường Y+; HOẶC NCKH nghiệm thu ≥ 7.0đ; HOẶC bài viết chuyên môn/tham luận; HOẶC thành viên đội tuyển; HOẶC BCN/CTV CLB học thuật tổ chức ≥ 03 HĐ.",
        "Minh chứng: Bảng điểm Phòng Đào tạo, giấy chứng nhận BTC, biên bản NCKH..."
      ]
    },
    {
      id: "theluc",
      title: "3. Thể lực tốt",
      icon: "🏃",
      pillCls: "pill-emerald",
      targetSummary: "Đạt ít nhất 01 tiêu chí (Danh hiệu SV khỏe / Giải hội thao / CLB TDTT định kỳ / Thi đấu giải thể thao).",
      criteriaKeys: ["theluc"],
      checks: [
        { id: "theluc_ok", label: "Đã đạt ≥ 1 tiêu chí Thể lực tốt (hoặc thêm hoạt động minh chứng bên dưới)" }
      ],
      details: [
        "Đạt danh hiệu 'Sinh viên khỏe' cấp Trường Y trở lên.",
        "Đạt giải thưởng trong các hội thao cấp Trường Y trở lên.",
        "Tham gia rèn luyện thể thao định kỳ tại 01 CLB TDTT (VD: CLB bóng rổ, thể hình...).",
        "Tham gia thi đấu / là thành viên đội tuyển tại các giải thể thao các cấp trong năm học.",
        "Minh chứng: Giấy chứng nhận BTC hoặc xác nhận của thủ trưởng đơn vị."
      ]
    },
    {
      id: "tinhnguyen",
      title: "4. Tình nguyện tốt",
      icon: "🤝",
      pillCls: "pill-amber",
      targetSummary: "Đạt ít nhất 5 điểm quy đổi từ các hoạt động tình nguyện (không tính online & quyên góp hiện vật/hiện kim).",
      criteriaKeys: ["tinhnguyen"],
      checks: [],
      details: [
        "Tuyên dương/khen thưởng các cấp về tình nguyện: 5đ/lần.",
        "Chiến dịch tình nguyện ≥ 5 ngày (XTN, Mùa hè xanh, TSMT...): 5đ/HĐ.",
        "Chương trình tình nguyện 2 đến < 5 ngày cấp Trường Y+: 2đ/HĐ.",
        "Hiến máu tình nguyện; hiến tóc; hiến tiểu cầu: 2đ/lần (Giọt máu Vàng / giấy chứng nhận).",
        "Tình nguyện trong ngày (Chủ nhật Xanh, T7TN, Khám phát thuốc...), BTC cấp Trường Y+, hoặc tình nguyện địa phương: 1đ/HĐ."
      ]
    },
    {
      id: "hoinhap",
      title: "5. Hội nhập tốt",
      icon: "🌐",
      pillCls: "pill-purple",
      targetSummary: "Đạt cả 5.1 Ngoại ngữ (ĐTB NN ≥ 9.0 / B1+ / IELTS ≥ 4.5 / Giao lưu QT...) VÀ 5.2 Kỹ năng (≥ 02 HĐ kỹ năng THXH hoặc thành tích Đoàn-Hội).",
      criteriaKeys: ["hoinhap_lang", "hoinhap_skill"],
      checks: [
        { id: "hoinhap_lang_ok", label: "5.1 Ngoại ngữ: Đạt ≥ 1 tiêu chí (ĐTB NN ≥ 9.0 / B1+ / IELTS ≥ 4.5 / thi thử B1 / giao lưu QT...)" },
        { id: "hoinhap_skill_ok", label: "5.2 Kỹ năng: Đạt ≥ 1 tiêu chí (≥ 2 HĐ kỹ năng / tổ chức-đạt giải kỹ năng / khen thưởng Đoàn-Hội / BCN-CTV ≥ 3 HĐ)" }
      ],
      details: [
        "5.1 Ngoại ngữ (≥ 1): ĐTB ngoại ngữ năm trước ≥ 9.0 (Y2, Y3); HOẶC chứng chỉ B1+ (IELTS ≥ 4.5, TOEIC ≥ 450, TOEFL iBT ≥ 45, HSK 3, JLPT N4... còn hạn); HOẶC thi thử B1 liên kết Đoàn-Hội; HOẶC giải cuộc thi ngoại ngữ cấp Trường Y+; HOẶC ≥ 01 HĐ giao lưu quốc tế; HOẶC BCN/CTV CLB ngoại ngữ tổ chức ≥ 02 HĐ.",
        "5.2 Kỹ năng (≥ 1): Tham gia ≥ 02 HĐ/khóa học kỹ năng thực hành xã hội (Phụ lục 2 hoặc mục kỹ năng ĐRL) cấp Trường Y+; HOẶC tổ chức/đạt giải cuộc thi kỹ năng cấp Trường Y+; HOẶC khen thưởng Đoàn-Hội xuất sắc; HOẶC UV BCH Đoàn-Hội / BCN CLB / CTV tổ chức ≥ 03 HĐ.",
        "Minh chứng: Bảng điểm/chứng chỉ scan có dấu xác nhận, giấy chứng nhận BTC."
      ]
    }
  ];

  const state = {
    activeTab: "overview",
    theme: "dark",
    updatedAt: null,
    todaySchedExpanded: false,
    todayTodosExpanded: false,
    curriculumFilter: "all",
    curriculumSearch: "",
    // Tasks (Tab 4)
    taskFilter: "all",
    taskCourseFilter: "all",
    taskSearch: "",
    // Schedule (Tab 5)
    scheduleView: "list", // "list" | "week" | "month"
    scheduleCursorDate: getTodayISO(),
    scheduleSelectedDate: getTodayISO(),
    scheduleUpcomingOnly: true,
    scheduleFilter: "all",
    scheduleMonth: "all",
    scheduleSearch: "",
    hideMorningClinical: false,
    // DRL (Tab 6)
    drlFilter: "all",
    drlSemester: getCurrentDrlSemester(),
    drlSearch: "",
    // SV5T (Tab 6)
    sv5tYear: getCurrentSv5tYear(),
    // BSNT (Tab 8)
    bsntSchool: "hue", // "hue" | "yds"
    bsntSubjectFilter: "all",
    bsntUnstudiedOnly: false,
    bsntSearch: "",
    bsntActiveTopicId: null,
    // Persisted Data
    courses: deepClone(window.INITIAL_COURSES),
    events: deepClone(window.INITIAL_EVENTS),
    todos: [],
    drlActivities: deepClone(INITIAL_DRL_ACTIVITIES),
    sv5tActivities: [],
    sv5tChecks: {},
    bsntProgress: {},
    bsntTopicData: {},
    devices: []
  };

  const syncCfg = {
    token: "",
    gistId: "",
    autoSync: true,
    lastSyncedAt: "",
    baseUpdatedAt: "",
    pendingPush: false
  };

  let lastPullAttemptMs = 0;
  let kpiUnlocked = false;

  /* ==========================================================================
     KPI Privacy Lock (WebAuthn Face ID / Biometric + PIN Fallback)
     ========================================================================== */

  function uint8ToBase64Url(bytes) {
    let bin = "";
    bytes.forEach((b) => {
      bin += String.fromCharCode(b);
    });
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function base64UrlToUint8(str) {
    const pad = str.length % 4 === 0 ? "" : "=".repeat(4 - (str.length % 4));
    const b64 = (str + pad).replace(/-/g, "+").replace(/_/g, "/");
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function getSavedBioCredId() {
    try {
      return localStorage.getItem(BIO_CRED_KEY) || "";
    } catch (e) {
      return "";
    }
  }

  async function isBiometricAvailable() {
    try {
      if (!window.PublicKeyCredential || !navigator.credentials) return false;
      if (typeof PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable !== "function") {
        return false;
      }
      return await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
    } catch (e) {
      return false;
    }
  }

  async function registerBioCredential() {
    const challenge = new Uint8Array(32);
    crypto.getRandomValues(challenge);
    const userId = new Uint8Array(16);
    crypto.getRandomValues(userId);

    const cred = await navigator.credentials.create({
      publicKey: {
        challenge,
        rp: { name: "MyMedJourn", id: location.hostname },
        user: {
          id: userId,
          name: "mymedjourn-owner",
          displayName: "MyMedJourn"
        },
        pubKeyCredParams: [
          { type: "public-key", alg: -7 },
          { type: "public-key", alg: -257 }
        ],
        authenticatorSelection: {
          authenticatorAttachment: "platform",
          userVerification: "required",
          residentKey: "preferred"
        },
        timeout: 60000
      }
    });

    if (cred && cred.rawId) {
      const idStr = uint8ToBase64Url(new Uint8Array(cred.rawId));
      localStorage.setItem(BIO_CRED_KEY, idStr);
      return true;
    }
    return false;
  }

  async function verifyBioCredential() {
    const credId = getSavedBioCredId();
    if (!credId) return false;
    const challenge = new Uint8Array(32);
    crypto.getRandomValues(challenge);

    const assertion = await navigator.credentials.get({
      publicKey: {
        challenge,
        allowCredentials: [
          {
            type: "public-key",
            id: base64UrlToUint8(credId)
          }
        ],
        userVerification: "required",
        timeout: 60000
      }
    });
    return Boolean(assertion);
  }

  function unlockKpi(msg) {
    kpiUnlocked = true;
    renderOverview(computeMetrics());
    const modal = document.getElementById("modal-kpi-unlock");
    if (modal) modal.classList.remove("open");
    if (msg) showToast(msg);
  }

  function lockKpi(silent) {
    kpiUnlocked = false;
    renderOverview(computeMetrics());
    if (!silent) showToast("Đã ẩn 4 chỉ số GPA.");
  }

  async function openKpiUnlockModal() {
    const modal = document.getElementById("modal-kpi-unlock");
    const faceUnlockBtn = document.getElementById("btn-kpi-faceid-unlock");
    const faceSetupBtn = document.getElementById("btn-kpi-faceid-setup");
    const pinInput = document.getElementById("kpi-pin-input");
    const pinErr = document.getElementById("kpi-pin-error");

    if (pinInput) pinInput.value = "";
    if (pinErr) pinErr.style.display = "none";

    const bioOk = await isBiometricAvailable();
    const hasCred = Boolean(getSavedBioCredId());
    if (faceUnlockBtn) faceUnlockBtn.style.display = bioOk && hasCred ? "inline-flex" : "none";
    if (faceSetupBtn) faceSetupBtn.style.display = bioOk && !hasCred ? "inline-flex" : "none";

    if (modal) {
      modal.classList.add("open");
      if (pinInput && (!bioOk || !hasCred)) {
        setTimeout(() => pinInput.focus(), 60);
      }
    }
  }

  async function requestKpiUnlock() {
    if (kpiUnlocked) return;
    const bioOk = await isBiometricAvailable();
    const hasCred = Boolean(getSavedBioCredId());
    if (bioOk && hasCred) {
      try {
        const ok = await verifyBioCredential();
        if (ok) {
          unlockKpi("Đã mở khóa GPA!");
          return;
        }
      } catch (e) {
        // Fallback to modal with PIN / retry Face ID
      }
    }
    await openKpiUnlockModal();
  }

  function getOrCreateDeviceId() {
    try {
      let id = localStorage.getItem(DEVICE_ID_KEY);
      if (!id) {
        id = `dev_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
        localStorage.setItem(DEVICE_ID_KEY, id);
      }
      return id;
    } catch (_) {
      return "dev_session";
    }
  }

  function detectDeviceInfo() {
    const ua = navigator.userAgent || "";
    const isIpad = /iPad/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
    const isIphone = /iPhone/i.test(ua);
    const isAndroid = /Android/i.test(ua);
    const isMac = /Macintosh/i.test(ua) && !isIpad;
    const isWin = /Windows/i.test(ua);

    let kind = "laptop";
    let defaultName = "Thiết bị Web";
    if (isIpad) {
      kind = "tablet";
      defaultName = "iPad";
    } else if (isIphone) {
      kind = "phone";
      defaultName = "iPhone";
    } else if (isAndroid) {
      kind = /Mobile/i.test(ua) ? "phone" : "tablet";
      defaultName = /Mobile/i.test(ua) ? "Điện thoại Android" : "Máy tính bảng Android";
    } else if (isMac) {
      kind = "laptop";
      defaultName = "MacBook / macOS";
    } else if (isWin) {
      kind = "laptop";
      defaultName = "Laptop Windows";
    }

    const isPwa =
      (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) ||
      window.navigator.standalone === true;

    return {
      id: getOrCreateDeviceId(),
      kind,
      defaultName,
      mode: isPwa ? "PWA (Màn hình chính)" : "Trình duyệt Web"
    };
  }

  function mergeDevicesList(localList, remoteList) {
    const map = new Map();
    const ingest = (list) => {
      if (!Array.isArray(list)) return;
      list.forEach((d) => {
        if (!d || !d.id) return;
        const prev = map.get(d.id);
        if (!prev) {
          map.set(d.id, { ...d });
          return;
        }
        const prevSeen = Date.parse(prev.lastSeenAt || 0) || 0;
        const curSeen = Date.parse(d.lastSeenAt || 0) || 0;
        const newer = curSeen >= prevSeen ? { ...prev, ...d } : { ...d, ...prev };
        const prevOff = Date.parse(prev.lastOfflineAt || 0) || 0;
        const curOff = Date.parse(d.lastOfflineAt || 0) || 0;
        if (prevOff > curOff) newer.lastOfflineAt = prev.lastOfflineAt;
        if (curOff > prevOff) newer.lastOfflineAt = d.lastOfflineAt;
        const prevRen = Date.parse(prev.renamedAt || 0) || 0;
        const curRen = Date.parse(d.renamedAt || 0) || 0;
        if (prevRen > curRen && prev.name) {
          newer.name = prev.name;
          newer.renamedAt = prev.renamedAt;
        }
        map.set(d.id, newer);
      });
    };
    ingest(localList);
    ingest(remoteList);
    return Array.from(map.values()).sort(
      (a, b) => (Date.parse(b.lastSeenAt || 0) || 0) - (Date.parse(a.lastSeenAt || 0) || 0)
    );
  }

  function touchCurrentDevice(opts) {
    const markSynced = opts === true || Boolean(opts && opts.markSynced);
    const isOnline = opts && typeof opts === "object" && typeof opts.online === "boolean" ? opts.online : navigator.onLine;
    const info = detectDeviceInfo();
    if (!Array.isArray(state.devices)) state.devices = [];
    const now = new Date().toISOString();
    let cur = state.devices.find((d) => d.id === info.id);
    if (!cur) {
      cur = {
        id: info.id,
        name: info.defaultName,
        kind: info.kind,
        mode: info.mode,
        appVersion: APP_VERSION,
        online: isOnline,
        lastSeenAt: now,
        lastOfflineAt: isOnline ? "" : now,
        lastSyncedAt: markSynced ? now : ""
      };
      state.devices.push(cur);
    } else {
      cur.kind = info.kind;
      cur.mode = info.mode;
      cur.appVersion = APP_VERSION;
      cur.online = isOnline;
      if (isOnline) {
        cur.lastSeenAt = now;
      } else {
        cur.lastOfflineAt = now;
      }
      if (markSynced) cur.lastSyncedAt = now;
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(buildPersistPayload()));
    } catch (_) {}
  }

  function loadSyncConfig() {
    try {
      const raw = localStorage.getItem(SYNC_CFG_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        syncCfg.token = parsed.token || "";
        syncCfg.gistId = parsed.gistId || "";
        syncCfg.autoSync = parsed.autoSync !== false;
        syncCfg.lastSyncedAt = parsed.lastSyncedAt || "";
        syncCfg.baseUpdatedAt = parsed.baseUpdatedAt || "";
        syncCfg.pendingPush = Boolean(parsed.pendingPush);
      }
    } catch (e) {
      // ignore
    }
  }

  function saveSyncConfig() {
    try {
      localStorage.setItem(SYNC_CFG_KEY, JSON.stringify(syncCfg));
    } catch (e) {
      // ignore
    }
  }

  /* ==========================================================================
     Google Calendar Sync (via Google Apps Script Web App)
     ========================================================================== */

  const gcalCfg = {
    url: "",
    key: "",
    defaultType: "event",
    autoSync: true,
    twoWay: true,
    lastSyncedAt: ""
  };

  let gcalStatus = "idle"; // "idle" | "synced" | "syncing" | "error"
  let gcalStatusMsg = "Chưa liên kết Google Calendar";
  let lastGcalPullMs = 0;
  let gcalPushCount = 0;

  function loadGcalConfig() {
    try {
      const raw = localStorage.getItem(GCAL_CFG_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        gcalCfg.url = parsed.url || "";
        gcalCfg.key = parsed.key || "";
        gcalCfg.defaultType = parsed.defaultType === "class" ? "class" : "event";
        gcalCfg.autoSync = parsed.autoSync !== false;
        gcalCfg.twoWay = parsed.twoWay !== false;
        gcalCfg.lastSyncedAt = parsed.lastSyncedAt || "";
      }
    } catch (e) {
      // ignore
    }
  }

  function saveGcalConfig() {
    try {
      localStorage.setItem(GCAL_CFG_KEY, JSON.stringify(gcalCfg));
    } catch (e) {
      // ignore
    }
  }

  function updateGcalUI() {
    const dot = document.getElementById("gcal-status-dot");
    const txt = document.getElementById("gcal-status-text");
    const sub = document.getElementById("gcal-status-sub");
    const openBtn = document.getElementById("btn-open-gcal-sync");

    if (dot) dot.className = `sync-dot ${gcalStatus === "idle" ? "" : gcalStatus}`;
    if (txt) txt.textContent = gcalStatusMsg;
    if (sub) {
      if (!gcalCfg.url) {
        sub.textContent = "Dán link Web App từ Google Apps Script để tự động đồng bộ 2 chiều.";
      } else if (gcalCfg.lastSyncedAt) {
        sub.textContent = `Lần đồng bộ gần nhất: ${formatTimeShort(gcalCfg.lastSyncedAt)}`;
      } else {
        sub.textContent = "Đã lưu đường dẫn Google Apps Script.";
      }
    }
    if (openBtn) {
      openBtn.textContent = gcalCfg.url ? "📅 GG Calendar ✓" : "📅 Google Calendar";
    }
  }

  function classifyGcalEventType(title, defaultType, calendarName, explicitType) {
    const t = String(title || "").toLowerCase();
    const cal = String(calendarName || "").trim().toLowerCase();
    if (cal === "exam") {
      return /pretest|pre-test/.test(t) ? "pretest" : "exam";
    }
    if (cal === "ump y3") {
      return "class";
    }
    if (cal === "event") {
      return "event";
    }
    if (["exam", "pretest", "class", "event"].includes(explicitType)) {
      return explicitType;
    }
    if (/\bthi\b|thi cuối|thi giữa|exam\b/.test(t)) return "exam";
    if (/pretest|pre-test/.test(t)) return "pretest";
    if (/lịch học|giảng đường|\bthls\b|thực hành/.test(t)) return "class";
    return defaultType || "event";
  }

  function makeEventDedupeKey(ev) {
    return `${ev.date || ""}|${ev.start || ""}|${String(ev.title || "").trim().toLowerCase()}`;
  }

  async function gcalPost(payload) {
    if (!gcalCfg.url || !navigator.onLine) return null;
    const res = await fetch(gcalCfg.url.trim(), {
      method: "POST",
      headers: {
        "Content-Type": "text/plain;charset=utf-8"
      },
      body: JSON.stringify({
        key: gcalCfg.key ? gcalCfg.key.trim() : "",
        ...payload
      })
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (!data || data.ok === false) {
      throw new Error((data && data.error) || "Apps Script từ chối yêu cầu");
    }
    return data;
  }

  async function pushEventToGcal(ev, silent) {
    if (!gcalCfg.url || !gcalCfg.twoWay || !navigator.onLine || !ev) return false;
    gcalPushCount++;
    gcalStatus = "syncing";
    gcalStatusMsg = `Đang đồng bộ "${ev.title}" lên Google Calendar...`;
    updateGcalUI();
    const sendUpsert = (gcalId) =>
      gcalPost({
        action: "upsert",
        event: {
          id: ev.id,
          gcalEventId: gcalId || "",
          date: ev.date,
          start: ev.start,
          end: ev.end,
          title: ev.title,
          location: ev.location || "",
          type: ev.type
        }
      });
    try {
      let data;
      try {
        data = await sendUpsert(ev.gcalEventId);
      } catch (firstErr) {
        const msg = String((firstErr && firstErr.message) || "").toLowerCase();
        const isMissingOnGcal =
          Boolean(ev.gcalEventId) &&
          /không tồn tại|đã bị xóa|not found|deleted/.test(msg);
        if (!isMissingOnGcal) throw firstErr;
        ev.gcalEventId = "";
        data = await sendUpsert("");
      }
      if (data && data.gcalEventId) {
        ev.gcalEventId = data.gcalEventId;
      }
      ev.gcalDirty = false;
      saveState();
      gcalCfg.lastSyncedAt = new Date().toISOString();
      saveGcalConfig();
      gcalStatus = "synced";
      gcalStatusMsg = `Đã đẩy "${ev.title}" sang Google Calendar`;
      updateGcalUI();
      if (!silent) showToast(`Đã đồng bộ "${ev.title}" lên Google Calendar!`);
      return true;
    } catch (err) {
      gcalStatus = "error";
      gcalStatusMsg = `Chưa đẩy được "${ev.title}": ${err.message}`;
      updateGcalUI();
      if (!silent) showToast(`Chưa đẩy được sang GG Calendar: ${err.message}`);
      return false;
    } finally {
      gcalPushCount = Math.max(0, gcalPushCount - 1);
    }
  }

  async function pushBatchEventsToGcal(eventsList, silent) {
    if (!gcalCfg.url || !navigator.onLine || !Array.isArray(eventsList) || eventsList.length === 0) {
      return 0;
    }
    let pushed = 0;
    const CHUNK = 35;
    gcalPushCount++;
    gcalStatus = "syncing";
    gcalStatusMsg = `Đang đẩy ${eventsList.length} lịch lên Google Calendar...`;
    updateGcalUI();

    const fallbackPushSlice = async (slice) => {
      let okCount = 0;
      for (const ev of slice) {
        const ok = await pushEventToGcal(ev, true);
        if (ok) okCount++;
      }
      return okCount;
    };

    try {
      for (let i = 0; i < eventsList.length; i += CHUNK) {
        const slice = eventsList.slice(i, i + CHUNK);
        try {
          const data = await gcalPost({
            action: "batch_upsert",
            events: slice.map((ev) => ({
              id: ev.id,
              gcalEventId: ev.gcalEventId || "",
              date: ev.date,
              start: ev.start,
              end: ev.end,
              title: ev.title,
              location: ev.location || "",
              type: ev.type
            }))
          });
          if (data && Array.isArray(data.results)) {
            const failedItems = [];
            data.results.forEach((r, idx) => {
              const ev = slice[idx];
              if (!ev) return;
              if (r && r.gcalEventId) {
                ev.gcalEventId = r.gcalEventId;
                ev.gcalDirty = false;
                pushed++;
              } else if (r && r.ok !== false && ev.gcalEventId) {
                ev.gcalDirty = false;
                pushed++;
              } else {
                failedItems.push(ev);
              }
            });
            if (failedItems.length > 0) {
              pushed += await fallbackPushSlice(failedItems);
            }
          } else if (data && data.ok !== false) {
            slice.forEach((ev) => {
              if (ev.gcalEventId) ev.gcalDirty = false;
            });
            pushed += slice.length;
          } else {
            pushed += await fallbackPushSlice(slice);
          }
        } catch (_sliceErr) {
          pushed += await fallbackPushSlice(slice);
        }
      }
      saveState();
      gcalCfg.lastSyncedAt = new Date().toISOString();
      saveGcalConfig();
      gcalStatus = pushed > 0 ? "synced" : "error";
      gcalStatusMsg = `Đã đẩy ${pushed}/${eventsList.length} lịch lên Google Calendar`;
      updateGcalUI();
      if (!silent) showToast(`Đã đẩy ${pushed}/${eventsList.length} lịch sang Google Calendar!`);
      return pushed;
    } catch (err) {
      saveState();
      gcalStatus = "error";
      gcalStatusMsg = `Lỗi đẩy hàng loạt: ${err.message}`;
      updateGcalUI();
      if (!silent) showToast(`Đã lưu trên web, nhưng lỗi đẩy lên GG Calendar: ${err.message}`);
      throw err;
    } finally {
      gcalPushCount = Math.max(0, gcalPushCount - 1);
    }
  }

  async function deleteEventFromGcal(ev) {
    if (!gcalCfg.url || !gcalCfg.twoWay || !navigator.onLine || !ev) return false;
    gcalPushCount++;
    try {
      await gcalPost({
        action: "delete",
        event: {
          id: ev.id,
          gcalEventId: ev.gcalEventId || "",
          date: ev.date,
          start: ev.start,
          end: ev.end,
          title: ev.title,
          type: ev.type
        }
      });
      gcalCfg.lastSyncedAt = new Date().toISOString();
      saveGcalConfig();
      return true;
    } catch (err) {
      showToast(`Đã xóa trên MMJ, nhưng chưa xóa được trên GG Calendar: ${err.message}`);
      return false;
    } finally {
      gcalPushCount = Math.max(0, gcalPushCount - 1);
    }
  }

  function restoreMissingSeedEvents() {
    const seeds = Array.isArray(window.INITIAL_EVENTS) ? window.INITIAL_EVENTS : [];
    const existingIds = new Set(state.events.map((ev) => String(ev.id)));
    const existingKeys = new Set(state.events.map((ev) => makeEventDedupeKey(ev)));
    let restored = 0;

    seeds.forEach((seed) => {
      const sId = String(seed.id || "");
      const key = makeEventDedupeKey(seed);
      if (existingIds.has(sId) || existingKeys.has(key)) return;
      const clone = deepClone(seed);
      clone.gcalEventId = "";
      clone.gcalDirty = false;
      state.events.push(clone);
      existingIds.add(sId);
      existingKeys.add(key);
      restored++;
    });

    if (restored > 0) {
      saveState();
      renderAll();
      showToast(`Đã khôi phục ${restored} buổi học mặc định bị thiếu!`);
    } else {
      showToast("Không có buổi học mặc định nào bị thiếu.");
    }
    return restored;
  }

  async function pushAllUpcomingToGcal() {
    if (!gcalCfg.url) {
      showToast("Chưa nhập link Google Apps Script.");
      return;
    }
    if (!navigator.onLine) {
      showToast("Đang offline, không thể đẩy lên Google Calendar.");
      return;
    }
    const today = getTodayISO();
    const upcoming = state.events.filter((ev) => ev.date >= today);
    if (upcoming.length === 0) {
      showToast("Không có lịch sắp tới nào để đẩy.");
      return;
    }
    gcalStatus = "syncing";
    gcalStatusMsg = `Đang đẩy ${upcoming.length} lịch sắp tới lên Google Calendar...`;
    updateGcalUI();
    try {
      const count = await pushBatchEventsToGcal(upcoming, false);
      gcalStatus = "synced";
      gcalStatusMsg = `Đã đẩy ${count} lịch sắp tới lên Google Calendar`;
      updateGcalUI();
    } catch (err) {
      gcalStatus = "error";
      gcalStatusMsg = `Lỗi đẩy lịch: ${err.message}`;
      updateGcalUI();
      showToast(`Lỗi đẩy lên GG Calendar: ${err.message}`);
    }
  }

  async function syncFromGoogleCalendar(silent) {
    if (!gcalCfg.url) {
      if (!silent) showToast("Chưa nhập link Google Apps Script.");
      return false;
    }
    if (gcalPushCount > 0) {
      if (!silent) showToast("Đang đẩy lịch lên Google Calendar, vui lòng thử lại sau vài giây.");
      return false;
    }
    if (!navigator.onLine) {
      gcalStatus = "idle";
      gcalStatusMsg = "Đang offline — dùng lịch đã lưu trên máy";
      updateGcalUI();
      return false;
    }

    gcalStatus = "syncing";
    gcalStatusMsg = "Đang kéo lịch từ Google Calendar...";
    updateGcalUI();

    try {
      let fetchUrl = gcalCfg.url.trim();
      if (gcalCfg.key) {
        const sep = fetchUrl.includes("?") ? "&" : "?";
        fetchUrl += `${sep}key=${encodeURIComponent(gcalCfg.key.trim())}`;
      }
      const cacheSep = fetchUrl.includes("?") ? "&" : "?";
      fetchUrl += `${cacheSep}_t=${Date.now()}`;

      const res = await fetch(fetchUrl, { method: "GET", cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (!data || data.ok === false) {
        throw new Error((data && data.error) || "Phản hồi không hợp lệ từ Apps Script");
      }

      if (gcalPushCount > 0) {
        return false;
      }

      const incoming = Array.isArray(data.events) ? data.events : [];
      const winStart = data.windowStart || "";
      const winEnd = data.windowEnd || "";

      const normalizedIncoming = incoming.map((item, idx) => ({
        id: `gcal_${item.id || `${item.date}_${idx}`}`,
        gcalEventId:
          item.gcalEventId ||
          (item.id && !String(item.id).startsWith(String(item.date || "")) ? String(item.id) : ""),
        gcalDirty: false,
        date: item.date || getTodayISO(),
        start: item.start || "07:00",
        end: item.end || "08:30",
        title: item.title || "Sự kiện Google Calendar",
        location: item.location || "",
        type: classifyGcalEventType(item.title, gcalCfg.defaultType, item.calendarName, item.type)
      }));

      const incomingByGcalId = new Map();
      normalizedIncoming.forEach((item) => {
        if (item.gcalEventId && !incomingByGcalId.has(item.gcalEventId)) {
          incomingByGcalId.set(item.gcalEventId, item);
        }
      });
      const consumedIncoming = new Set();

      const seenMap = new Map();
      const keptEvents = [];
      let updatedInPlace = 0;

      state.events.forEach((ev) => {
        const inWindow = Boolean(winStart && winEnd && ev.date >= winStart && ev.date <= winEnd);
        const matchedInc = ev.gcalEventId ? incomingByGcalId.get(ev.gcalEventId) : null;

        // 1. Never overwrite or delete events with pending local edits
        if (ev.gcalDirty) {
          if (matchedInc) consumedIncoming.add(matchedInc);
        } else if (matchedInc) {
          // 2. Same gcalEventId found on Google Calendar -> update in place (preserves local id)
          consumedIncoming.add(matchedInc);
          if (
            ev.date !== matchedInc.date ||
            ev.start !== matchedInc.start ||
            ev.end !== matchedInc.end ||
            ev.title !== matchedInc.title ||
            ev.location !== matchedInc.location ||
            ev.type !== matchedInc.type
          ) {
            ev.date = matchedInc.date;
            ev.start = matchedInc.start;
            ev.end = matchedInc.end;
            ev.title = matchedInc.title;
            ev.location = matchedInc.location;
            ev.type = matchedInc.type;
            updatedInPlace++;
          }
        } else if (String(ev.id).startsWith("gcal_") && inWindow && normalizedIncoming.length > 0) {
          // 3. Only remove GCal-originated events if GCal returned a non-empty window and omitted them
          return;
        } else if (/^ev_\d+$/.test(String(ev.id)) && !ev.gcalEventId && inWindow) {
          // 4. Replace unlinked seed events only when GCal actually returns a matching slot replacement
          const evTitle = String(ev.title || "").trim().toLowerCase();
          const replacedByGcal = normalizedIncoming.some((inc) => {
            if (consumedIncoming.has(inc)) return false;
            if (inc.date !== ev.date || inc.start !== ev.start) return false;
            const incTitle = String(inc.title || "").trim().toLowerCase();
            return incTitle === evTitle || incTitle.includes(evTitle) || evTitle.includes(incTitle);
          });
          if (replacedByGcal) return;
        }
        // Note: Web-originated events (ev_* / ev_user_*) are NEVER deleted if missing from GCal response!

        const key = makeEventDedupeKey(ev);
        const existing = seenMap.get(key);
        if (existing) {
          if (!existing.location && ev.location) existing.location = ev.location;
          if (!existing.gcalEventId && ev.gcalEventId) existing.gcalEventId = ev.gcalEventId;
          if (ev.gcalDirty) existing.gcalDirty = true;
          return;
        }
        seenMap.set(key, ev);
        keptEvents.push(ev);
      });

      const importedEvents = [];
      let skippedDupes = 0;
      normalizedIncoming.forEach((candidate) => {
        if (consumedIncoming.has(candidate)) return;
        const key = makeEventDedupeKey(candidate);
        const existing = seenMap.get(key);
        if (existing) {
          if (!existing.location && candidate.location && !existing.gcalDirty) {
            existing.location = candidate.location;
          }
          if (!existing.gcalEventId && candidate.gcalEventId) {
            existing.gcalEventId = candidate.gcalEventId;
          }
          skippedDupes++;
          return;
        }
        seenMap.set(key, candidate);
        importedEvents.push(candidate);
      });

      const prevJson = JSON.stringify(state.events);
      const nextEvents = keptEvents.concat(importedEvents);
      const eventsChanged = updatedInPlace > 0 || JSON.stringify(nextEvents) !== prevJson;
      state.events = nextEvents;
      gcalCfg.lastSyncedAt = new Date().toISOString();
      saveGcalConfig();
      if (eventsChanged) {
        saveState();
        renderAll();
      }

      gcalStatus = "synced";
      gcalStatusMsg = `Đã thêm ${importedEvents.length} lịch mới, cập nhật ${updatedInPlace} lịch từ Google Calendar (bỏ qua ${skippedDupes} lịch trùng)`;
      updateGcalUI();
      if (!silent) {
        showToast(`Đã đồng bộ ${importedEvents.length} lịch mới, cập nhật ${updatedInPlace} lịch!`);
      }
      return true;
    } catch (err) {
      gcalStatus = "error";
      gcalStatusMsg = `Lỗi kéo lịch: ${err.message}`;
      updateGcalUI();
      if (!silent) showToast(`Lỗi Google Calendar: ${err.message}`);
      return false;
    }
  }

  function loadState() {
    try {
      const savedTheme = localStorage.getItem("mymedjourn_theme");
      if (savedTheme === "dark" || savedTheme === "light") {
        state.theme = savedTheme;
      } else {
        state.theme = "dark";
      }

      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.courses)) {
          state.courses = normalizeCourses(parsed.courses);
        }
        if (Array.isArray(parsed.events)) {
          state.events = normalizeEvents(parsed.events);
        }
        if (Array.isArray(parsed.todos)) {
          state.todos = normalizeTodos(parsed.todos);
        }
        if (Array.isArray(parsed.drlActivities) && parsed.drlActivities.length > 0) {
          state.drlActivities = normalizeDrl(parsed.drlActivities);
        } else {
          state.drlActivities = deepClone(INITIAL_DRL_ACTIVITIES);
        }
        if (Array.isArray(parsed.sv5tActivities)) {
          state.sv5tActivities = normalizeSv5tActivities(parsed.sv5tActivities);
        }
        if (parsed.sv5tChecks && typeof parsed.sv5tChecks === "object") {
          state.sv5tChecks = parsed.sv5tChecks;
        }
        if (parsed.bsntProgress && typeof parsed.bsntProgress === "object") {
          state.bsntProgress = parsed.bsntProgress;
        }
        if (parsed.bsntTopicData && typeof parsed.bsntTopicData === "object") {
          state.bsntTopicData = parsed.bsntTopicData;
        }
        if (Array.isArray(parsed.devices)) {
          state.devices = parsed.devices;
        }
        try {
          if (!localStorage.getItem("mmj_bsnt_v24_cleanup")) {
            const oldDefaults = new Set([
              "Đọc kỹ giáo trình chính thức (nắm định nghĩa, phân loại, cơ chế)",
              "Tóm tắt sơ đồ / bảng so sánh / từ khóa High-Yield",
              "Làm bộ câu hỏi trắc nghiệm / đề thi các năm",
              "Tạo hoặc ôn thẻ Anki (Spaced Repetition)",
              "Ôn lại lần cuối & ghi chú bẫy trắc nghiệm"
            ]);
            if (state.bsntTopicData && state.bsntTopicData["hue_sl_1"]) {
              state.bsntTopicData["hue_sl_1"].reviewCount = 0;
              state.bsntTopicData["hue_sl_1"].lastReviewedAt = "";
            }
            Object.values(state.bsntTopicData || {}).forEach((td) => {
              if (td && Array.isArray(td.todos) && td.todos.length === 5 && td.todos.every((x) => !x.done && oldDefaults.has(x.text))) {
                td.todos = [];
              }
            });
            localStorage.setItem("mmj_bsnt_v24_cleanup", "1");
            localStorage.setItem(STORAGE_KEY, JSON.stringify(buildPersistPayload()));
          }
        } catch (_) {}
        if (typeof parsed.hideMorningClinical === "boolean") {
          state.hideMorningClinical = parsed.hideMorningClinical;
        }
        if (parsed.updatedAt) {
          state.updatedAt = parsed.updatedAt;
        }
      }
    } catch (err) {
      console.warn("Không thể đọc bộ nhớ cục bộ, dùng dữ liệu mặc định:", err);
    }
  }

  function buildPersistPayload() {
    return {
      app: "MyMedJourn",
      version: 3,
      updatedAt: state.updatedAt || new Date().toISOString(),
      hideMorningClinical: state.hideMorningClinical,
      courses: state.courses,
      events: state.events,
      todos: state.todos,
      drlActivities: state.drlActivities,
      sv5tActivities: state.sv5tActivities,
      sv5tChecks: state.sv5tChecks,
      bsntProgress: state.bsntProgress,
      bsntTopicData: state.bsntTopicData,
      devices: state.devices,
      gcalCfg: gcalCfg.url
        ? {
            url: gcalCfg.url,
            key: gcalCfg.key,
            defaultType: gcalCfg.defaultType,
            autoSync: gcalCfg.autoSync,
            twoWay: gcalCfg.twoWay
          }
        : undefined
    };
  }

  function saveState(options) {
    const skipAutoPush = options && options.skipAutoPush;
    if (!options || !options.preserveTimestamp) {
      state.updatedAt = new Date().toISOString();
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(buildPersistPayload()));
    } catch (err) {
      console.warn("Không thể lưu dữ liệu:", err);
    }

    if (!skipAutoPush && syncCfg.token && syncCfg.gistId && syncCfg.autoSync) {
      scheduleAutoPush();
    }
  }

  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
    localStorage.setItem("mymedjourn_theme", state.theme);
    const iconEl = document.getElementById("theme-icon");
    if (iconEl) {
      iconEl.innerHTML =
        state.theme === "dark"
          ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>'
          : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
    }
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById("app-toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.remove("show");
    }, 2800);
  }

  /* ==========================================================================
     GitHub Gist Auto-Sync Engine (Offline-First)
     ========================================================================== */

  function formatTimeShort(iso) {
    if (!iso) return "";
    try {
      const dt = new Date(iso);
      const hh = String(dt.getHours()).padStart(2, "0");
      const mm = String(dt.getMinutes()).padStart(2, "0");
      const dd = String(dt.getDate()).padStart(2, "0");
      const mo = String(dt.getMonth() + 1).padStart(2, "0");
      return `${hh}:${mm} (${dd}/${mo})`;
    } catch (e) {
      return "";
    }
  }

  function updateSyncUI() { return MMJ.updateSyncUI && MMJ.updateSyncUI(); }
  function setSyncState(s, m) { return MMJ.setSyncState && MMJ.setSyncState(s, m); }
  function gistRequest(u, m, b, o) { return MMJ.gistRequest(u, m, b, o); }
  function pushToGist(s, o) { return MMJ.pushToGist(s, o); }
  function syncDeviceHeartbeatToGist(f) { return MMJ.syncDeviceHeartbeatToGist(f); }
  function applyRemotePayload(r) { return MMJ.applyRemotePayload(r); }
  function pullFromGist(o) { return MMJ.pullFromGist(o); }
  function scheduleAutoPush() { return MMJ.scheduleAutoPush && MMJ.scheduleAutoPush(); }
  /* ==========================================================================
     Metrics Calculator (Tabs 1–3)
     ========================================================================== */

  function computeMetrics() {
    let completedCredits = 0;
    let completedPoints = 0;
    let hk2Credits = 0;
    let hk2SimPoints = 0;
    let hk2SimCountedCredits = 0;
    let hk1Credits = 0;
    let hk1SimPoints = 0;
    let hk1SimCountedCredits = 0;
    let totalCredits = 0;

    const gradeCounts = { "A+": 0, "A": 0, "B+": 0, "B": 0, "C+": 0, "C": 0 };
    const blockStats = {};
    Object.keys(window.BLOCK_META).forEach((k) => {
      blockStats[k] = {
        completed: 0,
        hk2: 0,
        hk1: 0,
        total: 0,
        target: window.BLOCK_META[k].targetCredits
      };
    });

    state.courses.forEach((c) => {
      const cr = Number(c.credits) || 0;
      totalCredits += cr;
      if (blockStats[c.block]) {
        blockStats[c.block].total += cr;
      }

      if (c.status === "completed" && c.grade && GRADE_POINTS[c.grade] !== undefined) {
        completedCredits += cr;
        completedPoints += cr * GRADE_POINTS[c.grade];
        if (blockStats[c.block]) {
          blockStats[c.block].completed += cr;
        }
        if (gradeCounts[c.grade] !== undefined) {
          gradeCounts[c.grade] += cr;
        }
      } else if (c.status === "hk2") {
        hk2Credits += cr;
        if (blockStats[c.block]) {
          blockStats[c.block].hk2 += cr;
        }
        const sg = c.simGrade || c.hk2Target || "B+";
        if (GRADE_POINTS[sg] !== undefined) {
          hk2SimCountedCredits += cr;
          hk2SimPoints += cr * GRADE_POINTS[sg];
        }
      } else if (c.status === "hk1") {
        hk1Credits += cr;
        if (blockStats[c.block]) {
          blockStats[c.block].hk1 += cr;
        }
        const sg = c.simGrade || "B+";
        if (GRADE_POINTS[sg] !== undefined) {
          hk1SimCountedCredits += cr;
          hk1SimPoints += cr * GRADE_POINTS[sg];
        }
      }
    });

    const baseTotal = totalCredits || TOTAL_PROGRAM_CREDITS;
    const currentGpa = completedCredits > 0 ? completedPoints / completedCredits : 0;
    const remainingCredits = Math.max(0, baseTotal - completedCredits);
    const targetTotalPoints = baseTotal * TARGET_GPA;
    const neededPoints = Math.max(0, targetTotalPoints - completedPoints);
    const requiredRemainingGpa = remainingCredits > 0 ? neededPoints / remainingCredits : 0;

    const hk2SimGpa = hk2SimCountedCredits > 0 ? hk2SimPoints / hk2SimCountedCredits : 0;
    const postHk2Credits = completedCredits + hk2SimCountedCredits;
    const postHk2Points = completedPoints + hk2SimPoints;
    const postHk2Gpa = postHk2Credits > 0 ? postHk2Points / postHk2Credits : 0;
    const afterHk2Remaining = Math.max(0, baseTotal - postHk2Credits);
    const afterHk2NeededPts = Math.max(0, targetTotalPoints - postHk2Points);
    const afterHk2ReqGpa = afterHk2Remaining > 0 ? afterHk2NeededPts / afterHk2Remaining : 0;

    const hk1SimGpa = hk1SimCountedCredits > 0 ? hk1SimPoints / hk1SimCountedCredits : 0;
    const postHk1Credits = completedCredits + hk2SimCountedCredits + hk1SimCountedCredits;
    const postHk1Points = completedPoints + hk2SimPoints + hk1SimPoints;
    const postHk1Gpa = postHk1Credits > 0 ? postHk1Points / postHk1Credits : 0;
    const afterHk1Remaining = Math.max(0, baseTotal - postHk1Credits);
    const afterHk1NeededPts = Math.max(0, targetTotalPoints - postHk1Points);
    const afterHk1ReqGpa = afterHk1Remaining > 0 ? afterHk1NeededPts / afterHk1Remaining : 0;

    return {
      totalCredits: baseTotal,
      completedCredits,
      completedPoints,
      currentGpa,
      remainingCredits,
      hk2Credits,
      hk1Credits,
      neededPoints,
      requiredRemainingGpa,
      hk2SimPoints,
      hk2SimGpa,
      postHk2Credits,
      postHk2Gpa,
      afterHk2Remaining,
      afterHk2ReqGpa,
      hk1SimPoints,
      hk1SimGpa,
      postHk1Credits,
      postHk1Gpa,
      afterHk1Remaining,
      afterHk1ReqGpa,
      gradeCounts,
      blockStats
    };
  }

  // Render Tab 1: Overview
  function renderOverview(m) {
    const kpiGridEl = document.getElementById("overview-kpi-grid");
    const privacyHintEl = document.getElementById("kpi-privacy-hint");
    const lockBtnEl = document.getElementById("btn-toggle-kpi-lock");

    if (kpiGridEl) kpiGridEl.classList.toggle("is-locked", !kpiUnlocked);
    if (privacyHintEl) {
      privacyHintEl.textContent = kpiUnlocked
        ? "🔓 Chỉ số GPA đang hiển thị (tự động ẩn khi rời app)"
        : "🔒 Chỉ số GPA đang ẩn — Chạm vào 4 ô bên dưới để mở khóa (Face ID / PIN)";
    }
    if (lockBtnEl) {
      lockBtnEl.textContent = kpiUnlocked ? "🔒 Ẩn số GPA" : "🔓 Mở khóa GPA";
    }

    const reqEl = document.getElementById("kpi-required-gpa");
    const reqSubEl = document.getElementById("kpi-required-sub");

    const ringFgEl = document.getElementById("kpi-progress-ring-fg");
    const ringValEl = document.getElementById("kpi-progress-ring-val");

    if (!kpiUnlocked) {
      document.getElementById("kpi-current-gpa").textContent = "••••";
      document.getElementById("kpi-current-pts").textContent = "••• điểm hệ số / •• TC";
      document.getElementById("kpi-progress-tc").textContent = "•• / •••";
      document.getElementById("kpi-progress-sub").textContent = "Chạm để mở khóa xem chi tiết";
      if (ringFgEl) ringFgEl.setAttribute("stroke-dashoffset", "100.5");
      if (ringValEl) ringValEl.textContent = "••%";
      document.getElementById("kpi-remaining-tc").textContent = "••• TC";
      document.getElementById("kpi-remaining-sub").textContent = "Chạm để mở khóa xem chi tiết";
      reqEl.textContent = "••••";
      reqSubEl.textContent = "Chạm để mở khóa xem chi tiết";
    } else {
      document.getElementById("kpi-current-gpa").textContent = m.currentGpa.toFixed(2);
      document.getElementById("kpi-current-pts").textContent = `${m.completedPoints.toFixed(1)} điểm hệ số / ${m.completedCredits} TC`;

      const pctNum = (m.completedCredits / m.totalCredits) * 100;
      const pct = pctNum.toFixed(1);
      document.getElementById("kpi-progress-tc").textContent = `${m.completedCredits} / ${m.totalCredits}`;
      const hk1SubNote = m.hk1Credits > 0 ? ` · ${m.hk1Credits} TC HK1` : "";
      document.getElementById("kpi-progress-sub").textContent = `Hoàn thành ${pct}% · Đang học ${m.hk2Credits} TC HK2${hk1SubNote}`;
      if (ringFgEl) {
        const circ = 100.5;
        ringFgEl.setAttribute("stroke-dashoffset", (circ - (circ * Math.min(100, pctNum)) / 100).toFixed(1));
      }
      if (ringValEl) ringValEl.textContent = `${Math.round(pctNum)}%`;

      const pureRemaining = Math.max(0, m.remainingCredits - m.hk2Credits - m.hk1Credits);
      document.getElementById("kpi-remaining-tc").textContent = `${m.remainingCredits} TC`;
      document.getElementById("kpi-remaining-sub").textContent =
        m.hk1Credits > 0
          ? `${m.hk2Credits} TC HK2 + ${m.hk1Credits} TC HK1 + ${pureRemaining} TC chưa học`
          : `${m.hk2Credits} TC đang học HK2 + ${pureRemaining} TC chưa học`;

      if (m.remainingCredits === 0) {
        reqEl.textContent = m.currentGpa >= TARGET_GPA ? "Đạt Giỏi" : m.currentGpa.toFixed(2);
        reqSubEl.textContent = "Đã hoàn tất toàn bộ chương trình 203 TC";
      } else if (m.requiredRemainingGpa <= 0) {
        reqEl.textContent = "Đã đạt";
        reqSubEl.textContent = "Điểm tích lũy đã vượt ngưỡng 3.20 (Giỏi)";
      } else {
        reqEl.textContent = m.requiredRemainingGpa.toFixed(2);
        reqSubEl.textContent = `Cần thêm ${m.neededPoints.toFixed(1)} điểm trên ${m.remainingCredits} TC còn lại`;
      }
    }

    const hk2Badge = document.getElementById("nav-hk2-badge");
    if (hk2Badge) hk2Badge.textContent = `${m.hk2Credits} TC`;
    const hk1Badge = document.getElementById("nav-hk1-badge");
    if (hk1Badge) hk1Badge.textContent = `${m.hk1Credits} TC`;

    // 5-block progress bars (compact clickable items jumping to Tab 7)
    const blockContainer = document.getElementById("overview-blocks");
    blockContainer.innerHTML = Object.keys(window.BLOCK_META)
      .map((key) => {
        const meta = window.BLOCK_META[key];
        const st = m.blockStats[key];
        const donePct = Math.min(100, (st.completed / meta.targetCredits) * 100);
        const hk2Pct = Math.min(100 - donePct, (st.hk2 / meta.targetCredits) * 100);
        const hk1Pct = Math.min(100 - donePct - hk2Pct, (st.hk1 / meta.targetCredits) * 100);
        const notes = [];
        if (st.hk2 > 0) notes.push(`+${st.hk2} HK2`);
        if (st.hk1 > 0) notes.push(`+${st.hk1} HK1`);
        const noteStr = notes.length > 0 ? ` · ${notes.join(", ")}` : "";
        return `
          <button type="button" class="block-progress-item is-clickable" data-ov-jump-block="${escapeHtml(key)}" title="Mở khối này trong Tab Chương trình">
            <div class="block-progress-meta">
              <span class="block-progress-name">${escapeHtml(meta.title)}</span>
              <span class="block-progress-nums mono">${st.completed}/${meta.targetCredits} TC${escapeHtml(noteStr)}</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill-done" style="width: ${donePct.toFixed(1)}%"></div>
              <div class="progress-fill-hk2" style="width: ${hk2Pct.toFixed(1)}%"></div>
              <div class="progress-fill-hk1" style="width: ${hk1Pct.toFixed(1)}%"></div>
            </div>
          </button>
        `;
      })
      .join("");

    // Today's Dashboard ("Hôm nay cần làm gì"): Today's Schedule + 3-Day Due Todolist
    const today = getTodayISO();
    const todayDescEl = document.getElementById("overview-today-date-desc");
    if (todayDescEl) {
      todayDescEl.textContent = `${formatDateVN(today)} · Lịch trong ngày & Todolist hạn ≤ 3 ngày`;
    }

    const todayEvents = state.events
      .filter((ev) => ev.date === today)
      .sort((a, b) => (a.start || "").localeCompare(b.start || ""));

    const dueTodos = state.todos
      .filter((t) => {
        if (t.done || !t.dueDate) return false;
        const diff = daysBetween(today, t.dueDate);
        return diff <= 3;
      })
      .sort((a, b) => {
        const dCmp = a.dueDate.localeCompare(b.dueDate);
        if (dCmp !== 0) return dCmp;
        const pRank = { high: 0, medium: 1, low: 2 };
        return (pRank[a.priority] ?? 1) - (pRank[b.priority] ?? 1);
      });

    const summaryPill = document.getElementById("overview-today-summary-pill");
    if (summaryPill) {
      summaryPill.textContent = `${todayEvents.length} lịch · ${dueTodos.length} việc`;
    }

    const TODAY_LIMIT = 5;
    const todaySchedEl = document.getElementById("overview-today-schedule");
    if (todaySchedEl) {
      if (todayEvents.length === 0) {
        todaySchedEl.innerHTML = `<div class="today-dash-empty">Hôm nay không có lịch học hay sự kiện nào.</div>`;
      } else {
        const visibleEvs = state.todaySchedExpanded ? todayEvents : todayEvents.slice(0, TODAY_LIMIT);
        const typeMap = {
          exam: { label: "Thi", cls: "pill-rose" },
          pretest: { label: "Pretest", cls: "pill-amber" },
          event: { label: "Event", cls: "pill-purple" },
          class: { label: "Học", cls: "pill-blue" }
        };
        let schedHtml = visibleEvs
          .map((ev) => {
            const tm = typeMap[ev.type] || typeMap.class;
            return `
              <div class="today-dash-item">
                <div class="today-dash-item-body">
                  <div class="today-dash-item-title">${escapeHtml(ev.title)}</div>
                  <div class="today-dash-item-meta">
                    <span class="pill ${tm.cls}">${tm.label}</span>
                    <span class="mono">${escapeHtml(ev.start)}–${escapeHtml(ev.end)}</span>
                    ${ev.location ? `<span>📍 ${escapeHtml(ev.location)}</span>` : ""}
                  </div>
                </div>
              </div>
            `;
          })
          .join("");

        if (todayEvents.length > TODAY_LIMIT) {
          const extra = todayEvents.length - TODAY_LIMIT;
          schedHtml += `
            <button type="button" class="btn btn-ghost btn-sm today-dash-toggle" data-action="toggle-today-sched">
              ${state.todaySchedExpanded ? "Thu gọn ▴" : `Xem thêm ${extra} lịch nữa ▾`}
            </button>
          `;
        }
        todaySchedEl.innerHTML = schedHtml;
      }
    }

    const dueTodosEl = document.getElementById("overview-due-todos");
    if (dueTodosEl) {
      if (dueTodos.length === 0) {
        dueTodosEl.innerHTML = `<div class="today-dash-empty">Không có đầu việc nào đến hạn trong 3 ngày tới.</div>`;
      } else {
        const visibleTodos = state.todayTodosExpanded ? dueTodos : dueTodos.slice(0, TODAY_LIMIT);
        let todoHtml = visibleTodos
          .map((t) => {
            const subj = getSubjectInfo(t.courseId);
            const diff = daysBetween(today, t.dueDate);
            const duePill =
              diff < 0
                ? `<span class="pill pill-rose mono">Quá hạn ${Math.abs(diff)}n</span>`
                : diff === 0
                ? `<span class="pill pill-rose mono">Hôm nay</span>`
                : `<span class="pill pill-amber mono">Còn ${diff}n (${formatDayMonthVN(t.dueDate)})</span>`;
            return `
              <div class="today-dash-item">
                <input
                  type="checkbox"
                  class="task-checkbox"
                  style="width: 17px; height: 17px; margin-top: 0.12rem;"
                  data-action="toggle-task"
                  data-id="${escapeHtml(t.id)}"
                  aria-label="Hoàn thành: ${escapeHtml(t.title)}"
                />
                <div class="today-dash-item-body">
                  <div class="today-dash-item-title">${escapeHtml(t.title)}</div>
                  <div class="today-dash-item-meta">
                    ${duePill}
                    <span>${escapeHtml(subj.name)}</span>
                  </div>
                </div>
              </div>
            `;
          })
          .join("");

        if (dueTodos.length > TODAY_LIMIT) {
          const extra = dueTodos.length - TODAY_LIMIT;
          todoHtml += `
            <button type="button" class="btn btn-ghost btn-sm today-dash-toggle" data-action="toggle-today-todos">
              ${state.todayTodosExpanded ? "Thu gọn ▴" : `Xem thêm ${extra} việc nữa ▾`}
            </button>
          `;
        }
        dueTodosEl.innerHTML = todoHtml;
      }
    }

    // Top 3 Upcoming Exams / Pretests (live GMT+7 countdown)
    const jumpSchedBtn = document.getElementById("btn-jump-schedule");
    if (jumpSchedBtn) {
      jumpSchedBtn.textContent = `Xem toàn bộ ${state.events.length} lịch →`;
    }

    const upcomingExams = state.events
      .filter((e) => {
        if (e.type !== "exam" && e.type !== "pretest") return false;
        const iso = MMJ.buildEventTimestampISO ? MMJ.buildEventTimestampISO(e) : "";
        const cd = MMJ.getExamCountdown ? MMJ.getExamCountdown(iso) : null;
        return cd ? !cd.isDone : e.date >= today;
      })
      .sort((a, b) => (a.date + (a.start || "")).localeCompare(b.date + (b.start || "")))
      .slice(0, 3);

    const upcomingEl = document.getElementById("overview-upcoming-exams");
    if (upcomingExams.length === 0) {
      upcomingEl.innerHTML = `<div class="empty-state" style="grid-column: 1 / -1; padding: 1.2rem;">Không còn lịch thi hoặc Pretest nào sắp tới từ hôm nay (${formatShortDateVN(today)}).</div>`;
    } else {
      upcomingEl.innerHTML = upcomingExams
        .map((ev) => {
          const iso = MMJ.buildEventTimestampISO ? MMJ.buildEventTimestampISO(ev) : "";
          const cd = MMJ.getExamCountdown ? MMJ.getExamCountdown(iso) : null;
          const cdLabel = cd ? cd.label : `Còn ${daysBetween(today, ev.date)} ngày`;
          const cdTier = cd ? cd.tier : "is-normal";
          const badgeClass = ev.type === "exam" ? "pill-rose" : "pill-amber";
          const typeLabel = ev.type === "exam" ? "Thi chính thức" : "Pretest";
          return `
            <div class="upcoming-item">
              <div class="upcoming-top">
                <span class="pill ${badgeClass}">${typeLabel}</span>
                <span class="exam-prep-countdown-pill ${cdTier} mono" style="margin:0;padding:0.12rem 0.5rem;font-size:0.7rem;" data-ep-countdown="${escapeHtml(iso)}">
                  <span class="ep-cd-dot" aria-hidden="true"></span>
                  <span class="ep-cd-text">${escapeHtml(cdLabel)}</span>
                </span>
              </div>
              <div class="upcoming-title">${escapeHtml(ev.title)}</div>
              <div class="upcoming-meta mono">
                <span>📅 ${formatShortDateVN(ev.date)}</span>
                <span>⏰ ${escapeHtml(ev.start)}–${escapeHtml(ev.end)}</span>
                ${ev.location ? `<span>📍 ${escapeHtml(ev.location)}</span>` : ""}
              </div>
            </div>
          `;
        })
        .join("");
      if (MMJ.ExamCountdownEngine) MMJ.ExamCountdownEngine.tick();
    }
    renderDevices();
  }

  function formatEpDateTime24VN(msOrIso) {
    const ms = typeof msOrIso === "number" ? msOrIso : Date.parse(msOrIso || "");
    if (!Number.isFinite(ms) || ms <= 0) return "";
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Ho_Chi_Minh",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    }).formatToParts(new Date(ms));
    const get = (t) => (parts.find((p) => p.type === t) || {}).value || "00";
    const hh = get("hour") === "24" ? "00" : get("hour");
    return `${get("day")}/${get("month")}/${get("year")} ${hh}:${get("minute")}`;
  }

  function updateFooterQuestionsTimestamp() {
    let latestMs = 0;
    let hasItems = false;
    const _epCache = MMJ.getEpBankCache && MMJ.getEpBankCache();
    if (_epCache) {
      _epCache.forEach((b) => {
        if (!b) return;
        const cnt = (Array.isArray(b.mcqs) ? b.mcqs.length : 0) + (Array.isArray(b.cards) ? b.cards.length : 0);
        if (cnt > 0) hasItems = true;
        if (cnt > 0 && b.updatedAt) {
          const t = Date.parse(b.updatedAt) || 0;
          if (t > latestMs) latestMs = t;
        }
      });
    }
    const formatted = hasItems && latestMs > 0 ? formatEpDateTime24VN(latestMs) : "";
    const footerTimeEl = document.getElementById("footer-questions-updated-time");
    if (footerTimeEl) {
      footerTimeEl.textContent = formatted || "Chưa có dữ liệu";
    }
    const subTimeEl = document.getElementById("footer-questions-updated");
    if (subTimeEl) {
      subTimeEl.textContent = formatted || "Chưa có ngày cập nhật";
    }
  }

  function renderDevices() {
    const verBadge = document.getElementById("overview-app-version");
    if (verBadge) verBadge.textContent = APP_VERSION;
    const subVerBadge = document.getElementById("subpage-version-badge");
    if (subVerBadge) subVerBadge.textContent = APP_VERSION;
    const footerVer = document.getElementById("footer-app-version");
    if (footerVer) footerVer.textContent = `Phiên bản ${APP_VERSION}`;
    const footerBottomVer = document.getElementById("footer-bottom-version");
    if (footerBottomVer) footerBottomVer.textContent = `MyMedJourn · phiên bản ${APP_VERSION}`;
    updateFooterQuestionsTimestamp();
    const hintEl = document.getElementById("overview-devices-hint");
    if (hintEl) {
      if (!syncCfg.token || !syncCfg.gistId) {
        hintEl.style.display = "block";
        hintEl.textContent = "⚠️ Chưa kết nối GitHub Gist — hãy nhập Token & Gist ID ở nút Đồng bộ góc trên phải để thấy các thiết bị khác.";
      } else if (MMJ.getSyncState && MMJ.getSyncState().status === "error") {
        hintEl.style.display = "block";
        hintEl.textContent = `⚠️ ${MMJ.getSyncState().msg}`;
      } else {
        hintEl.style.display = "none";
      }
    }
    const listEl = document.getElementById("overview-devices-list");
    if (!listEl) return;

    const myId = getOrCreateDeviceId();
    const devices = mergeDevicesList(state.devices, []);

    if (devices.length === 0) {
      listEl.innerHTML = `<div class="empty-state" style="padding: 1rem;">Chưa có thiết bị nào được ghi nhận.</div>`;
      return;
    }

    const nowMs = Date.now();
    listEl.innerHTML = devices
      .map((d) => {
        const isMe = d.id === myId;
        const icon = d.kind === "laptop" ? "💻" : "📱";
        const ver = d.appVersion || "cũ";
        const verMatch = ver === APP_VERSION;
        const seenMs = Date.parse(d.lastSeenAt || 0) || 0;
        const isOnline = isMe ? navigator.onLine : Boolean(d.online) && nowMs - seenMs <= 3 * 60 * 1000;
        const seenStr = d.lastSeenAt ? formatTimeShort(d.lastSeenAt) : "Chưa rõ";
        const offStr = d.lastOfflineAt ? formatTimeShort(d.lastOfflineAt) : seenStr;
        const syncStr = d.lastSyncedAt ? formatTimeShort(d.lastSyncedAt) : "Chưa đồng bộ Gist";
        return `
          <div class="device-row ${isMe ? "is-current" : ""}">
            <div class="device-row-main">
              <div class="device-row-title">
                <span>${icon} ${escapeHtml(d.name || "Thiết bị")}</span>
                ${isMe ? `<span class="pill pill-brand">Thiết bị này</span>` : ""}
                <span class="pill ${isOnline ? "pill-emerald" : "pill-neutral"} device-status-pill">
                  <span class="device-status-dot ${isOnline ? "online" : "offline"}"></span>
                  ${isOnline ? "Online" : "Offline"}
                </span>
                <span class="pill ${verMatch ? "pill-emerald" : "pill-amber"} mono">${escapeHtml(ver)}</span>
              </div>
              <div class="device-row-meta">
                <span>${escapeHtml(d.mode || "Web")}</span>
                ${
                  isOnline
                    ? `<span>· Hoạt động: ${escapeHtml(seenStr)}</span>`
                    : `<span>· Online gần nhất: ${escapeHtml(seenStr)}</span>`
                }
                <span>· Cloud: ${escapeHtml(syncStr)}</span>
              </div>
            </div>
            <div class="device-row-actions">
              <button type="button" class="btn btn-ghost btn-sm" data-action="rename-device" data-id="${escapeHtml(d.id)}" title="Đổi tên thiết bị">✎</button>
              ${!isMe ? `<button type="button" class="btn btn-ghost btn-sm" data-action="delete-device" data-id="${escapeHtml(d.id)}" title="Xóa thiết bị">✕</button>` : ""}
            </div>
          </div>
        `;
      })
      .join("");
  }

  // Render Tab 2: HK2 Plan
  function renderHk2(m) {
    const hk2Courses = state.courses.filter((c) => c.status === "hk2");
    document.getElementById("hk2-sim-gpa").textContent = m.hk2SimGpa.toFixed(2);
    document.getElementById("hk2-sim-pts").textContent = `${m.hk2SimPoints.toFixed(1)} điểm hệ số / ${m.hk2Credits} TC`;
    document.getElementById("hk2-post-gpa").textContent = m.postHk2Gpa.toFixed(2);
    document.getElementById("hk2-post-sub").textContent = `Tích lũy dự kiến trên ${m.postHk2Credits} TC`;
    document.getElementById("hk2-next-req").textContent =
      m.afterHk2Remaining > 0 ? Math.max(0, m.afterHk2ReqGpa).toFixed(2) : "Hoàn tất";
    document.getElementById("hk2-next-sub").textContent = `Cần đạt trên ${m.afterHk2Remaining} TC còn lại sau HK2`;

    const tbody = document.getElementById("hk2-table-body");
    if (hk2Courses.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" class="empty-state">Hiện không có môn nào ở trạng thái "Đang học HK2". Bạn có thể chuyển trạng thái môn ở tab Chương trình 203 TC.</td></tr>`;
      return;
    }

    tbody.innerHTML = hk2Courses
      .map((c, idx) => {
        const sg = c.simGrade || c.hk2Target || "B+";
        const pt = GRADE_POINTS[sg] !== undefined ? (GRADE_POINTS[sg] * c.credits).toFixed(1) : "—";
        const isHeavy = c.credits >= 3;
        const optionsHtml = GRADE_ORDER.map(
          (g) => `<option value="${g}" ${sg === g ? "selected" : ""}>${g} (${GRADE_POINTS[g].toFixed(1)})</option>`
        ).join("");
        return `
          <tr>
            <td class="mono" style="color: var(--text-muted)">${idx + 1}</td>
            <td class="mono" style="font-size: 0.82rem; color: var(--text-secondary)">${escapeHtml(c.code || "—")}</td>
            <td class="course-name-cell">
              ${escapeHtml(c.name)}
              ${isHeavy ? `<span class="weight-tag">Trọng số ${c.credits} TC</span>` : ""}
            </td>
            <td class="mono"><strong>${c.credits}</strong> TC</td>
            <td>
              <select class="select-control grade-select mono" data-action="hk2-sim-grade" data-id="${escapeHtml(c.id)}" aria-label="Điểm dự kiến ${escapeHtml(c.name)}">
                ${optionsHtml}
              </select>
            </td>
            <td>
              <div style="display: flex; align-items: center; justify-content: space-between; gap: 0.5rem;">
                <span class="mono" style="font-weight: 700; color: var(--brand-primary)">${pt} đ</span>
                <button type="button" class="btn btn-sm" data-action="hk2-commit" data-id="${escapeHtml(c.id)}" title="Chốt điểm này thành môn Đã học">Chốt điểm</button>
              </div>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  // Render Tab 3: HK1 Plan (Next Year)
  function renderHk1(m) {
    const hk1Courses = state.courses.filter((c) => c.status === "hk1");
    document.getElementById("hk1-sim-gpa").textContent = m.hk1Credits > 0 ? m.hk1SimGpa.toFixed(2) : "—";
    document.getElementById("hk1-sim-pts").textContent = `${m.hk1SimPoints.toFixed(1)} điểm hệ số / ${m.hk1Credits} TC`;
    document.getElementById("hk1-post-gpa").textContent = m.postHk1Gpa.toFixed(2);
    document.getElementById("hk1-post-sub").textContent =
      m.hk1Credits > 0
        ? `Tích lũy dự kiến trên ${m.postHk1Credits} TC (sau HK2 & HK1)`
        : `Chưa gán học phần nào cho HK1 · Dự phóng hiện tại trên ${m.postHk1Credits} TC`;
    document.getElementById("hk1-next-req").textContent =
      m.afterHk1Remaining > 0 ? Math.max(0, m.afterHk1ReqGpa).toFixed(2) : "Hoàn tất";
    document.getElementById("hk1-next-sub").textContent = `Cần đạt trên ${m.afterHk1Remaining} TC còn lại sau HK1`;

    const tbody = document.getElementById("hk1-table-body");
    if (hk1Courses.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" class="empty-state">Chưa có môn học nào trong <strong>Học kỳ 1 (Năm sau)</strong>. Bạn có thể tự chuyển trạng thái môn sang <strong>Đang học HK1</strong> tại tab <strong>5. Chương trình 203 TC</strong>.</td></tr>`;
      return;
    }

    tbody.innerHTML = hk1Courses
      .map((c, idx) => {
        const sg = c.simGrade || "B+";
        const pt = GRADE_POINTS[sg] !== undefined ? (GRADE_POINTS[sg] * c.credits).toFixed(1) : "—";
        const isHeavy = c.credits >= 3;
        const optionsHtml = GRADE_ORDER.map(
          (g) => `<option value="${g}" ${sg === g ? "selected" : ""}>${g} (${GRADE_POINTS[g].toFixed(1)})</option>`
        ).join("");
        return `
          <tr>
            <td class="mono" style="color: var(--text-muted)">${idx + 1}</td>
            <td class="mono" style="font-size: 0.82rem; color: var(--text-secondary)">${escapeHtml(c.code || "—")}</td>
            <td class="course-name-cell">
              ${escapeHtml(c.name)}
              ${isHeavy ? `<span class="weight-tag">Trọng số ${c.credits} TC</span>` : ""}
            </td>
            <td class="mono"><strong>${c.credits}</strong> TC</td>
            <td>
              <select class="select-control grade-select mono" data-action="hk1-sim-grade" data-id="${escapeHtml(c.id)}" aria-label="Điểm dự kiến ${escapeHtml(c.name)}">
                ${optionsHtml}
              </select>
            </td>
            <td>
              <div style="display: flex; align-items: center; justify-content: space-between; gap: 0.45rem; flex-wrap: wrap;">
                <span class="mono" style="font-weight: 700; color: var(--brand-primary)">${pt} đ</span>
                <div style="display: flex; gap: 0.35rem;">
                  <button type="button" class="btn btn-sm" data-action="hk1-commit" data-id="${escapeHtml(c.id)}" title="Chốt điểm này thành môn Đã học">Chốt điểm</button>
                  <button type="button" class="btn btn-ghost btn-sm" data-action="hk1-remove" data-id="${escapeHtml(c.id)}" title="Chuyển lại về Chưa học" aria-label="Bỏ ${escapeHtml(c.name)} khỏi HK1">✕</button>
                </div>
              </div>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  /* ==========================================================================
     Tab 4: Đầu việc môn học (Subject Todolist)
     ========================================================================== */

  function getSubjectInfo(courseId) {
    const sp = SPECIAL_TASK_SUBJECTS.find((s) => s.id === courseId);
    if (sp) return { id: sp.id, code: sp.code, name: sp.name, status: "special" };
    const found = state.courses.find((c) => c.id === courseId);
    if (found) {
      return {
        id: found.id,
        code: found.code || "Tự chọn",
        name: found.name,
        status: found.status,
        credits: found.credits
      };
    }
    return { id: courseId, code: "KHÁC", name: "Học phần khác", status: "other" };
  }

  function removeTodosForCourse(courseId) {
    const before = state.todos.length;
    state.todos = state.todos.filter((t) => t.courseId !== courseId);
    return before - state.todos.length;
  }

  function populateTaskCourseSelect() {
    const sel = document.getElementById("task-course-select");
    if (!sel) return;
    const prevVal = sel.value;

    const hk2 = state.courses.filter((c) => c.status === "hk2");
    const hk1 = state.courses.filter((c) => c.status === "hk1");
    const remaining = state.courses.filter((c) => c.status === "remaining");

    let html = "";
    if (hk2.length > 0) {
      html += `<optgroup label="Đang học HK2 (${hk2.length} môn)">`;
      hk2.forEach((c) => {
        html += `<option value="${escapeHtml(c.id)}">${escapeHtml(c.name)} (${c.credits} TC)</option>`;
      });
      html += `</optgroup>`;
    }
    if (hk1.length > 0) {
      html += `<optgroup label="Đang học HK1 (${hk1.length} môn)">`;
      hk1.forEach((c) => {
        html += `<option value="${escapeHtml(c.id)}">${escapeHtml(c.name)} (${c.credits} TC)</option>`;
      });
      html += `</optgroup>`;
    }
    html += `<optgroup label="Lâm sàng & Kế hoạch chung">`;
    SPECIAL_TASK_SUBJECTS.forEach((sp) => {
      html += `<option value="${escapeHtml(sp.id)}">${escapeHtml(sp.name)}</option>`;
    });
    html += `</optgroup>`;

    if (remaining.length > 0) {
      html += `<optgroup label="Các môn chưa học (${remaining.length} môn)">`;
      remaining.forEach((c) => {
        const label = c.code ? `${c.name} (${c.code})` : c.name;
        html += `<option value="${escapeHtml(c.id)}">${escapeHtml(label)}</option>`;
      });
      html += `</optgroup>`;
    }

    sel.innerHTML = html;
    if (prevVal && sel.querySelector(`option[value="${CSS.escape(prevVal)}"]`)) {
      sel.value = prevVal;
    }
  }

  let taskViewMode = "by_subject"; // "by_subject" | "by_due"

  function renderTaskRowHtml(t, today, showCourseBadge) {
    const tagMeta = TASK_TAG_LABELS[t.tag] || TASK_TAG_LABELS.other;
    const prioMeta = TASK_PRIORITY_LABELS[t.priority] || TASK_PRIORITY_LABELS.medium;
    let dueBadge = "";
    if (t.dueDate) {
      const diff = daysBetween(today, t.dueDate);
      if (t.done) {
        dueBadge = `<span class="pill pill-neutral mono">📅 ${formatDayMonthVN(t.dueDate)}</span>`;
      } else if (diff < 0) {
        dueBadge = `<span class="pill pill-rose mono">Quá hạn ${Math.abs(diff)}d (${formatDayMonthVN(t.dueDate)})</span>`;
      } else if (diff === 0) {
        dueBadge = `<span class="pill pill-rose mono">Hôm nay</span>`;
      } else if (diff <= 3) {
        dueBadge = `<span class="pill pill-amber mono">Còn ${diff}d (${formatDayMonthVN(t.dueDate)})</span>`;
      } else {
        dueBadge = `<span class="pill pill-neutral mono">📅 ${formatDayMonthVN(t.dueDate)}</span>`;
      }
    }
    const courseChip = showCourseBadge
      ? `<span class="pill pill-blue">${escapeHtml(getSubjectInfo(t.courseId).name)}</span>`
      : "";

    return `
      <div class="task-item ${t.done ? "is-done" : ""}">
        <input
          type="checkbox"
          class="task-checkbox"
          data-action="toggle-task"
          data-id="${escapeHtml(t.id)}"
          ${t.done ? "checked" : ""}
          aria-label="Đánh dấu hoàn thành: ${escapeHtml(t.title)}"
        />
        <div class="task-item-body">
          <div class="task-item-title">${escapeHtml(t.title)}</div>
          <div class="task-item-meta">
            ${courseChip}
            <span class="pill ${tagMeta.cls}">${tagMeta.label}</span>
            ${t.priority === "high" ? `<span class="pill ${prioMeta.cls}">${prioMeta.label}</span>` : ""}
            ${dueBadge}
          </div>
        </div>
        <div class="task-item-actions">
          <button
            type="button"
            class="btn btn-ghost btn-sm"
            data-action="edit-task"
            data-id="${escapeHtml(t.id)}"
            title="Sửa đầu việc &amp; Hạn hoàn thành"
            aria-label="Sửa ${escapeHtml(t.title)}"
          >✎</button>
          <button
            type="button"
            class="btn btn-ghost btn-sm"
            data-action="delete-task"
            data-id="${escapeHtml(t.id)}"
            title="Xóa đầu việc"
            aria-label="Xóa ${escapeHtml(t.title)}"
          >✕</button>
        </div>
      </div>
    `;
  }

  function renderTasks() {
    populateTaskCourseSelect();

    const today = getTodayISO();
    const total = state.todos.length;
    const doneCount = state.todos.filter((t) => t.done).length;
    const pendingCount = total - doneCount;
    const highPending = state.todos.filter((t) => !t.done && t.priority === "high").length;

    let dueSoonCount = 0;
    let overdueCount = 0;
    const urgentTasks = [];
    state.todos.forEach((t) => {
      if (t.done) return;
      const diff = t.dueDate ? daysBetween(today, t.dueDate) : null;
      if (diff !== null && diff < 0) {
        overdueCount++;
        dueSoonCount++;
        urgentTasks.push({ t, rank: 0, diff });
      } else if (diff !== null && diff <= 3) {
        dueSoonCount++;
        urgentTasks.push({ t, rank: 1, diff });
      } else if (t.priority === "high") {
        urgentTasks.push({ t, rank: 2, diff: diff !== null ? diff : 999 });
      }
    });
    urgentTasks.sort((a, b) => a.rank - b.rank || a.diff - b.diff);

    const uniqueSubjects = new Set(state.todos.map((t) => t.courseId));

    // Nav badge
    const navBadge = document.getElementById("nav-tasks-badge");
    if (navBadge) navBadge.textContent = String(pendingCount);

    // KPIs
    document.getElementById("tasks-kpi-pending").textContent = String(pendingCount);
    document.getElementById("tasks-kpi-pending-sub").textContent = `Ưu tiên cao: ${highPending} việc`;
    document.getElementById("tasks-kpi-done").textContent = String(doneCount);
    const rate = total > 0 ? Math.round((doneCount / total) * 100) : 0;
    document.getElementById("tasks-kpi-rate").textContent = `${rate}%`;
    document.getElementById("tasks-kpi-due").textContent = String(dueSoonCount);
    document.getElementById("tasks-kpi-due-sub").textContent =
      overdueCount > 0 ? `${overdueCount} quá hạn` : "Không quá hạn";
    document.getElementById("tasks-kpi-subjects").textContent = String(uniqueSubjects.size);

    // Smart Focus Bar
    const focusBar = document.getElementById("tasks-focus-bar");
    if (focusBar) {
      if (urgentTasks.length > 0 && state.taskFilter !== "done") {
        focusBar.hidden = false;
        const focusItemsHtml = urgentTasks
          .slice(0, 5)
          .map(({ t, diff }) => {
            const subj = getSubjectInfo(t.courseId);
            const tagText =
              diff < 0
                ? `Quá hạn ${Math.abs(diff)}d`
                : diff === 0
                  ? "Hôm nay"
                  : diff <= 3
                    ? `Còn ${diff}d`
                    : "Gấp";
            return `
              <label class="tasks-focus-item">
                <input type="checkbox" class="task-checkbox" data-action="toggle-task" data-id="${escapeHtml(t.id)}" />
                <span class="tasks-focus-title">${escapeHtml(t.title)}</span>
                <span class="pill pill-neutral">${escapeHtml(subj.name)}</span>
                <span class="pill ${diff !== null && diff <= 0 ? "pill-rose" : "pill-amber"} mono">${tagText}</span>
              </label>
            `;
          })
          .join("");
        focusBar.innerHTML = `
          <div class="tasks-focus-head">
            <span>⚡ Cần làm ngay</span>
            <span class="pill pill-rose mono">${urgentTasks.length} việc</span>
          </div>
          <div class="tasks-focus-list">${focusItemsHtml}</div>
        `;
      } else {
        focusBar.hidden = true;
        focusBar.innerHTML = "";
      }
    }

    // Filter pills & view switcher active state
    document.querySelectorAll("[data-task-filter]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-task-filter") === state.taskFilter);
    });
    document.querySelectorAll("[data-task-view]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-task-view") === taskViewMode);
    });

    // Course filter dropdown
    const courseFilterEl = document.getElementById("select-task-course-filter");
    if (courseFilterEl) {
      const subjectOptions = Array.from(uniqueSubjects).map((cid) => getSubjectInfo(cid));
      courseFilterEl.innerHTML =
        `<option value="all">Tất cả các môn có việc (${subjectOptions.length})</option>` +
        subjectOptions
          .map(
            (s) =>
              `<option value="${escapeHtml(s.id)}" ${state.taskCourseFilter === s.id ? "selected" : ""}>${escapeHtml(s.name)}</option>`
          )
          .join("");
      if (state.taskCourseFilter !== "all" && !uniqueSubjects.has(state.taskCourseFilter)) {
        state.taskCourseFilter = "all";
        courseFilterEl.value = "all";
      }
    }

    const q = state.taskSearch.trim().toLowerCase();
    const filtered = state.todos.filter((t) => {
      if (state.taskFilter === "pending" && t.done) return false;
      if (state.taskFilter === "done" && !t.done) return false;
      if (state.taskFilter === "high" && (t.done || t.priority !== "high")) return false;
      if (state.taskCourseFilter !== "all" && t.courseId !== state.taskCourseFilter) return false;
      if (q) {
        const subj = getSubjectInfo(t.courseId);
        const hay = `${t.title} ${subj.name} ${subj.code}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const container = document.getElementById("tasks-groups-container");
    if (state.todos.length === 0) {
      container.innerHTML = `<div class="surface-card empty-state" style="grid-column: 1 / -1;">Chưa có đầu việc nào. Hãy chọn môn học ở thanh phía trên và nhập việc cần làm đầu tiên!</div>`;
      return;
    }
    if (filtered.length === 0) {
      container.innerHTML = `<div class="surface-card empty-state" style="grid-column: 1 / -1;">Không có đầu việc nào khớp với bộ lọc hiện tại.</div>`;
      return;
    }

    const priorityRank = { high: 0, medium: 1, low: 2 };
    const sortTasks = (arr) =>
      arr.sort((a, b) => {
        if (a.done !== b.done) return a.done ? 1 : -1;
        if (priorityRank[a.priority] !== priorityRank[b.priority]) {
          return priorityRank[a.priority] - priorityRank[b.priority];
        }
        if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate);
        if (a.dueDate) return -1;
        if (b.dueDate) return 1;
        return b.createdAt.localeCompare(a.createdAt);
      });

    if (taskViewMode === "by_due") {
      const buckets = [
        { id: "overdue", title: "🔴 Quá hạn", pill: "pill-rose", items: [] },
        { id: "soon", title: "🟠 Hôm nay & 3 ngày tới", pill: "pill-amber", items: [] },
        { id: "later", title: "🔵 Sắp tới", pill: "pill-blue", items: [] },
        { id: "nodate", title: "⚪ Chưa đặt hạn", pill: "pill-neutral", items: [] },
        { id: "done", title: "✅ Đã hoàn thành", pill: "pill-brand", items: [] }
      ];
      filtered.forEach((t) => {
        if (t.done) {
          buckets[4].items.push(t);
          return;
        }
        if (!t.dueDate) {
          buckets[3].items.push(t);
          return;
        }
        const diff = daysBetween(today, t.dueDate);
        if (diff < 0) buckets[0].items.push(t);
        else if (diff <= 3) buckets[1].items.push(t);
        else buckets[2].items.push(t);
      });

      const dueHtml = buckets
        .filter((b) => b.items.length > 0)
        .map((b) => {
          sortTasks(b.items);
          return `
            <article class="surface-card subject-task-card">
              <div class="subject-card-head">
                <h3 class="subject-card-title">${b.title}</h3>
                <span class="pill ${b.pill} mono">${b.items.length} việc</span>
              </div>
              <div class="subject-task-list">${b.items.map((t) => renderTaskRowHtml(t, today, true)).join("")}</div>
            </article>
          `;
        })
        .join("");

      container.innerHTML = dueHtml;
      return;
    }

    // Group by courseId
    const groups = new Map();
    filtered.forEach((t) => {
      if (!groups.has(t.courseId)) groups.set(t.courseId, []);
      groups.get(t.courseId).push(t);
    });

    let html = "";
    groups.forEach((items, courseId) => {
      const subj = getSubjectInfo(courseId);
      const allForCourse = state.todos.filter((t) => t.courseId === courseId);
      const doneForCourse = allForCourse.filter((t) => t.done).length;
      const pctCourse = allForCourse.length > 0 ? Math.round((doneForCourse / allForCourse.length) * 100) : 0;

      sortTasks(items);
      const pendingItems = items.filter((t) => !t.done);
      const doneItems = items.filter((t) => t.done);

      const pendingHtml = pendingItems.map((t) => renderTaskRowHtml(t, today, false)).join("");
      const doneHtml =
        doneItems.length > 0
          ? state.taskFilter === "done"
            ? doneItems.map((t) => renderTaskRowHtml(t, today, false)).join("")
            : `<details class="tasks-done-details">
                <summary>Đã xong (${doneItems.length})</summary>
                <div class="subject-task-list">${doneItems.map((t) => renderTaskRowHtml(t, today, false)).join("")}</div>
              </details>`
          : "";

      const statusPill =
        subj.status === "hk2"
          ? `<span class="pill pill-amber">HK2</span>`
          : subj.status === "hk1"
          ? `<span class="pill pill-blue">HK1</span>`
          : "";

      html += `
        <article class="surface-card subject-task-card">
          <div class="subject-card-head">
            <div>
              <h3 class="subject-card-title">${escapeHtml(subj.name)}</h3>
              <span class="subject-card-code mono">${escapeHtml(subj.code)}${subj.credits ? ` · ${subj.credits} TC` : ""}</span>
            </div>
            <div style="display: flex; align-items: center; gap: 0.35rem;">
              ${statusPill}
              <span class="pill pill-brand mono">${doneForCourse}/${allForCourse.length}</span>
              <button type="button" class="btn btn-sm tasks-card-add-btn" data-action="quick-add-for-course" data-id="${escapeHtml(courseId)}" title="Thêm việc cho môn này" aria-label="Thêm việc cho ${escapeHtml(subj.name)}">+</button>
            </div>
          </div>

          <div class="progress-track">
            <div class="progress-fill-done" style="width: ${pctCourse}%"></div>
          </div>

          ${pendingHtml ? `<div class="subject-task-list">${pendingHtml}</div>` : ""}
          ${doneHtml}

          ${
            doneForCourse > 0
              ? `<div class="subject-card-footer">
                  <button type="button" class="btn btn-ghost btn-sm" data-action="clear-done-course" data-id="${escapeHtml(courseId)}">Dọn ${doneForCourse} việc xong</button>
                </div>`
              : ""
          }
        </article>
      `;
    });

    container.innerHTML = html;
  }

  /* ==========================================================================
     Tab 5: 203-Credit Curriculum
     ========================================================================== */

  let curriculumOpenBlocks = null;

  function renderCurriculum() {
    document.querySelectorAll("[data-curr-filter]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-curr-filter") === state.curriculumFilter);
    });

    const q = state.curriculumSearch.trim().toLowerCase();
    const container = document.getElementById("curriculum-blocks-container");
    const blockKeys = Object.keys(window.BLOCK_META);

    if (curriculumOpenBlocks === null) {
      curriculumOpenBlocks = new Set();
    }

    const forceExpandAll = Boolean(q || state.curriculumFilter !== "all");
    const visibleBlockKeys = [];

    const blocksHtml = blockKeys
      .map((blockKey) => {
        const meta = window.BLOCK_META[blockKey];
        const allBlockCourses = state.courses.filter((c) => c.block === blockKey);
        const doneTc = allBlockCourses
          .filter((c) => c.status === "completed")
          .reduce((s, c) => s + Number(c.credits), 0);

        const filtered = allBlockCourses.filter((c) => {
          if (state.curriculumFilter === "completed" && c.status !== "completed") return false;
          if (state.curriculumFilter === "hk2" && c.status !== "hk2") return false;
          if (state.curriculumFilter === "hk1" && c.status !== "hk1") return false;
          if (state.curriculumFilter === "remaining" && c.status !== "remaining") return false;
          if (state.curriculumFilter === "heavy" && Number(c.credits) < 3) return false;
          if (q) {
            const hay = `${c.code} ${c.name} ${c.slotLabel || ""}`.toLowerCase();
            if (!hay.includes(q)) return false;
          }
          return true;
        });

        if (filtered.length === 0) return "";
        visibleBlockKeys.push(blockKey);

        const isOpen = forceExpandAll || curriculumOpenBlocks.has(blockKey);
        const pct = meta.targetCredits > 0 ? Math.min(100, Math.round((doneTc / meta.targetCredits) * 100)) : 0;

        const rowsHtml = isOpen
          ? filtered
              .map((c) => {
                const isHeavy = Number(c.credits) >= 3;
                let nameCellHtml = "";
                if (c.block === "elective") {
                  const opts = window.ELECTIVE_OPTIONS.map((opt) => {
                    const selected = (c.code && c.code === opt.code) || (!c.code && !opt.code);
                    const label = opt.code ? `${opt.name} (${opt.code})` : opt.name;
                    return `<option value="${escapeHtml(opt.code)}" ${selected ? "selected" : ""}>${escapeHtml(label)}</option>`;
                  }).join("");
                  nameCellHtml = `
                    <div style="display: flex; flex-direction: column; gap: 0.2rem;">
                      <span style="font-size: 0.72rem; color: var(--text-muted);">${escapeHtml(c.slotLabel || "Tín chỉ tự chọn")}</span>
                      <select class="select-control elective-select" data-action="change-elective" data-id="${escapeHtml(c.id)}" aria-label="Chọn môn tự chọn">
                        ${opts}
                      </select>
                    </div>
                  `;
                } else {
                  nameCellHtml = `
                    ${escapeHtml(c.name)}
                    ${isHeavy ? `<span class="weight-tag">${c.credits} TC</span>` : ""}
                  `;
                }

                const statusOptions = [
                  { val: "completed", label: "Đã học" },
                  { val: "hk2", label: "Đang học HK2" },
                  { val: "hk1", label: "Đang học HK1" },
                  { val: "remaining", label: "Chưa học" }
                ]
                  .map((s) => `<option value="${s.val}" ${c.status === s.val ? "selected" : ""}>${s.label}</option>`)
                  .join("");

                const activeGrade =
                  c.status === "completed"
                    ? c.grade
                    : c.status === "hk2" || c.status === "hk1"
                    ? c.simGrade || ""
                    : c.grade || "";
                const gradeOptions =
                  `<option value="" ${!activeGrade ? "selected" : ""}>—</option>` +
                  GRADE_ORDER.map(
                    (g) => `<option value="${g}" ${activeGrade === g ? "selected" : ""}>${g} (${GRADE_POINTS[g].toFixed(1)})</option>`
                  ).join("");

                return `
                  <tr>
                    <td class="mono curr-code-cell">${escapeHtml(c.code || "Tự chọn")}</td>
                    <td class="course-name-cell">${nameCellHtml}</td>
                    <td class="mono" style="width: 70px;"><strong>${c.credits}</strong> TC</td>
                    <td style="width: 150px;">
                      <select class="select-control status-select" data-action="change-status" data-id="${escapeHtml(c.id)}" aria-label="Trạng thái ${escapeHtml(c.name)}">
                        ${statusOptions}
                      </select>
                    </td>
                    <td style="width: 114px;">
                      <select class="select-control grade-select mono" data-action="change-grade" data-id="${escapeHtml(c.id)}" aria-label="Điểm ${escapeHtml(c.name)}">
                        ${gradeOptions}
                      </select>
                    </td>
                  </tr>
                `;
              })
              .join("")
          : "";

        return `
          <section class="surface-card block-section curr-accordion ${isOpen ? "is-open" : ""}">
            <button type="button" class="curr-acc-head" data-curr-block="${escapeHtml(blockKey)}" aria-expanded="${isOpen ? "true" : "false"}">
              <div class="curr-acc-left">
                <span class="curr-acc-chevron" aria-hidden="true">▾</span>
                <div>
                  <h3 class="curr-acc-title">${escapeHtml(meta.title)}</h3>
                  <span class="curr-acc-sub mono">${filtered.length} học phần</span>
                </div>
              </div>
              <div class="curr-acc-right">
                <div class="curr-acc-bar" aria-hidden="true"><span style="width: ${pct}%"></span></div>
                <span class="pill pill-brand mono">${doneTc}/${meta.targetCredits} TC</span>
              </div>
            </button>
            ${
              isOpen
                ? `<div class="table-wrap curr-acc-body">
                    <table class="course-table course-table-compact">
                      <thead>
                        <tr>
                          <th>Mã HP</th>
                          <th>Tên học phần</th>
                          <th>Tín chỉ</th>
                          <th>Trạng thái</th>
                          <th>Điểm hệ 4</th>
                        </tr>
                      </thead>
                      <tbody>${rowsHtml}</tbody>
                    </table>
                  </div>`
                : ""
            }
          </section>
        `;
      })
      .join("");

    const toggleAllBtn = document.getElementById("btn-curr-toggle-all");
    if (toggleAllBtn) {
      const allOpen = visibleBlockKeys.length > 0 && visibleBlockKeys.every((k) => curriculumOpenBlocks.has(k));
      toggleAllBtn.textContent = allOpen ? "Thu gọn tất cả" : "Mở tất cả";
    }

    container.innerHTML =
      blocksHtml || `<div class="surface-card empty-state">Không tìm thấy học phần nào khớp với bộ lọc hiện tại.</div>`;
  }

  function getFilteredScheduleEvents(i) { return MMJ.getFilteredScheduleEvents(i); }
  function renderSchedule() { return MMJ.renderSchedule && MMJ.renderSchedule(); }
  /* ==========================================================================
     Tab 8: Ôn thi Bác sĩ Nội trú (BSNT — Y Huế & YDS)
     ========================================================================== */

  const BSNT_STAGES = [
    { val: 0, label: "○ Chưa ôn", short: "", pillCls: "pill-neutral" },
    { val: 1, label: "📘 Lượt 1 (Đọc hiểu)", short: "Lượt 1", pillCls: "pill-blue" },
    { val: 2, label: "📝 Lượt 2 (Làm đề/Anki)", short: "Lượt 2", pillCls: "pill-amber" },
    { val: 3, label: "✅ Đã vững", short: "Vững ✓", pillCls: "pill-emerald" }
  ];

  function getBsntTopicStage(topicId) {
    const td = state.bsntTopicData && state.bsntTopicData[topicId];
    if (td && typeof td.stage === "number") return td.stage;
    return state.bsntProgress && state.bsntProgress[topicId] ? 3 : 0;
  }

  function setBsntTopicStage(topicId, stageVal) {
    const td = ensureBsntTopicData(topicId);
    td.stage = stageVal;
    if (!state.bsntProgress || typeof state.bsntProgress !== "object") state.bsntProgress = {};
    if (stageVal === 3) {
      state.bsntProgress[topicId] = true;
    } else {
      delete state.bsntProgress[topicId];
    }
  }

  function ensureBsntTopicData(topicId) {
    if (!state.bsntTopicData || typeof state.bsntTopicData !== "object") state.bsntTopicData = {};
    if (!state.bsntTopicData[topicId]) {
      const initStage = state.bsntProgress && state.bsntProgress[topicId] ? 3 : 0;
      state.bsntTopicData[topicId] = {
        stage: initStage,
        todos: [],
        links: [],
        noteItems: [],
        reviewCount: 0,
        lastReviewedAt: ""
      };
    }
    const td = state.bsntTopicData[topicId];
    if (!Array.isArray(td.todos)) td.todos = [];
    if (!Array.isArray(td.links)) {
      td.links = [];
      if (td.link && String(td.link).trim()) {
        td.links.push({
          id: `bl_${Date.now()}`,
          title: "",
          url: String(td.link).trim(),
          createdAt: new Date().toISOString()
        });
      }
      delete td.link;
    }
    if (!Array.isArray(td.noteItems)) {
      td.noteItems = [];
      if (td.notes && String(td.notes).trim()) {
        td.noteItems.push({
          id: `bn_${Date.now()}`,
          text: String(td.notes).trim(),
          createdAt: new Date().toISOString()
        });
      }
      delete td.notes;
    }
    return td;
  }

  function findBsntTopicMeta(topicId) {
    const data = window.BSNT_HUE_SURGERY_DATA;
    if (!data) return null;
    for (const subj of data.subjects) {
      const idx = subj.topics.findIndex((t) => t.id === topicId);
      if (idx !== -1) {
        return {
          subj,
          topic: subj.topics[idx],
          prevTopic: idx > 0 ? subj.topics[idx - 1] : null,
          nextTopic: idx < subj.topics.length - 1 ? subj.topics[idx + 1] : null
        };
      }
    }
    return null;
  }

  function renderBsntTopicDetail(topicId) {
    const detailEl = document.getElementById("bsnt-topic-detail-view");
    if (!detailEl) return;
    const meta = findBsntTopicMeta(topicId);
    if (!meta) {
      state.bsntActiveTopicId = null;
      renderBsnt();
      return;
    }
    const { subj, topic, prevTopic, nextTopic } = meta;
    const td = ensureBsntTopicData(topicId);
    const stage = getBsntTopicStage(topicId);
    const todosDone = td.todos.filter((x) => x.done).length;
    const todosTotal = td.todos.length;
    const textbooksHtml = subj.textbooks.map((tb) => `<li>${escapeHtml(tb)}</li>`).join("");

    const stageBtnsHtml = BSNT_STAGES.map(
      (st) => `
        <button type="button" class="bsnt-stage-btn ${stage === st.val ? "active" : ""}" data-bsnt-stage="${st.val}">
          ${escapeHtml(st.label)}
        </button>
      `
    ).join("");

    const todosHtml =
      todosTotal > 0
        ? td.todos
            .map(
              (item) => `
            <div class="bsnt-todo-item ${item.done ? "is-done" : ""}">
              <label class="bsnt-todo-label">
                <input type="checkbox" data-bsnt-todo-toggle="${escapeHtml(item.id)}" ${item.done ? "checked" : ""} />
                <span>${escapeHtml(item.text)}</span>
              </label>
              <button type="button" class="btn btn-ghost btn-sm" data-bsnt-todo-del="${escapeHtml(item.id)}" title="Xóa mục" aria-label="Xóa mục">✕</button>
            </div>
          `
            )
            .join("")
        : `<div class="empty-state" style="padding: 1rem 0.5rem;">Chưa có mục cần làm nào.</div>`;

    const linksHtml =
      td.links.length > 0
        ? td.links
            .map((lk) => {
              const href = /^https?:\/\//i.test(lk.url) ? lk.url : "";
              const label = lk.title || lk.url;
              return `
                <div class="bsnt-link-item">
                  ${
                    href
                      ? `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" class="bsnt-link-anchor" title="${escapeHtml(lk.url)}">🔗 ${escapeHtml(label)}</a>`
                      : `<span class="bsnt-link-anchor">${escapeHtml(label)}</span>`
                  }
                  <button type="button" class="btn btn-ghost btn-sm" data-bsnt-link-del="${escapeHtml(lk.id)}" title="Xóa link" aria-label="Xóa link">✕</button>
                </div>
              `;
            })
            .join("")
        : `<div class="empty-state" style="padding: 0.75rem 0.5rem;">Chưa có link tài liệu nào.</div>`;

    const notesHtml =
      td.noteItems.length > 0
        ? [...td.noteItems]
            .reverse()
            .map(
              (nt) => `
            <div class="bsnt-note-card">
              <div style="flex: 1; min-width: 0;">
                <div class="bsnt-note-card-body">${escapeHtml(nt.text)}</div>
                ${nt.createdAt ? `<div class="bsnt-note-card-meta mono">${formatShortDateVN(nt.createdAt.slice(0, 10))}</div>` : ""}
              </div>
              <button type="button" class="btn btn-ghost btn-sm" data-bsnt-note-del="${escapeHtml(nt.id)}" title="Xóa ghi chú" aria-label="Xóa ghi chú">✕</button>
            </div>
          `
            )
            .join("")
        : `<div class="empty-state" style="padding: 0.75rem 0.5rem;">Chưa có ghi chú nào.</div>`;

    detailEl.innerHTML = `
      <div class="bsnt-detail-topbar">
        <button type="button" class="btn btn-sm" id="btn-bsnt-back">← Quay lại đề cương Y Huế</button>
        <div style="display: flex; gap: 0.45rem; flex-wrap: wrap;">
          <button type="button" class="btn btn-ghost btn-sm" ${prevTopic ? `data-open-bsnt-topic="${escapeHtml(prevTopic.id)}"` : "disabled"}>← Bài trước</button>
          <button type="button" class="btn btn-ghost btn-sm" ${nextTopic ? `data-open-bsnt-topic="${escapeHtml(nextTopic.id)}"` : "disabled"}>Bài sau →</button>
        </div>
      </div>

      <article class="surface-card" style="margin-bottom: 1rem;">
        <div class="section-header" style="margin-bottom: 0.65rem;">
          <div>
            <div style="display: flex; gap: 0.45rem; flex-wrap: wrap; align-items: center; margin-bottom: 0.35rem;">
              <span class="pill ${subj.pillCls}">${escapeHtml(subj.name)}</span>
              ${topic.section ? `<span class="pill pill-neutral">${escapeHtml(topic.section)}</span>` : ""}
              <span class="pill pill-neutral mono">Số lần ôn: ${td.reviewCount || 0}</span>
              ${td.reviewCount > 0 ? `<button type="button" class="btn btn-ghost btn-sm" id="btn-bsnt-reset-review" title="Đặt lại số lượt ôn về 0" style="padding: 0.15rem 0.45rem; font-size: 0.74rem;">↺ Reset</button>` : ""}
              ${td.lastReviewedAt ? `<span class="pill pill-neutral mono">Ôn gần nhất: ${formatShortDateVN(td.lastReviewedAt)}</span>` : ""}
            </div>
            <h2 class="section-title" style="font-size: 1.2rem;">${escapeHtml(topic.title)}</h2>
          </div>
          <div style="display: flex; gap: 0.45rem; flex-wrap: wrap;">
            <button type="button" class="btn btn-sm" id="btn-bsnt-bump-review">+1 Lượt ôn hôm nay</button>
            <button type="button" class="btn btn-sm" id="btn-bsnt-push-todo">+ Đẩy sang Todolist</button>
          </div>
        </div>

        <div class="bsnt-textbook-box" style="margin-bottom: 0.75rem;">
          <div class="bsnt-textbook-title">📚 Giáo trình tham chiếu (${escapeHtml(subj.name)}):</div>
          <ul class="bsnt-textbook-list">${textbooksHtml}</ul>
        </div>

        <div style="font-size: 0.8rem; font-weight: 600; color: var(--text-secondary);">Mức độ nắm bài:</div>
        <div class="bsnt-stage-pills">${stageBtnsHtml}</div>
      </article>

      <div class="bsnt-detail-grid">
        <section class="surface-card">
          <div class="section-header" style="margin-bottom: 0.6rem;">
            <div>
              <h3 class="section-title" style="font-size: 1rem;">✅ Các mục cần làm</h3>
            </div>
            <span class="pill pill-brand mono">${todosDone} / ${todosTotal}</span>
          </div>

          <form id="form-bsnt-topic-todo" style="display: flex; gap: 0.45rem; flex-wrap: wrap;">
            <input
              type="text"
              id="input-bsnt-topic-todo"
              class="input-control"
              placeholder="Thêm việc cần làm..."
              style="flex: 1; min-width: 180px;"
              required
            />
            <button type="submit" class="btn btn-primary btn-sm">+ Thêm</button>
          </form>

          <div class="bsnt-todo-list">${todosHtml}</div>
        </section>

        <section class="surface-card">
          <div class="section-header" style="margin-bottom: 0.6rem;">
            <div>
              <h3 class="section-title" style="font-size: 1rem;">📝 Ghi chú &amp; Tài liệu</h3>
            </div>
          </div>

          <div style="margin-bottom: 1rem;">
            <div style="font-size: 0.82rem; font-weight: 600; color: var(--text-secondary); margin-bottom: 0.4rem;">🔗 Link tài liệu</div>
            <form id="form-bsnt-topic-link" style="display: flex; gap: 0.45rem; flex-wrap: wrap;">
              <input
                type="text"
                id="input-bsnt-link-title"
                class="input-control"
                placeholder="Tên tài liệu (tùy chọn)"
                style="flex: 1; min-width: 130px;"
              />
              <input
                type="url"
                id="input-bsnt-link-url"
                class="input-control"
                placeholder="https://..."
                style="flex: 1.4; min-width: 170px;"
                required
              />
              <button type="submit" class="btn btn-primary btn-sm">+ Thêm link</button>
            </form>
            <div class="bsnt-link-list">${linksHtml}</div>
          </div>

          <div style="border-top: 1px solid var(--border-subtle); padding-top: 0.85rem;">
            <div style="font-size: 0.82rem; font-weight: 600; color: var(--text-secondary); margin-bottom: 0.4rem;">📌 Ghi chú trọng tâm</div>
            <form id="form-bsnt-topic-note" style="display: flex; flex-direction: column; gap: 0.45rem;">
              <textarea
                id="input-bsnt-topic-note"
                class="bsnt-notes-area"
                placeholder="Nhập ghi chú..."
                required
              ></textarea>
              <div style="display: flex; justify-content: flex-end;">
                <button type="submit" class="btn btn-primary btn-sm">+ Lưu ghi chú</button>
              </div>
            </form>
            <div class="bsnt-note-list">${notesHtml}</div>
          </div>
        </section>
      </div>
    `;
  }

  let bsntOpenSubjects = null;

  function renderBsnt() {
    const mainView = document.getElementById("bsnt-main-view");
    const detailView = document.getElementById("bsnt-topic-detail-view");
    if (state.bsntActiveTopicId && mainView && detailView) {
      mainView.style.display = "none";
      detailView.style.display = "block";
      renderBsntTopicDetail(state.bsntActiveTopicId);
      return;
    }
    if (mainView) mainView.style.display = "";
    if (detailView) detailView.style.display = "none";

    document.querySelectorAll("[data-bsnt-school]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-bsnt-school") === state.bsntSchool);
    });
    document.getElementById("bsnt-panel-hue")?.classList.toggle("active", state.bsntSchool === "hue");
    document.getElementById("bsnt-panel-yds")?.classList.toggle("active", state.bsntSchool === "yds");

    const heroSub = document.getElementById("bsnt-hero-subtitle");
    const pdfLink = document.getElementById("bsnt-hue-pdf-link");
    const kpiGrid = document.getElementById("bsnt-hue-kpi-grid");
    if (heroSub) {
      heroSub.textContent =
        state.bsntSchool === "hue"
          ? "ĐHYD Huế · Đề cương Ngoại khoa 2026 (TB 2442/TB-ĐHYD) · 6 môn (120 bài)"
          : "ĐHYD TP.HCM (YDS) · Khu vực lộ trình & đề cương ôn thi BSNT";
    }
    if (pdfLink) pdfLink.style.display = state.bsntSchool === "hue" ? "" : "none";
    if (kpiGrid) kpiGrid.style.display = state.bsntSchool === "hue" ? "" : "none";

    if (state.bsntSchool !== "hue") return;

    const data = window.BSNT_HUE_SURGERY_DATA;
    const container = document.getElementById("bsnt-subjects-container");
    if (!data || !kpiGrid || !container) return;

    if (bsntOpenSubjects === null) {
      bsntOpenSubjects = new Set();
    }

    let totalTopics = 0;
    let totalDone = 0;
    let basicTopics = 0;
    let basicDone = 0;
    let clinTopics = 0;
    let clinDone = 0;

    data.subjects.forEach((subj) => {
      const doneCnt = subj.topics.filter((t) => getBsntTopicStage(t.id) === 3).length;
      totalTopics += subj.topics.length;
      totalDone += doneCnt;
      if (subj.group === "basic") {
        basicTopics += subj.topics.length;
        basicDone += doneCnt;
      } else {
        clinTopics += subj.topics.length;
        clinDone += doneCnt;
      }
    });

    const totalPct = totalTopics > 0 ? Math.round((totalDone / totalTopics) * 100) : 0;
    const basicPct = basicTopics > 0 ? Math.round((basicDone / basicTopics) * 100) : 0;
    const clinPct = clinTopics > 0 ? Math.round((clinDone / clinTopics) * 100) : 0;

    kpiGrid.innerHTML = `
      <div class="bsnt-kpi-chip">
        <span class="bsnt-kpi-chip-label">🎯 Tổng (6 môn)</span>
        <strong class="mono">${totalDone}/${totalTopics}</strong>
        <span class="pill pill-brand mono">${totalPct}%</span>
      </div>
      <div class="bsnt-kpi-chip">
        <span class="bsnt-kpi-chip-label">🧬 Y cơ sở (4 môn)</span>
        <strong class="mono">${basicDone}/${basicTopics}</strong>
        <span class="pill pill-blue mono">${basicPct}%</span>
      </div>
      <div class="bsnt-kpi-chip">
        <span class="bsnt-kpi-chip-label">🩺 Lâm sàng (2 môn)</span>
        <strong class="mono">${clinDone}/${clinTopics}</strong>
        <span class="pill pill-rose mono">${clinPct}%</span>
      </div>
    `;

    document.querySelectorAll("[data-bsnt-subj]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-bsnt-subj") === state.bsntSubjectFilter);
    });

    const q = (state.bsntSearch || "").trim().toLowerCase();
    const unstudiedOnly = Boolean(state.bsntUnstudiedOnly);
    const subjectsToShow =
      state.bsntSubjectFilter === "all"
        ? data.subjects
        : data.subjects.filter((s) => s.id === state.bsntSubjectFilter);

    const forceExpand = state.bsntSubjectFilter !== "all" || Boolean(q) || unstudiedOnly;

    const cardsHtml = subjectsToShow
      .map((subj) => {
        const doneCnt = subj.topics.filter((t) => getBsntTopicStage(t.id) === 3).length;
        const pct = subj.topics.length > 0 ? Math.round((doneCnt / subj.topics.length) * 100) : 0;
        const textbookHay = subj.textbooks.join(" ").toLowerCase();

        const filteredTopics = subj.topics.filter((t) => {
          if (unstudiedOnly && getBsntTopicStage(t.id) === 3) return false;
          if (q) {
            const topicHay = `${subj.name} ${t.section || ""} ${t.title} ${textbookHay}`.toLowerCase();
            if (!topicHay.includes(q)) return false;
          }
          return true;
        });

        if (q && filteredTopics.length === 0) return "";

        const isOpen = forceExpand || bsntOpenSubjects.has(subj.id);

        let lastSection = "";
        const topicsHtml = isOpen
          ? filteredTopics.length > 0
            ? filteredTopics
                .map((t) => {
                  const stage = getBsntTopicStage(t.id);
                  const isDone = stage === 3;
                  const stageMeta = BSNT_STAGES[stage] || BSNT_STAGES[0];
                  const td = state.bsntTopicData && state.bsntTopicData[t.id];
                  const todoHint =
                    td && Array.isArray(td.todos) && td.todos.some((x) => x.done)
                      ? `${td.todos.filter((x) => x.done).length}/${td.todos.length}`
                      : "";
                  let secHeader = "";
                  if (t.section && t.section !== lastSection) {
                    lastSection = t.section;
                    secHeader = `<div class="bsnt-topic-section">${escapeHtml(t.section)}</div>`;
                  }
                  return `
                    ${secHeader}
                    <div class="bsnt-topic-item-row ${isDone ? "is-done" : ""}">
                      <input type="checkbox" data-bsnt-topic="${escapeHtml(t.id)}" ${isDone ? "checked" : ""} title="Đánh dấu đã vững" aria-label="Đánh dấu ${escapeHtml(t.title)}" />
                      <button type="button" class="bsnt-topic-open-btn" data-open-bsnt-topic="${escapeHtml(t.id)}">${escapeHtml(t.title)}</button>
                      <div style="display:flex;align-items:center;gap:0.3rem;flex-shrink:0;">
                        ${stage > 0 && stage < 3 ? `<span class="pill ${stageMeta.pillCls} mono" style="font-size:0.68rem;">${escapeHtml(stageMeta.short)}</span>` : ""}
                        ${todoHint ? `<span class="pill pill-neutral mono" style="font-size:0.68rem;">${todoHint}</span>` : ""}
                        <span style="color:var(--text-tertiary);font-size:0.9rem;">›</span>
                      </div>
                    </div>
                  `;
                })
                .join("")
            : `<div class="empty-state" style="padding: 1rem 0.5rem;">🎉 Bạn đã ôn xong tất cả bài trong môn này!</div>`
          : "";

        const textbooksHtml = isOpen
          ? subj.textbooks.map((tb) => `<li>${escapeHtml(tb)}</li>`).join("")
          : "";

        return `
          <article class="surface-card bsnt-subject-card ${isOpen ? "is-expanded" : "is-collapsed"}">
            <button type="button" class="bsnt-subj-acc-head" data-bsnt-toggle-subj="${escapeHtml(subj.id)}" aria-expanded="${isOpen ? "true" : "false"}">
              <div style="display:flex;align-items:center;gap:0.5rem;min-width:0;">
                <span class="curr-acc-chevron" aria-hidden="true">▾</span>
                <div style="text-align:left;min-width:0;">
                  <h3 class="drl-cat-title">${escapeHtml(subj.name)}</h3>
                  <span class="drl-cat-sub mono">${subj.groupLabel} · ${doneCnt}/${subj.topics.length} bài đã vững</span>
                </div>
              </div>
              <span class="pill ${subj.pillCls} mono">${pct}%</span>
            </button>

            <div class="progress-track">
              <div class="${pct === 100 ? "progress-fill" : "progress-fill-blue"}" style="width: ${pct}%"></div>
            </div>

            ${
              isOpen
                ? `<details class="bsnt-textbook-details">
                    <summary>📚 Giáo trình &amp; Tài liệu chính (${subj.textbooks.length})</summary>
                    <ul class="bsnt-textbook-list">${textbooksHtml}</ul>
                  </details>
                  <div class="bsnt-topic-list ${state.bsntSubjectFilter === "all" && !q ? "is-wide" : ""}">${topicsHtml}</div>`
                : `<div class="bsnt-collapsed-hint">${subj.topics.length} bài · ${subj.textbooks.length} giáo trình · Bấm để mở danh sách bài</div>`
            }
          </article>
        `;
      })
      .filter(Boolean)
      .join("");

    container.innerHTML =
      cardsHtml ||
      `<div class="surface-card empty-state" style="grid-column: 1 / -1;">Không tìm thấy bài học hoặc giáo trình phù hợp với từ khóa.</div>`;
  }

  /* ==========================================================================
     Tab 6: Điểm rèn luyện (ĐRL)
     ========================================================================== */

  function formatDrlPts(num) {
    const n = Number(num) || 0;
    return Number.isInteger(n) ? String(n) : n.toFixed(1);
  }

  function populateDrlSemesterSelects() {
    const options = getDrlSemesterOptions();
    const current = getCurrentDrlSemester();
    if (!state.drlSemester || state.drlSemester === "all" || !options.includes(state.drlSemester)) {
      state.drlSemester = current;
    }

    const formSel = document.getElementById("drl-semester-select");
    if (formSel) {
      const prevFormVal = formSel.value && options.includes(formSel.value) ? formSel.value : current;
      formSel.innerHTML = options
        .map((sem) => `<option value="${escapeHtml(sem)}">${escapeHtml(sem)}</option>`)
        .join("");
      formSel.value = prevFormVal;
    }

    const filterSel = document.getElementById("select-drl-semester");
    if (filterSel) {
      filterSel.innerHTML = options
        .map((sem) => `<option value="${escapeHtml(sem)}">${escapeHtml(sem)}</option>`)
        .join("");
      filterSel.value = state.drlSemester;
    }
  }

  function renderDrl() {
    populateDrlSemesterSelects();
    const semFilter = state.drlSemester || getCurrentDrlSemester();
    const baseList = state.drlActivities.filter((d) => d.semester === semFilter);

    const stats = {
      culture: { raw: 0, capped: 0, count: 0 },
      academic: { raw: 0, capped: 0, count: 0 },
      volunteer: { raw: 0, capped: 0, count: 0 }
    };

    baseList.forEach((d) => {
      if (stats[d.category]) {
        stats[d.category].raw += Number(d.points) || 0;
        stats[d.category].count++;
      }
    });

    Object.keys(DRL_META).forEach((cat) => {
      const max = DRL_META[cat].max;
      stats[cat].capped = Math.min(max, stats[cat].raw);
    });

    ["culture", "academic", "volunteer"].forEach((cat) => {
      const meta = DRL_META[cat];
      const st = stats[cat];
      const valEl = document.getElementById(`drl-kpi-${cat}`);
      const subEl = document.getElementById(`drl-kpi-${cat}-sub`);
      if (valEl) valEl.textContent = `${formatDrlPts(st.capped)} / ${meta.max}`;
      if (subEl) {
        const rem = Math.max(0, meta.max - st.raw);
        const statusTxt =
          st.raw > meta.max
            ? `Đủ trần (tích lũy ${formatDrlPts(st.raw)}đ)`
            : rem === 0
            ? "Đã đạt tối đa"
            : `Còn thiếu ${formatDrlPts(rem)}đ`;
        subEl.textContent = `${statusTxt} · ${st.count} hoạt động`;
      }
    });

    // Active filter pills
    document.querySelectorAll("[data-drl-filter]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-drl-filter") === state.drlFilter);
    });

    const q = state.drlSearch.trim().toLowerCase();
    const catsToShow =
      state.drlFilter === "all" ? ["culture", "academic", "volunteer"] : [state.drlFilter];

    const container = document.getElementById("drl-groups-container");
    if (!container) return;

    const cardsHtml = catsToShow
      .map((cat) => {
        const meta = DRL_META[cat];
        const st = stats[cat];
        const pct = Math.min(100, Math.round((st.capped / meta.max) * 100));

        const items = baseList
          .filter((d) => {
            if (d.category !== cat) return false;
            if (q) {
              const hay = `${d.title} ${d.note || ""} ${d.semester || ""}`.toLowerCase();
              if (!hay.includes(q)) return false;
            }
            return true;
          })
          .sort((a, b) => (b.date || b.createdAt || "").localeCompare(a.date || a.createdAt || ""));

        const itemsHtml =
          items.length > 0
            ? items
                .map(
                  (d) => `
              <div class="drl-item">
                <div class="drl-item-main">
                  <div class="drl-item-title">${escapeHtml(d.title)}</div>
                  <div class="drl-item-meta">
                    <span class="pill ${meta.pillCls} mono">+${formatDrlPts(d.points)}đ</span>
                    ${d.date ? `<span class="mono">📅 ${formatShortDateVN(d.date)}</span>` : ""}
                    ${d.semester ? `<span>${escapeHtml(d.semester)}</span>` : ""}
                    ${d.note ? `<span>· ${escapeHtml(d.note)}</span>` : ""}
                  </div>
                </div>
                <div class="drl-item-right">
                  <button type="button" class="btn btn-ghost btn-sm" data-action="edit-drl" data-id="${escapeHtml(d.id)}" title="Sửa hoạt động" aria-label="Sửa ${escapeHtml(d.title)}">✎</button>
                  <button type="button" class="btn btn-ghost btn-sm" data-action="delete-drl" data-id="${escapeHtml(d.id)}" title="Xóa hoạt động" aria-label="Xóa ${escapeHtml(d.title)}">✕</button>
                </div>
              </div>
            `
                )
                .join("")
            : `<div class="empty-state" style="padding: 1.25rem 0.5rem;">Chưa có hoạt động nào trong mảng này.</div>`;

        return `
          <article class="surface-card drl-category-card">
            <div class="drl-cat-head">
              <div>
                <h3 class="drl-cat-title">${meta.title}</h3>
                <span class="drl-cat-sub mono">${formatDrlPts(st.capped)} / ${meta.max} điểm${st.raw > meta.max ? ` (thực tế ${formatDrlPts(st.raw)}đ)` : ""}</span>
              </div>
              <span class="pill ${meta.pillCls} mono">${pct}%</span>
            </div>
            <div class="progress-track">
              <div class="${meta.fillCls}" style="width: ${pct}%"></div>
            </div>
            <div class="drl-activity-list">${itemsHtml}</div>
          </article>
        `;
      })
      .join("");

    container.innerHTML = cardsHtml;
    renderSv5t();
  }

  function getSv5tCheckKey(year, checkId) {
    return `${year}::${checkId}`;
  }

  function isSv5tChecked(year, checkId) {
    return Boolean(state.sv5tChecks && state.sv5tChecks[getSv5tCheckKey(year, checkId)]);
  }

  function computeSv5tPillarStatus(pillar, yearActivities, year) {
    const acts = yearActivities.filter((a) => pillar.criteriaKeys.includes(a.criterion));
    if (pillar.id === "daoduc") {
      const drlOk = isSv5tChecked(year, "daoduc_drl");
      const condOk = isSv5tChecked(year, "daoduc_conduct");
      const done = drlOk && condOk;
      return {
        done,
        badge: done ? "Đạt tiêu chí" : `${(drlOk ? 1 : 0) + (condOk ? 1 : 0)}/2 mục`,
        subText: `${acts.length} minh chứng · ${done ? "Đủ điều kiện Đạo đức" : "Cần tick đủ 2 mục"}`,
        pct: ((drlOk ? 1 : 0) + (condOk ? 1 : 0)) * 50,
        acts
      };
    }
    if (pillar.id === "hoctap") {
      const gpaOk = isSv5tChecked(year, "hoctap_gpa");
      const otherOk = isSv5tChecked(year, "hoctap_other");
      const optCount = acts.filter((a) => a.criterion === "hoctap_opt").length;
      const optMet = optCount >= 3 || otherOk;
      const done = gpaOk && optMet;
      return {
        done,
        badge: done ? "Đạt tiêu chí" : `2.2: ${Math.min(3, optCount)}/3 HĐ`,
        subText: `${gpaOk ? "Đạt 2.1 ĐTB" : "Chưa tick 2.1"} · ${optCount} HĐ học thuật`,
        pct: Math.round(((gpaOk ? 0.5 : 0) + (optMet ? 0.5 : Math.min(1, optCount / 3) * 0.5)) * 100),
        acts
      };
    }
    if (pillar.id === "theluc") {
      const manualOk = isSv5tChecked(year, "theluc_ok");
      const done = manualOk || acts.length >= 1;
      return {
        done,
        badge: done ? "Đạt tiêu chí" : "0/1 hoạt động",
        subText: `${acts.length} hoạt động thể lực`,
        pct: done ? 100 : 0,
        acts
      };
    }
    if (pillar.id === "tinhnguyen") {
      const pts = acts.reduce((s, a) => s + (Number(a.points) || 0), 0);
      const done = pts >= 5;
      return {
        done,
        badge: `${formatDrlPts(pts)} / 5 điểm`,
        subText: `${acts.length} hoạt động · ${done ? "Đủ điểm TN" : `Còn thiếu ${formatDrlPts(Math.max(0, 5 - pts))}đ`}`,
        pct: Math.min(100, Math.round((pts / 5) * 100)),
        acts
      };
    }
    // hoinhap
    const langActs = acts.filter((a) => a.criterion === "hoinhap_lang").length;
    const skillActs = acts.filter((a) => a.criterion === "hoinhap_skill").length;
    const langOk = isSv5tChecked(year, "hoinhap_lang_ok") || langActs >= 1;
    const skillOk = isSv5tChecked(year, "hoinhap_skill_ok") || skillActs >= 2;
    const done = langOk && skillOk;
    return {
      done,
      badge: done ? "Đạt tiêu chí" : `NN: ${langOk ? "✓" : "0/1"} · KN: ${skillOk ? "✓" : `${skillActs}/2`}`,
      subText: `5.1 ${langOk ? "Đạt" : "Chưa đạt"} · 5.2 ${skillOk ? "Đạt" : `${skillActs}/2 HĐ`}`,
      pct: Math.round(((langOk ? 0.5 : 0) + (skillOk ? 0.5 : Math.min(1, skillActs / 2) * 0.5)) * 100),
      acts
    };
  }

  function renderSv5t() {
    const yearSel = document.getElementById("select-sv5t-year");
    const formYearSel = document.getElementById("sv5t-year-select");
    const kpiGrid = document.getElementById("sv5t-kpi-grid");
    const pillarsContainer = document.getElementById("sv5t-pillars-container");
    const overallBadge = document.getElementById("sv5t-overall-badge");
    if (!kpiGrid || !pillarsContainer) return;

    const year = state.sv5tYear || getCurrentSv5tYear();
    if (yearSel && yearSel.value !== year) yearSel.value = year;
    if (formYearSel && !document.getElementById("sv5t-edit-id").value) {
      formYearSel.value = year;
    }

    const yearActivities = (state.sv5tActivities || []).filter((a) => a.year === year);
    let achievedCount = 0;

    const statuses = SV5T_PILLARS.map((pillar) => {
      const st = computeSv5tPillarStatus(pillar, yearActivities, year);
      if (st.done) achievedCount++;
      return { pillar, st };
    });

    if (overallBadge) {
      overallBadge.textContent = `Đạt ${achievedCount} / 5 tiêu chí`;
      overallBadge.className = `pill ${achievedCount === 5 ? "pill-emerald" : "pill-amber"} mono`;
    }

    kpiGrid.innerHTML = statuses
      .map(
        ({ pillar, st }) => `
        <article class="surface-card">
          <div class="kpi-label">
            <span>${pillar.icon} ${escapeHtml(pillar.title.replace(/^\d+\.\s*/, ""))}</span>
            <span class="pill ${st.done ? "pill-emerald" : pillar.pillCls} mono">${escapeHtml(st.badge)}</span>
          </div>
          <div class="kpi-value mono" style="font-size: 1.35rem;">${st.done ? "Đạt ✓" : `${st.pct}%`}</div>
          <div class="kpi-sub">${escapeHtml(st.subText)}</div>
        </article>
      `
      )
      .join("");

    const criterionLabelMap = {
      daoduc: "1. Đạo đức",
      hoctap_req: "2.1 Học tập (Bắt buộc)",
      hoctap_opt: "2.2 Học tập (HĐ/Thành tích)",
      theluc: "3. Thể lực",
      tinhnguyen: "4. Tình nguyện",
      hoinhap_lang: "5.1 Ngoại ngữ",
      hoinhap_skill: "5.2 Kỹ năng"
    };

    pillarsContainer.innerHTML = statuses
      .map(({ pillar, st }) => {
        const checksHtml = pillar.checks
          .map((chk) => {
            const checked = isSv5tChecked(year, chk.id);
            return `
              <label class="sv5t-check-row">
                <input type="checkbox" data-sv5t-check="${escapeHtml(chk.id)}" ${checked ? "checked" : ""} />
                <span>${escapeHtml(chk.label)}</span>
              </label>
            `;
          })
          .join("");

        const detailsHtml = pillar.details.map((d) => `<li>${escapeHtml(d)}</li>`).join("");

        const sortedActs = [...st.acts].sort((a, b) =>
          (b.date || b.createdAt || "").localeCompare(a.date || a.createdAt || "")
        );

        const actsHtml =
          sortedActs.length > 0
            ? sortedActs
                .map(
                  (a) => `
              <div class="drl-item">
                <div class="drl-item-main">
                  <div class="drl-item-title">${escapeHtml(a.title)}</div>
                  <div class="drl-item-meta">
                    <span class="pill ${pillar.pillCls}">${escapeHtml(criterionLabelMap[a.criterion] || pillar.title)}</span>
                    ${a.points > 0 ? `<span class="pill pill-amber mono">+${formatDrlPts(a.points)}đ TN</span>` : ""}
                    <span class="pill ${a.hasProof ? "pill-emerald" : "pill-rose"}">${a.hasProof ? "✓ Có minh chứng" : "⏳ Chờ minh chứng"}</span>
                    ${a.date ? `<span class="mono">📅 ${formatShortDateVN(a.date)}</span>` : ""}
                    ${a.note ? `<span>· ${escapeHtml(a.note)}</span>` : ""}
                  </div>
                </div>
                <div class="drl-item-right">
                  <button type="button" class="btn btn-ghost btn-sm" data-action="toggle-sv5t-proof" data-id="${escapeHtml(a.id)}" title="Đổi trạng thái minh chứng">${a.hasProof ? "✓" : "○"}</button>
                  <button type="button" class="btn btn-ghost btn-sm" data-action="edit-sv5t" data-id="${escapeHtml(a.id)}" title="Sửa hoạt động">✎</button>
                  <button type="button" class="btn btn-ghost btn-sm" data-action="delete-sv5t" data-id="${escapeHtml(a.id)}" title="Xóa hoạt động">✕</button>
                </div>
              </div>
            `
                )
                .join("")
            : `<div class="empty-state" style="padding: 1rem 0.5rem;">Chưa có hoạt động nào cho tiêu chí này.</div>`;

        return `
          <article class="surface-card sv5t-pillar-card">
            <div class="drl-cat-head">
              <div>
                <h3 class="drl-cat-title">${pillar.icon} ${escapeHtml(pillar.title)}</h3>
                <span class="drl-cat-sub">${escapeHtml(st.subText)}</span>
              </div>
              <span class="pill ${st.done ? "pill-emerald" : pillar.pillCls} mono">${escapeHtml(st.badge)}</span>
            </div>

            <div class="progress-track">
              <div class="${st.done ? "progress-fill" : "progress-fill-blue"}" style="width: ${st.pct}%"></div>
            </div>

            <div class="sv5t-criteria-box">
              <div class="sv5t-criteria-target">🎯 Mục tiêu: ${escapeHtml(pillar.targetSummary)}</div>
              ${checksHtml ? `<div style="display:flex;flex-direction:column;gap:0.3rem;margin-top:0.4rem;">${checksHtml}</div>` : ""}
              <details class="sv5t-criteria-details">
                <summary>Xem chi tiết tiêu chí &amp; minh chứng chuẩn</summary>
                <ul class="sv5t-criteria-list">${detailsHtml}</ul>
              </details>
            </div>

            <div class="drl-activity-list">${actsHtml}</div>
          </article>
        `;
      })
      .join("");
  }

  /* Tab 9 logic moved to tab9-examprep.js */
  function loadExamPrepPrefs() { return MMJ.loadExamPrepPrefs && MMJ.loadExamPrepPrefs(); }
  function renderExamPrep() { return MMJ.renderExamPrep && MMJ.renderExamPrep(); }
  function pushEpToGist(s, sc) { return MMJ.pushEpToGist && MMJ.pushEpToGist(s, sc); }
  function pullEpFromGist(g, s) { return MMJ.pullEpFromGist && MMJ.pullEpFromGist(g, s); }
  const ExamPrepBank = {
    loadAll() { return MMJ.ExamPrepBank ? MMJ.ExamPrepBank.loadAll() : Promise.resolve(); },
    getSubjectData(id) { return MMJ.ExamPrepBank ? MMJ.ExamPrepBank.getSubjectData(id) : { subjectId: id, mcqs: [], cards: [], updatedAt: "" }; }
  };
  /* ==========================================================================
     Render All & Tab Switching
     ========================================================================== */

  let lastMainTab = "overview";
  const FOOTER_SUBPAGES = ["sub-devices", "sub-version", "sub-changelog", "sub-data"];

  const CHANGE_TYPE_META = {
    new: { label: "Mới", icon: "★", cls: "cl-tag-new" },
    improve: { label: "Cải thiện", icon: "↗", cls: "cl-tag-improve" },
    fix: { label: "Sửa lỗi", icon: "✓", cls: "cl-tag-fix" },
  };
  let changelogRendered = false;

  function renderChangelogPage() {
    if (changelogRendered) return;
    const root = document.getElementById("changelog-releases");
    if (!root) return;
    const latest = VERSION_HISTORY[0];
    const count = (t) => latest.items.filter((i) => i.type === t).length;

    const titleEl = document.getElementById("changelog-title");
    if (titleEl) titleEl.textContent = `Phiên bản ${latest.version}`;
    const subEl = document.getElementById("changelog-subtitle");
    if (subEl) subEl.textContent = `Cập nhật ngày ${latest.date}. Bấm vào từng dòng để xem chi tiết.`;
    const setNum = (id, n) => {
      const el = document.getElementById(id);
      if (el) el.textContent = String(n);
    };
    setNum("changelog-stat-new", count("new"));
    setNum("changelog-stat-improve", count("improve"));
    setNum("changelog-stat-fix", count("fix"));

    root.innerHTML = VERSION_HISTORY.map((rel, idx) => {
      const rows = rel.items
        .map((it) => {
          const m = CHANGE_TYPE_META[it.type] || CHANGE_TYPE_META.new;
          return `<details class="cl-row">
            <summary><span class="cl-tag ${m.cls}">${m.icon} ${m.label}</span><span class="cl-row-title">${escapeHtml(it.title)}</span><span class="cl-chevron" aria-hidden="true"></span></summary>
            <p class="cl-row-detail">${escapeHtml(it.detail)}</p>
          </details>`;
        })
        .join("");
      return `<article class="cl-release${idx === 0 ? " is-latest" : ""}">
        <span class="cl-dot" aria-hidden="true"></span>
        <div class="cl-card">
          <div class="cl-card-head">
            <div class="cl-card-ver"><span class="mono">${escapeHtml(rel.version)}</span>${idx === 0 ? '<span class="cl-latest-badge">Mới nhất</span>' : ""}</div>
            <span class="cl-card-date">${escapeHtml(rel.date)}</span>
          </div>
          <h3 class="cl-card-title">${escapeHtml(rel.title)}</h3>
          <div class="cl-grid">${rows}</div>
        </div>
      </article>`;
    }).join("");
    changelogRendered = true;
  }

  function renderFooterSubpageMeta() {
    renderChangelogPage();
    const verEl = document.getElementById("subpage-version-badge");
    if (verEl) verEl.textContent = APP_VERSION;

    const verSyncEl = document.getElementById("subpage-version-sync");
    if (verSyncEl) {
      verSyncEl.textContent =
        syncCfg.token && syncCfg.gistId
          ? `Đã kết nối GitHub Gist (${syncCfg.lastSyncedAt ? `Đồng bộ lúc ${formatTimeShort(syncCfg.lastSyncedAt)}` : "Sẵn sàng"})`
          : "Lưu cục bộ (Chưa kết nối GitHub Gist)";
    }

    const verGcalEl = document.getElementById("subpage-version-gcal");
    if (verGcalEl) {
      verGcalEl.textContent = gcalCfg.url ? "Đã liên kết Google Calendar 2 chiều" : "Chưa liên kết Google Calendar";
    }

    const verOnlineEl = document.getElementById("subpage-version-network");
    if (verOnlineEl) {
      verOnlineEl.textContent = navigator.onLine ? "Trực tuyến (Online)" : "Ngoại tuyến (PWA Offline)";
    }

    const dataStatsEl = document.getElementById("subpage-data-stats");
    if (dataStatsEl) {
      const coursesCount = Array.isArray(state.courses) ? state.courses.length : 0;
      const todosCount = Array.isArray(state.todos) ? state.todos.length : 0;
      const eventsCount = Array.isArray(state.events) ? state.events.length : 0;
      const drlCount = Array.isArray(state.drlActivities) ? state.drlActivities.length : 0;
      const sv5tCount = Array.isArray(state.sv5tActivities) ? state.sv5tActivities.length : 0;
      const bsntStudiedCount =
        state.bsntProgress && typeof state.bsntProgress === "object"
          ? Object.values(state.bsntProgress).filter((p) => p && (Number(p.reviews) > 0 || p.done)).length
          : 0;

      const items = [
        { label: "Học phần chương trình", val: `${coursesCount} môn` },
        { label: "Đầu việc Todolist", val: `${todosCount} việc` },
        { label: "Lịch học · Thi · Event", val: `${eventsCount} mốc` },
        { label: "Hoạt động ĐRL & SV5T", val: `${drlCount + sv5tCount} mục` },
        { label: "Bài BSNT đã ôn", val: `${bsntStudiedCount} bài` },
        { label: "Bộ câu hỏi & đề (Tab 9)", val: "0 câu · 0 đề" }
      ];

      dataStatsEl.innerHTML = items
        .map(
          (it) => `
          <div class="subpage-stat-box">
            <div class="subpage-stat-label">${escapeHtml(it.label)}</div>
            <div class="subpage-stat-val mono">${escapeHtml(it.val)}</div>
          </div>
        `
        )
        .join("");
    }
  }

  let isRenderingAll = false;

  function renderAll() {
    isRenderingAll = true;
    try {
      const metrics = computeMetrics();
      renderOverview(metrics);
      renderHk2(metrics);
      renderHk1(metrics);
      renderTasks();
      renderSchedule();
      renderDrl();
      renderCurriculum();
      renderBsnt();
      renderExamPrep();
      renderFooterSubpageMeta();
    } finally {
      isRenderingAll = false;
    }
  }

  const REDUCED_MOTION_MQ = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  function prefersReducedMotion() {
    return Boolean(REDUCED_MOTION_MQ && REDUCED_MOTION_MQ.matches);
  }

  const LiquidTabGroup = {
    rects: new Map(),
    sync(container, itemSel, activeSel, key, immediate) {
      if (!container) return;
      let ind = container.querySelector(":scope > .liquid-tab-indicator");
      if (!ind) {
        ind = document.createElement("span");
        ind.className = "liquid-tab-indicator";
        ind.setAttribute("aria-hidden", "true");
        container.insertBefore(ind, container.firstChild);
      }
      container.classList.add("has-liquid-indicator");
      const active = container.querySelector(activeSel);
      if (!active) {
        ind.style.opacity = "0";
        return;
      }
      const x = active.offsetLeft;
      const w = active.offsetWidth;
      if (!w) return;
      const prev = this.rects.get(key);
      const targetTransform = `translate3d(${x}px, 0, 0) scaleX(${w / 100})`;
      if (immediate || !prev || prefersReducedMotion() || typeof ind.animate !== "function" || (prev.x === x && prev.w === w)) {
        ind.getAnimations().forEach((a) => a.cancel());
        ind.style.opacity = "1";
        ind.style.transform = targetTransform;
      } else {
        const dist = Math.abs(x - prev.x);
        const stretch = Math.min(1.1, 1 + dist / 900);
        const midX = (prev.x + x) / 2;
        const midScale = (((prev.w + w) / 2) / 100) * stretch;
        ind.getAnimations().forEach((a) => a.cancel());
        const anim = ind.animate(
          [
            { transform: `translate3d(${prev.x}px, 0, 0) scaleX(${prev.w / 100})`, opacity: 1 },
            { transform: `translate3d(${midX}px, 0, 0) scaleX(${midScale})`, opacity: 1, offset: 0.45 },
            { transform: targetTransform, opacity: 1 }
          ],
          { duration: 320, easing: "cubic-bezier(0.22, 1.15, 0.36, 1)", fill: "forwards" }
        );
        anim.onfinish = () => {
          ind.style.opacity = "1";
          ind.style.transform = targetTransform;
          anim.cancel();
        };
      }
      this.rects.set(key, { x, w });
    },
    syncAll(immediate) {
      this.sync(document.querySelector(".tab-nav"), ".tab-btn", ".tab-btn.active", "main-nav", immediate);
      this.sync(document.querySelector(".exam-prep-year-bar"), ".exam-prep-year-pill", ".exam-prep-year-pill.active", "ep-year", immediate);
      this.sync(document.querySelector(".ep-mode-bar"), ".ep-mode-tab", ".ep-mode-tab.active", "ep-mode", immediate);
      this.sync(document.querySelector(".ep-stats-subnav"), ".ep-stats-subtab", ".ep-stats-subtab.active", "ep-stats-sub", immediate);
      this.sync(document.querySelector(".atm-mode-bar"), ".atm-mode-tab", ".atm-mode-tab.active", "atm-mode", immediate);
      document.querySelectorAll(".ep-filter-pills").forEach((bar, i) => {
        this.sync(bar, ".ep-filter-pill", ".ep-filter-pill.active", `ep-filter-${i}`, immediate);
      });
      document.querySelectorAll(".filter-pills").forEach((bar, i) => {
        this.sync(bar, ".filter-pill", ".filter-pill.active", `filter-${i}`, immediate);
      });
      document.querySelectorAll(".subpage-nav-pills").forEach((bar, i) => {
        this.sync(bar, ".subpage-nav-pill", ".subpage-nav-pill.active", `subpage-${i}`, immediate);
      });
    }
  };

  const DepthTabPanel = {
    reveal(el, dir) {
      if (!el || typeof el.animate !== "function") return;
      el.getAnimations().forEach((a) => a.cancel());
      if (prefersReducedMotion()) {
        el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120, easing: "ease-out" });
        return;
      }
      const dx = typeof dir === "number" && dir !== 0 ? dir * 6 : 0;
      el.style.willChange = "transform, opacity";
      const anim = el.animate(
        [
          { opacity: 0, transform: `scale(0.99) translate3d(${dx}px, 6px, 0)` },
          { opacity: 1, transform: "scale(1) translate3d(0, 0, 0)" }
        ],
        { duration: 220, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
      );
      const cleanup = () => {
        el.style.willChange = "auto";
      };
      anim.onfinish = cleanup;
      anim.oncancel = cleanup;
    }
  };

  const CardPageMorph = {
    open(c, s, cb) { return MMJ.CardPageMorph ? MMJ.CardPageMorph.open(c, s, cb) : cb(); },
    close(id, cb) { return MMJ.CardPageMorph ? MMJ.CardPageMorph.close(id, cb) : cb(); }
  };
  function syncMainTabIndicator(immediate) {
    LiquidTabGroup.sync(document.querySelector(".tab-nav"), ".tab-btn", ".tab-btn.active", "main-nav", immediate);
  }

  function syncModeBarIndicator() {
    LiquidTabGroup.syncAll(false);
  }

  function syncStatsSubIndicator() {
    LiquidTabGroup.sync(document.querySelector(".ep-stats-subnav"), ".ep-stats-subtab", ".ep-stats-subtab.active", "ep-stats-sub", false);
  }

  function initMorphingIndicators() {
    LiquidTabGroup.syncAll(true);
    const nav = document.querySelector(".tab-nav");
    if (nav && typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(() => {
        LiquidTabGroup.syncAll(true);
      });
      ro.observe(nav);
    } else {
      window.addEventListener("resize", () => {
        LiquidTabGroup.syncAll(true);
      });
    }
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        LiquidTabGroup.syncAll(true);
      });
    }
    // Keyboard ArrowLeft/ArrowRight navigation for all LiquidTabGroup bars
    document.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      const bar = e.target && e.target.closest ? e.target.closest(".has-liquid-indicator") : null;
      if (!bar) return;
      const items = Array.from(bar.querySelectorAll(":scope > button"));
      const idx = items.indexOf(e.target);
      if (idx === -1 || items.length < 2) return;
      e.preventDefault();
      const nextIdx = e.key === "ArrowRight" ? (idx + 1) % items.length : (idx - 1 + items.length) % items.length;
      items[nextIdx].focus();
      items[nextIdx].click();
    });
    // Sync filter-pill liquid indicators whenever any filter pill is clicked
    document.addEventListener("click", (e) => {
      if (e.target && e.target.closest && e.target.closest(".filter-pill, .subpage-nav-pill")) {
        requestAnimationFrame(() => LiquidTabGroup.syncAll(false));
      }
    });
  }

  function initGlassSpotlight() {
    if (prefersReducedMotion()) return;
    let rafPending = false;
    let lastTarget = null;
    let lastX = 0;
    let lastY = 0;

    document.addEventListener(
      "pointermove",
      (e) => {
        const card = e.target && e.target.closest
          ? e.target.closest(".surface-card, .ep-ws-card, .exam-prep-shell, .cl-card, .ep-sr-hero, .ep-stats-card")
          : null;
        if (!card) return;
        lastTarget = card;
        lastX = e.clientX;
        lastY = e.clientY;
        if (rafPending) return;
        rafPending = true;
        requestAnimationFrame(() => {
          rafPending = false;
          if (!lastTarget) return;
          const rect = lastTarget.getBoundingClientRect();
          lastTarget.style.setProperty("--mouse-x", `${(lastX - rect.left).toFixed(1)}px`);
          lastTarget.style.setProperty("--mouse-y", `${(lastY - rect.top).toFixed(1)}px`);
        });
      },
      { passive: true }
    );
  }

  function activateTabPanel(targetPanelId, dir) {
    document.querySelectorAll(".tab-panel").forEach((panel) => {
      const isTarget = panel.id === targetPanelId;
      if (isTarget && typeof dir === "number") {
        panel.style.setProperty("--tab-dir", String(dir));
      }
      panel.classList.toggle("active", isTarget);
      if (isTarget) {
        DepthTabPanel.reveal(panel, dir);
      } else if (panel.style.willChange) {
        panel.style.willChange = "";
      }
    });
  }

  function switchTab(tabId, opts) {
    const options = opts || {};
    if (FOOTER_SUBPAGES.includes(tabId)) {
      openFooterPage(tabId, options);
      return;
    }
    const tabBtns = Array.from(document.querySelectorAll(".tab-btn"));
    const prevIdx = tabBtns.findIndex((b) => b.classList.contains("active"));
    const nextIdx = tabBtns.findIndex((b) => b.getAttribute("data-tab") === tabId);
    const dir = prevIdx !== -1 && nextIdx !== -1 && prevIdx !== nextIdx ? (nextIdx > prevIdx ? 1 : -1) : 0;

    if (tabId === "bsnt" && state.activeTab === "bsnt" && state.bsntActiveTopicId) {
      state.bsntActiveTopicId = null;
      renderBsnt();
    }
    state.activeTab = tabId;
    lastMainTab = tabId;
    tabBtns.forEach((btn) => {
      const isMatch = btn.getAttribute("data-tab") === tabId;
      btn.classList.toggle("active", isMatch);
      btn.setAttribute("aria-selected", isMatch ? "true" : "false");
    });
    syncMainTabIndicator(false);
    activateTabPanel(`panel-${tabId}`, dir);
    if (tabId === "exam-prep") {
      renderExamPrep();
    }
    if (options.scrollTop) {
      window.scrollTo(0, 0);
    }
    if (options.pushHistory !== false && location.hash && location.hash.startsWith("#page/")) {
      try {
        history.pushState({ tab: tabId }, "", location.pathname + location.search);
      } catch (_e) {}
    }
  }

  function openFooterPage(subId, opts) {
    const options = opts || {};
    if (!FOOTER_SUBPAGES.includes(subId)) return;
    if (!FOOTER_SUBPAGES.includes(state.activeTab)) {
      lastMainTab = state.activeTab || "overview";
    }
    state.activeTab = subId;

    // Deselect main top tabs so user clearly sees they are on a separate page
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.classList.remove("active");
      btn.setAttribute("aria-selected", "false");
    });
    syncMainTabIndicator(true);

    // Activate matching subpage panel and highlight sibling nav pills
    activateTabPanel(`panel-${subId}`);
    document.querySelectorAll(".subpage-nav-pill").forEach((pill) => {
      pill.classList.toggle("active", pill.getAttribute("data-footer-page") === subId);
    });

    if (subId === "sub-devices") {
      renderDevices();
    } else {
      renderFooterSubpageMeta();
    }

    // Instant 0ms scroll to top so new page displays immediately with no scroll lag
    window.scrollTo(0, 0);

    const slug = subId.replace(/^sub-/, "");
    const targetHash = `#page/${slug}`;
    if (options.pushHistory !== false && location.hash !== targetHash) {
      try {
        history.pushState({ subId, fromTab: lastMainTab }, "", targetHash);
      } catch (_e) {}
    }
  }

  // Backup Export & Import JSON (inside Sync modal)
  function exportJson() {
    const payload = buildPersistPayload();
    const jsonStr = JSON.stringify(payload, null, 2);
    const blob = new Blob([jsonStr], { type: "application/json" });
    const filename = `MyMedJourn_${getTodayISO()}.json`;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    showToast(`Đã xuất file sao lưu ${filename}`);
  }

  function importJsonFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function (e) {
      try {
        const parsed = JSON.parse(e.target.result);
        const rawCourses = Array.isArray(parsed) ? parsed : parsed.courses;
        if (!Array.isArray(rawCourses)) {
          showToast("File JSON không đúng định dạng MyMedJourn.");
          return;
        }
        state.courses = normalizeCourses(rawCourses);
        if (Array.isArray(parsed.events)) {
          state.events = normalizeEvents(parsed.events);
        }
        if (Array.isArray(parsed.todos)) {
          state.todos = normalizeTodos(parsed.todos);
        }
        if (Array.isArray(parsed.drlActivities)) {
          state.drlActivities = normalizeDrl(parsed.drlActivities);
        }
        if (typeof parsed.hideMorningClinical === "boolean") {
          state.hideMorningClinical = parsed.hideMorningClinical;
        }
        saveState();
        renderAll();
        showToast("Đã nhập dữ liệu JSON thành công!");
      } catch (err) {
        showToast("Không thể đọc file JSON. Vui lòng kiểm tra lại.");
      }
    };
    reader.readAsText(file);
  }

  /* ==========================================================================
     Wire Up DOM Events
     ========================================================================== */

  function openAddEventModal(prefillDate) {
    const eventModal = document.getElementById("modal-add-event");
    const editIdEl = document.getElementById("ev-edit-id");
    editIdEl.value = "";
    delete editIdEl.dataset.origTitle;
    delete editIdEl.dataset.origDate;
    document.getElementById("modal-add-event-title").textContent = "Thêm Lịch học / Lịch thi mới";
    document.getElementById("btn-save-event").textContent = "Lưu sự kiện";
    document.getElementById("ev-batch-apply-row").style.display = "none";
    document.getElementById("ev-batch-apply").checked = false;
    document.getElementById("form-add-event").reset();
    document.getElementById("ev-date").value = prefillDate || getTodayISO();
    document.getElementById("ev-start").value = "07:00";
    document.getElementById("ev-end").value = "08:40";
    document.getElementById("ev-type").value = "exam";
    eventModal.classList.add("open");
  }

  function openEditEventModal(eventId) {
    const ev = state.events.find((item) => item.id === eventId);
    if (!ev) return;
    const eventModal = document.getElementById("modal-add-event");
    const editIdEl = document.getElementById("ev-edit-id");
    editIdEl.value = ev.id;
    editIdEl.dataset.origTitle = ev.title || "";
    editIdEl.dataset.origDate = ev.date || "";
    editIdEl.dataset.origType = ev.type || "class";
    document.getElementById("modal-add-event-title").textContent = "Chỉnh sửa Lịch học / Lịch thi";
    document.getElementById("btn-save-event").textContent = "Lưu thay đổi";
    document.getElementById("ev-title").value = ev.title || "";
    document.getElementById("ev-date").value = ev.date || getTodayISO();
    document.getElementById("ev-type").value = ev.type || "class";
    document.getElementById("ev-start").value = ev.start || "07:00";
    document.getElementById("ev-end").value = ev.end || "08:40";
    document.getElementById("ev-location").value = ev.location || "";
    document.getElementById("ev-batch-apply").checked = false;
    document.getElementById("ev-batch-apply-row").style.display = "block";
    eventModal.classList.add("open");
  }

  function openEditTaskModal(taskId) {
    const todo = state.todos.find((t) => t.id === taskId);
    if (!todo) return;
    const modal = document.getElementById("modal-edit-task");
    document.getElementById("edit-task-id").value = todo.id;
    document.getElementById("edit-task-title").value = todo.title || "";
    document.getElementById("edit-task-tag").value = todo.tag || "theory";
    document.getElementById("edit-task-priority").value = todo.priority || "medium";
    document.getElementById("edit-task-due").value = todo.dueDate || "";
    modal.classList.add("open");
  }

  function bindEvents() {
    // Tab navigation
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        switchTab(btn.getAttribute("data-tab"));
      });
    });

    const jumpSchedBtn = document.getElementById("btn-jump-schedule");
    if (jumpSchedBtn) {
      jumpSchedBtn.addEventListener("click", () => switchTab("schedule"));
    }

    const todayJumpSched = document.getElementById("btn-today-jump-sched");
    if (todayJumpSched) {
      todayJumpSched.addEventListener("click", () => switchTab("schedule"));
    }

    const todayJumpTasks = document.getElementById("btn-today-jump-tasks");
    if (todayJumpTasks) {
      todayJumpTasks.addEventListener("click", () => switchTab("tasks"));
    }

    const todayQuickAddTask = document.getElementById("btn-today-quick-add-task");
    if (todayQuickAddTask) {
      todayQuickAddTask.addEventListener("click", () => {
        switchTab("tasks", { scrollTop: true });
        setTimeout(() => document.getElementById("task-title-input")?.focus(), 140);
      });
    }

    const ovBlocksEl = document.getElementById("overview-blocks");
    if (ovBlocksEl) {
      ovBlocksEl.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-ov-jump-block]");
        if (!btn) return;
        const blockKey = btn.getAttribute("data-ov-jump-block");
        if (!blockKey) return;
        curriculumOpenBlocks = new Set([blockKey]);
        state.curriculumFilter = "all";
        state.curriculumSearch = "";
        const searchInp = document.getElementById("input-curr-search");
        if (searchInp) searchInp.value = "";
        renderCurriculum();
        switchTab("curriculum", { scrollTop: true });
      });
    }

    const hk1PickBtn = document.getElementById("btn-hk1-pick-courses");
    if (hk1PickBtn) {
      hk1PickBtn.addEventListener("click", () => {
        state.curriculumFilter = "remaining";
        renderCurriculum();
        switchTab("curriculum");
        showToast('Đổi cột Trạng thái sang "Đang học HK1" để thêm môn vào HK1');
      });
    }

    // Theme toggle
    document.getElementById("btn-theme-toggle").addEventListener("click", () => {
      state.theme = state.theme === "dark" ? "light" : "dark";
      applyTheme();
    });

    // Export / Import JSON (fallback inside Sync modal)
    document.getElementById("btn-export-json").addEventListener("click", exportJson);

    const fileInput = document.getElementById("input-import-json");
    document.getElementById("btn-import-json").addEventListener("click", () => {
      fileInput.value = "";
      fileInput.click();
    });
    fileInput.addEventListener("change", (e) => {
      if (e.target.files && e.target.files[0]) {
        importJsonFile(e.target.files[0]);
      }
    });

    const syncDevBtn = document.getElementById("btn-sync-device-now");
    if (syncDevBtn) {
      syncDevBtn.addEventListener("click", async () => {
        touchCurrentDevice(false);
        renderDevices();
        if (syncCfg.token && syncCfg.gistId) {
          await pullFromGist({ force: false, silent: false });
        } else {
          showToast("Đã cập nhật trạng thái thiết bị (chưa kết nối GitHub Gist).");
        }
        if (gcalCfg.url && navigator.onLine) {
          await syncFromGoogleCalendar(true);
        }
      });
    }

    // Sync Modal
    const syncModal = document.getElementById("modal-sync");
    document.getElementById("btn-open-sync").addEventListener("click", () => {
      document.getElementById("sync-token-input").value = syncCfg.token;
      document.getElementById("sync-gist-id-input").value = syncCfg.gistId;
      document.getElementById("sync-auto-toggle").checked = syncCfg.autoSync;
      updateSyncUI();
      syncModal.classList.add("open");
    });
    document.getElementById("btn-close-sync").addEventListener("click", () => {
      syncModal.classList.remove("open");
    });

    document.getElementById("btn-copy-gist-id").addEventListener("click", () => {
      const val = document.getElementById("sync-gist-id-input").value.trim();
      if (!val) {
        showToast("Chưa có Gist ID để sao chép.");
        return;
      }
      navigator.clipboard?.writeText(val).then(
        () => showToast("Đã sao chép Gist ID!"),
        () => showToast(`Gist ID: ${val}`)
      );
    });

    document.getElementById("form-sync-config").addEventListener("submit", async (e) => {
      e.preventDefault();
      const token = document.getElementById("sync-token-input").value.trim();
      const gistId = document.getElementById("sync-gist-id-input").value.trim();
      const autoSync = document.getElementById("sync-auto-toggle").checked;
      if (!token) {
        showToast("Vui lòng nhập GitHub Personal Access Token.");
        return;
      }
      syncCfg.token = token;
      syncCfg.gistId = gistId;
      syncCfg.autoSync = autoSync;
      saveSyncConfig();

      if (!gistId) {
        await pushToGist(false);
      } else {
        await pullFromGist({ force: false, silent: false });
      }
    });

    document.getElementById("btn-sync-now").addEventListener("click", () => {
      if (!syncCfg.token || !syncCfg.gistId) {
        showToast("Hãy nhập Token và bấm Lưu & Kết nối trước.");
        return;
      }
      pullFromGist({ force: false, silent: false });
    });

    document.getElementById("btn-sync-push").addEventListener("click", () => {
      if (!syncCfg.token) {
        showToast("Hãy nhập Token và bấm Lưu & Kết nối trước.");
        return;
      }
      pushToGist(false);
    });

    document.getElementById("btn-sync-pull").addEventListener("click", () => {
      if (!syncCfg.token || !syncCfg.gistId) {
        showToast("Cần có cả Token và Gist ID để tải từ Cloud.");
        return;
      }
      pullFromGist({ force: true, silent: false });
    });

    document.getElementById("btn-sync-disconnect").addEventListener("click", () => {
      syncCfg.token = "";
      syncCfg.gistId = "";
      syncCfg.lastSyncedAt = "";
      syncCfg.pendingPush = false;
      saveSyncConfig();
      document.getElementById("sync-token-input").value = "";
      document.getElementById("sync-gist-id-input").value = "";
      setSyncState("idle", "Đã ngắt kết nối đồng bộ đám mây");
      showToast("Đã ngắt kết nối GitHub Gist. Dữ liệu cục bộ vẫn được giữ nguyên.");
    });

    // Delegated instant navigation for footer separate pages & back buttons
    document.addEventListener("click", (e) => {
      const pageBtn = e.target.closest("[data-footer-page]");
      if (pageBtn) {
        e.preventDefault();
        openFooterPage(pageBtn.getAttribute("data-footer-page"));
        return;
      }
      const backBtn = e.target.closest("[data-subpage-back]");
      if (backBtn) {
        e.preventDefault();
        switchTab(lastMainTab || "overview", { scrollTop: true });
        return;
      }
      const brandLink = e.target.closest("#brand-home-link, #footer-brand-home");
      if (brandLink) {
        e.preventDefault();
        if (FOOTER_SUBPAGES.includes(state.activeTab)) {
          switchTab("overview", { scrollTop: true });
        } else {
          window.scrollTo(0, 0);
        }
      }
    });

    window.addEventListener("popstate", () => {
      const hash = location.hash || "";
      if (hash.startsWith("#page/")) {
        const slug = hash.slice(6);
        const target = `sub-${slug}`;
        if (FOOTER_SUBPAGES.includes(target)) {
          openFooterPage(target, { pushHistory: false });
          return;
        }
      }
      if (FOOTER_SUBPAGES.includes(state.activeTab)) {
        switchTab(lastMainTab || "overview", { pushHistory: false, scrollTop: true });
      }
    });

    // HK2 Preset buttons
    document.getElementById("btn-hk2-preset-floor").addEventListener("click", () => {
      state.courses.forEach((c) => {
        if (c.status === "hk2" && HK2_PRESET_FLOOR[c.code]) {
          c.simGrade = HK2_PRESET_FLOOR[c.code];
        }
      });
      saveState();
      renderAll();
      showToast("Đã áp dụng kịch bản Mức sàn tiến độ (GPA HK2 3.36)");
    });

    document.getElementById("btn-hk2-preset-boost").addEventListener("click", () => {
      state.courses.forEach((c) => {
        if (c.status === "hk2" && HK2_PRESET_BOOST[c.code]) {
          c.simGrade = HK2_PRESET_BOOST[c.code];
        }
      });
      saveState();
      renderAll();
      showToast("Đã áp dụng kịch bản Bứt phá an toàn (GPA HK2 3.50)");
    });

    // Tab 4: Add Task Form & Filters
    document.getElementById("form-add-task").addEventListener("submit", (e) => {
      e.preventDefault();
      const courseId = document.getElementById("task-course-select").value;
      const title = document.getElementById("task-title-input").value.trim();
      const tag = document.getElementById("task-tag-select").value;
      const priority = document.getElementById("task-priority-select").value;
      const dueDate = document.getElementById("task-due-input").value;

      if (!courseId || !title) return;

      state.todos.push({
        id: `todo_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        courseId,
        title,
        tag,
        priority,
        dueDate,
        done: false,
        createdAt: new Date().toISOString()
      });
      saveState();
      document.getElementById("task-title-input").value = "";
      renderTasks();
      renderOverview(computeMetrics());
      const subj = getSubjectInfo(courseId);
      showToast(`Đã thêm đầu việc vào môn ${subj.name}`);
    });

    document.querySelectorAll("[data-task-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.taskFilter = btn.getAttribute("data-task-filter");
        renderTasks();
      });
    });

    document.getElementById("select-task-course-filter").addEventListener("change", (e) => {
      state.taskCourseFilter = e.target.value;
      renderTasks();
    });

    document.getElementById("input-task-search").addEventListener("input", (e) => {
      state.taskSearch = e.target.value;
      renderTasks();
    });

    document.getElementById("btn-task-options-toggle")?.addEventListener("click", (e) => {
      const btn = e.currentTarget;
      const extra = document.getElementById("task-composer-extra");
      if (!extra) return;
      const willShow = extra.hidden;
      extra.hidden = !willShow;
      btn.setAttribute("aria-expanded", willShow ? "true" : "false");
      btn.classList.toggle("active", willShow);
    });

    document.querySelectorAll("[data-task-view]").forEach((btn) => {
      btn.addEventListener("click", () => {
        taskViewMode = btn.getAttribute("data-task-view") || "by_subject";
        renderTasks();
        const container = document.getElementById("tasks-groups-container");
        if (container) DepthTabPanel.reveal(container);
      });
    });

    document.querySelectorAll("[data-task-kpi]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.taskFilter = btn.getAttribute("data-task-kpi") || "all";
        renderTasks();
        LiquidTabGroup.syncAll(false);
      });
    });

    // Delegated changes & clicks in main area
    const mainEl = document.querySelector(".app-main");

    mainEl.addEventListener("change", (e) => {
      const target = e.target;
      const action = target.getAttribute("data-action");
      const id = target.getAttribute("data-id");

      if (action === "toggle-task" && id) {
        const todo = state.todos.find((t) => t.id === id);
        if (todo) {
          todo.done = target.checked;
          saveState();
          renderAll();
        }
        return;
      }

      if (!action || !id) return;
      const course = state.courses.find((c) => c.id === id);
      if (!course) return;

      if (action === "hk2-sim-grade" || action === "hk1-sim-grade") {
        course.simGrade = target.value;
        saveState();
        renderAll();
      } else if (action === "change-status") {
        course.status = target.value;
        let removedCount = 0;
        if (course.status === "completed") {
          if (!course.grade) {
            course.grade = course.simGrade || course.hk2Target || "B";
          }
          removedCount = removeTodosForCourse(course.id);
        } else if ((course.status === "hk2" || course.status === "hk1") && !course.simGrade) {
          course.simGrade = course.grade || course.hk2Target || "B+";
        }
        saveState();
        renderAll();
        showToast(
          removedCount > 0
            ? `Đã hoàn thành ${course.name} & tự dọn ${removedCount} việc trong Todolist`
            : `Đã cập nhật trạng thái: ${course.name}`
        );
      } else if (action === "change-grade") {
        const val = target.value;
        let removedCount = 0;
        if (course.status === "hk2" || course.status === "hk1") {
          course.simGrade = val;
        } else {
          course.grade = val;
          if (val && course.status === "remaining") {
            course.status = "completed";
            removedCount = removeTodosForCourse(course.id);
          } else if (!val && course.status === "completed") {
            course.status = "remaining";
          }
        }
        saveState();
        renderAll();
        showToast(
          removedCount > 0
            ? `Đã chốt điểm ${course.name} & tự dọn ${removedCount} việc trong Todolist`
            : `Đã cập nhật điểm môn: ${course.name}`
        );
      } else if (action === "change-elective") {
        const chosenCode = target.value;
        const opt = window.ELECTIVE_OPTIONS.find((o) => o.code === chosenCode);
        if (opt) {
          course.code = opt.code;
          course.name = opt.name;
          saveState();
          renderAll();
          showToast(opt.code ? `Đã chọn môn tự chọn: ${opt.name}` : "Đã để mở slot tự chọn");
        }
      }
    });

    mainEl.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-action]");
      if (!btn) return;
      const action = btn.getAttribute("data-action");
      const id = btn.getAttribute("data-id");

      if (action === "hk2-commit" || action === "hk1-commit") {
        const course = state.courses.find((c) => c.id === id);
        if (course) {
          course.grade = course.simGrade || course.hk2Target || "B+";
          course.status = "completed";
          const removedCount = removeTodosForCourse(course.id);
          saveState();
          renderAll();
          showToast(
            removedCount > 0
              ? `Đã chốt điểm ${course.grade} cho ${course.name} & tự xóa khỏi Todolist`
              : `Đã chốt điểm ${course.grade} cho môn ${course.name}`
          );
        }
      } else if (action === "hk1-remove") {
        const course = state.courses.find((c) => c.id === id);
        if (course) {
          course.status = "remaining";
          saveState();
          renderAll();
          showToast(`Đã chuyển ${course.name} về Chưa học`);
        }
      } else if (action === "edit-event") {
        openEditEventModal(id);
      } else if (action === "delete-event") {
        const idx = state.events.findIndex((ev) => ev.id === id);
        if (idx !== -1) {
          const removedEv = state.events[idx];
          state.events.splice(idx, 1);
          saveState();
          renderAll();
          showToast(`Đã xóa sự kiện: ${removedEv.title}`);
          deleteEventFromGcal(removedEv);
        }
      } else if (action === "toggle-today-sched") {
        state.todaySchedExpanded = !state.todaySchedExpanded;
        renderOverview(computeMetrics());
      } else if (action === "toggle-today-todos") {
        state.todayTodosExpanded = !state.todayTodosExpanded;
        renderOverview(computeMetrics());
      } else if (action === "edit-task") {
        openEditTaskModal(id);
      } else if (action === "delete-task") {
        const idx = state.todos.findIndex((t) => t.id === id);
        if (idx !== -1) {
          state.todos.splice(idx, 1);
          saveState();
          renderTasks();
          renderOverview(computeMetrics());
          showToast("Đã xóa đầu việc.");
        }
      } else if (action === "quick-add-for-course") {
        const sel = document.getElementById("task-course-select");
        const input = document.getElementById("task-title-input");
        if (sel) sel.value = id;
        if (input) {
          input.scrollIntoView({ behavior: "smooth", block: "center" });
          input.focus();
        }
      } else if (action === "clear-done-course") {
        state.todos = state.todos.filter((t) => !(t.courseId === id && t.done));
        saveState();
        renderTasks();
        renderOverview(computeMetrics());
        showToast("Đã dọn các đầu việc đã hoàn thành.");
      } else if (action === "select-cal-day") {
        const dateISO = btn.getAttribute("data-date");
        if (dateISO) {
          state.scheduleSelectedDate = dateISO;
          renderSchedule();
        }
      } else if (action === "add-event-on-date") {
        const dateISO = btn.getAttribute("data-date");
        openAddEventModal(dateISO);
      } else if (action === "edit-drl") {
        const item = state.drlActivities.find((d) => d.id === id);
        if (item) {
          document.getElementById("drl-edit-id").value = item.id;
          document.getElementById("drl-title-input").value = item.title;
          document.getElementById("drl-cat-select").value = item.category;
          document.getElementById("drl-points-input").value = Number(item.points) === 3 ? "3" : "2";
          document.getElementById("drl-semester-select").value = item.semester || getCurrentDrlSemester();
          document.getElementById("drl-date-input").value = item.date || "";
          document.getElementById("drl-note-input").value = item.note || "";
          document.getElementById("drl-form-title").textContent = "Chỉnh sửa hoạt động ĐRL";
          document.getElementById("btn-drl-submit").textContent = "Lưu thay đổi";
          document.getElementById("btn-drl-cancel-edit").style.display = "inline-flex";
          document.getElementById("drl-title-input").scrollIntoView({ behavior: "smooth", block: "center" });
          document.getElementById("drl-title-input").focus();
        }
      } else if (action === "delete-drl") {
        const idx = state.drlActivities.findIndex((d) => d.id === id);
        if (idx !== -1) {
          const title = state.drlActivities[idx].title;
          state.drlActivities.splice(idx, 1);
          saveState();
          renderDrl();
          showToast(`Đã xóa hoạt động ĐRL: ${title}`);
        }
      } else if (action === "toggle-sv5t-proof") {
        const item = (state.sv5tActivities || []).find((a) => a.id === id);
        if (item) {
          item.hasProof = !item.hasProof;
          saveState();
          renderSv5t();
        }
      } else if (action === "edit-sv5t") {
        const item = (state.sv5tActivities || []).find((a) => a.id === id);
        if (item) {
          document.getElementById("sv5t-edit-id").value = item.id;
          document.getElementById("sv5t-criterion-select").value = item.criterion || "hoctap_opt";
          document.getElementById("sv5t-title-input").value = item.title;
          document.getElementById("sv5t-points-input").value = String(item.points || 0);
          document.getElementById("sv5t-year-select").value = item.year || state.sv5tYear || getCurrentSv5tYear();
          document.getElementById("sv5t-date-input").value = item.date || "";
          document.getElementById("sv5t-note-input").value = item.note || "";
          document.getElementById("sv5t-proof-check").checked = Boolean(item.hasProof);
          document.getElementById("sv5t-form-title").textContent = "Chỉnh sửa hoạt động Sinh viên 5 Tốt";
          document.getElementById("btn-sv5t-submit").textContent = "Lưu thay đổi";
          document.getElementById("btn-sv5t-cancel-edit").style.display = "inline-flex";
          syncSv5tPointsVisibility();
          document.getElementById("sv5t-title-input").scrollIntoView({ behavior: "smooth", block: "center" });
          document.getElementById("sv5t-title-input").focus();
        }
      } else if (action === "delete-sv5t") {
        const idx = (state.sv5tActivities || []).findIndex((a) => a.id === id);
        if (idx !== -1) {
          const title = state.sv5tActivities[idx].title;
          state.sv5tActivities.splice(idx, 1);
          saveState();
          renderSv5t();
          showToast(`Đã xóa hoạt động SV5T: ${title}`);
        }
      } else if (action === "rename-device") {
        const dev = (state.devices || []).find((d) => d.id === id);
        if (dev) {
          const nextName = prompt("Đặt tên cho thiết bị này (VD: iPad lâm sàng, Laptop ở nhà):", dev.name || "");
          if (nextName && nextName.trim()) {
            dev.name = nextName.trim();
            dev.renamedAt = new Date().toISOString();
            saveState();
            renderDevices();
            showToast(`Đã đổi tên thiết bị: ${dev.name}`);
          }
        }
      } else if (action === "delete-device") {
        const idx = (state.devices || []).findIndex((d) => d.id === id);
        if (idx !== -1) {
          const name = state.devices[idx].name || "Thiết bị";
          state.devices.splice(idx, 1);
          saveState();
          renderDevices();
          showToast(`Đã xóa thiết bị: ${name}`);
        }
      }
    });

    // Tab 6: DRL Form & Filters
    function resetDrlForm() {
      document.getElementById("drl-edit-id").value = "";
      document.getElementById("form-add-drl").reset();
      document.getElementById("drl-points-input").value = "2";
      document.getElementById("drl-semester-select").value = getCurrentDrlSemester();
      document.getElementById("drl-form-title").textContent = "Thêm hoạt động cộng điểm rèn luyện";
      document.getElementById("btn-drl-submit").textContent = "+ Thêm hoạt động";
      document.getElementById("btn-drl-cancel-edit").style.display = "none";
    }

    document.getElementById("btn-drl-cancel-edit").addEventListener("click", resetDrlForm);

    document.getElementById("form-add-drl").addEventListener("submit", (e) => {
      e.preventDefault();
      const editId = document.getElementById("drl-edit-id").value.trim();
      const title = document.getElementById("drl-title-input").value.trim();
      const category = document.getElementById("drl-cat-select").value;
      const points = parseInt(document.getElementById("drl-points-input").value, 10) === 3 ? 3 : 2;
      const semester = document.getElementById("drl-semester-select").value;
      const date = document.getElementById("drl-date-input").value;
      const note = document.getElementById("drl-note-input").value.trim();

      if (!title) return;

      if (editId) {
        const existing = state.drlActivities.find((d) => d.id === editId);
        if (existing) {
          existing.title = title;
          existing.category = category;
          existing.points = points;
          existing.semester = semester;
          existing.date = date;
          existing.note = note;
        }
        saveState();
        resetDrlForm();
        renderDrl();
        showToast(`Đã cập nhật hoạt động ĐRL: ${title}`);
      } else {
        state.drlActivities.push({
          id: `drl_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          title,
          category,
          points,
          semester,
          date,
          note,
          createdAt: new Date().toISOString()
        });
        saveState();
        resetDrlForm();
        renderDrl();
        showToast(`Đã cộng +${formatDrlPts(points)}đ vào ${DRL_META[category].title}`);
      }
    });

    // Tab 6: SV5T Form, Checkboxes & Year Filter
    function syncSv5tPointsVisibility() {
      const crit = document.getElementById("sv5t-criterion-select").value;
      const wrap = document.getElementById("sv5t-points-wrap");
      const ptsEl = document.getElementById("sv5t-points-input");
      if (!wrap || !ptsEl) return;
      if (crit === "tinhnguyen") {
        wrap.style.display = "";
        if (ptsEl.value === "0") ptsEl.value = "1";
      } else {
        wrap.style.display = "none";
        ptsEl.value = "0";
      }
    }

    function resetSv5tForm() {
      document.getElementById("sv5t-edit-id").value = "";
      document.getElementById("form-add-sv5t").reset();
      document.getElementById("sv5t-criterion-select").value = "hoctap_opt";
      document.getElementById("sv5t-year-select").value = state.sv5tYear || getCurrentSv5tYear();
      document.getElementById("sv5t-form-title").textContent = "Thêm hoạt động / minh chứng Sinh viên 5 Tốt";
      document.getElementById("btn-sv5t-submit").textContent = "+ Thêm hoạt động SV5T";
      document.getElementById("btn-sv5t-cancel-edit").style.display = "none";
      syncSv5tPointsVisibility();
    }

    syncSv5tPointsVisibility();
    document.getElementById("sv5t-criterion-select").addEventListener("change", syncSv5tPointsVisibility);
    document.getElementById("btn-sv5t-cancel-edit").addEventListener("click", resetSv5tForm);

    document.getElementById("form-add-sv5t").addEventListener("submit", (e) => {
      e.preventDefault();
      const editId = document.getElementById("sv5t-edit-id").value.trim();
      const criterion = document.getElementById("sv5t-criterion-select").value;
      const title = document.getElementById("sv5t-title-input").value.trim();
      const points = criterion === "tinhnguyen" ? Math.max(0, parseFloat(document.getElementById("sv5t-points-input").value) || 0) : 0;
      const year = document.getElementById("sv5t-year-select").value || getCurrentSv5tYear();
      const date = document.getElementById("sv5t-date-input").value;
      const note = document.getElementById("sv5t-note-input").value.trim();
      const hasProof = document.getElementById("sv5t-proof-check").checked;

      if (!title) return;
      if (!Array.isArray(state.sv5tActivities)) state.sv5tActivities = [];

      if (editId) {
        const existing = state.sv5tActivities.find((a) => a.id === editId);
        if (existing) {
          existing.criterion = criterion;
          existing.title = title;
          existing.points = points;
          existing.year = year;
          existing.date = date;
          existing.note = note;
          existing.hasProof = hasProof;
        }
        saveState();
        resetSv5tForm();
        renderSv5t();
        showToast(`Đã cập nhật hoạt động SV5T: ${title}`);
      } else {
        state.sv5tActivities.push({
          id: `sv5t_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          criterion,
          title,
          points,
          year,
          date,
          note,
          hasProof,
          createdAt: new Date().toISOString()
        });
        state.sv5tYear = year;
        saveState();
        resetSv5tForm();
        renderSv5t();
        showToast(`Đã thêm vào Sinh viên 5 Tốt: ${title}`);
      }
    });

    document.getElementById("select-sv5t-year").addEventListener("change", (e) => {
      state.sv5tYear = e.target.value;
      renderSv5t();
    });

    document.getElementById("sv5t-pillars-container").addEventListener("change", (e) => {
      const cb = e.target.closest("input[data-sv5t-check]");
      if (!cb) return;
      const checkId = cb.getAttribute("data-sv5t-check");
      const year = state.sv5tYear || getCurrentSv5tYear();
      if (!state.sv5tChecks || typeof state.sv5tChecks !== "object") state.sv5tChecks = {};
      state.sv5tChecks[getSv5tCheckKey(year, checkId)] = cb.checked;
      saveState();
      renderSv5t();
    });

    document.querySelectorAll("[data-drl-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.drlFilter = btn.getAttribute("data-drl-filter");
        renderDrl();
      });
    });

    document.getElementById("select-drl-semester").addEventListener("change", (e) => {
      state.drlSemester = e.target.value;
      renderDrl();
    });

    document.getElementById("input-drl-search").addEventListener("input", (e) => {
      state.drlSearch = e.target.value;
      renderDrl();
    });

    // Curriculum filters & search
    document.querySelectorAll("[data-curr-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.curriculumFilter = btn.getAttribute("data-curr-filter");
        renderCurriculum();
      });
    });

    document.getElementById("input-curr-search").addEventListener("input", (e) => {
      state.curriculumSearch = e.target.value;
      renderCurriculum();
    });

    document.getElementById("btn-curr-toggle-all")?.addEventListener("click", () => {
      const blockKeys = Object.keys(window.BLOCK_META || {});
      if (!curriculumOpenBlocks) curriculumOpenBlocks = new Set();
      const allOpen = blockKeys.length > 0 && blockKeys.every((k) => curriculumOpenBlocks.has(k));
      if (allOpen) curriculumOpenBlocks.clear();
      else blockKeys.forEach((k) => curriculumOpenBlocks.add(k));
      renderCurriculum();
    });

    document.getElementById("curriculum-blocks-container")?.addEventListener("click", (e) => {
      const accBtn = e.target.closest("[data-curr-block]");
      if (!accBtn) return;
      const key = accBtn.getAttribute("data-curr-block");
      if (!key) return;
      if (!curriculumOpenBlocks) curriculumOpenBlocks = new Set();
      if (curriculumOpenBlocks.has(key)) curriculumOpenBlocks.delete(key);
      else curriculumOpenBlocks.add(key);
      renderCurriculum();
    });

    // Schedule View Switcher & Calendar Nav
    document.querySelectorAll("[data-sched-view]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.scheduleView = btn.getAttribute("data-sched-view");
        renderSchedule();
      });
    });

    document.getElementById("btn-cal-prev").addEventListener("click", () => {
      if (state.scheduleView === "week") {
        state.scheduleCursorDate = addDaysISO(state.scheduleCursorDate, -7);
      } else {
        const dt = parseISO(state.scheduleCursorDate);
        dt.setDate(1);
        dt.setMonth(dt.getMonth() - 1);
        state.scheduleCursorDate = toISO(dt);
      }
      renderSchedule();
    });

    document.getElementById("btn-cal-next").addEventListener("click", () => {
      if (state.scheduleView === "week") {
        state.scheduleCursorDate = addDaysISO(state.scheduleCursorDate, 7);
      } else {
        const dt = parseISO(state.scheduleCursorDate);
        dt.setDate(1);
        dt.setMonth(dt.getMonth() + 1);
        state.scheduleCursorDate = toISO(dt);
      }
      renderSchedule();
    });

    document.getElementById("btn-cal-today").addEventListener("click", () => {
      const today = getTodayISO();
      state.scheduleCursorDate = today;
      state.scheduleSelectedDate = today;
      renderSchedule();
    });

    // Schedule filters & search
    const upcomingToggleBtn = document.getElementById("sched-toggle-upcoming-btn");
    if (upcomingToggleBtn) {
      upcomingToggleBtn.addEventListener("click", () => {
        state.scheduleUpcomingOnly = !state.scheduleUpcomingOnly;
        renderSchedule();
      });
    }

    document.querySelectorAll("[data-sched-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.scheduleFilter = btn.getAttribute("data-sched-filter");
        renderSchedule();
      });
    });

    document.getElementById("select-sched-month").addEventListener("change", (e) => {
      state.scheduleMonth = e.target.value;
      if (e.target.value !== "all" && state.scheduleView !== "list") {
        state.scheduleCursorDate = `${e.target.value}-01`;
      }
      renderSchedule();
    });

    document.getElementById("input-sched-search").addEventListener("input", (e) => {
      state.scheduleSearch = e.target.value;
      renderSchedule();
    });

    function jumpToScheduleDate(dateISO) {
      if (!dateISO) return;
      state.scheduleSelectedDate = dateISO;
      state.scheduleCursorDate = dateISO;
      if (state.scheduleView === "list") {
        const today = getTodayISO();
        if (dateISO < today && state.scheduleUpcomingOnly) {
          state.scheduleUpcomingOnly = false;
        }
        renderSchedule();
        const target = document.querySelector(`#schedule-days-container .day-group[data-sched-date="${dateISO}"]`);
        if (target) {
          target.scrollIntoView({ behavior: "smooth", block: "center" });
          target.classList.add("is-flash");
          setTimeout(() => target.classList.remove("is-flash"), 1100);
        }
      } else {
        renderSchedule();
      }
    }

    document.getElementById("schedule-mini-cal")?.addEventListener("click", (e) => {
      const navBtn = e.target.closest("[data-mini-nav]");
      if (navBtn) {
        const step = Number(navBtn.getAttribute("data-mini-nav"));
        if (step === 0) {
          const today = getTodayISO();
          state.scheduleCursorDate = today;
          state.scheduleSelectedDate = today;
        } else {
          const dt = parseISO(state.scheduleCursorDate || getTodayISO());
          dt.setDate(1);
          dt.setMonth(dt.getMonth() + step);
          state.scheduleCursorDate = toISO(dt);
        }
        renderSchedule();
        return;
      }
      const dayBtn = e.target.closest("[data-mini-date]");
      if (dayBtn) {
        jumpToScheduleDate(dayBtn.getAttribute("data-mini-date"));
      }
    });

    document.getElementById("schedule-upcoming-exams")?.addEventListener("click", (e) => {
      const item = e.target.closest("[data-jump-date]");
      if (item) {
        jumpToScheduleDate(item.getAttribute("data-jump-date"));
      }
    });

    // Tab 8: BSNT school switcher, subject filter, search, unstudied toggle & topic checklist
    document.querySelectorAll("[data-bsnt-school]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.bsntSchool = btn.getAttribute("data-bsnt-school") || "hue";
        renderBsnt();
      });
    });

    document.querySelectorAll("[data-bsnt-subj]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.bsntSubjectFilter = btn.getAttribute("data-bsnt-subj") || "all";
        renderBsnt();
      });
    });

    document.getElementById("chk-bsnt-unstudied").addEventListener("change", (e) => {
      state.bsntUnstudiedOnly = e.target.checked;
      renderBsnt();
    });

    document.getElementById("input-bsnt-search").addEventListener("input", (e) => {
      state.bsntSearch = e.target.value;
      renderBsnt();
    });

    document.getElementById("bsnt-subjects-container").addEventListener("change", (e) => {
      const cb = e.target.closest("input[data-bsnt-topic]");
      if (!cb) return;
      const topicId = cb.getAttribute("data-bsnt-topic");
      setBsntTopicStage(topicId, cb.checked ? 3 : 0);
      saveState();
      renderBsnt();
    });

    document.getElementById("bsnt-subjects-container").addEventListener("click", (e) => {
      const toggleSubj = e.target.closest("[data-bsnt-toggle-subj]");
      if (toggleSubj) {
        const sid = toggleSubj.getAttribute("data-bsnt-toggle-subj");
        if (sid) {
          if (!bsntOpenSubjects) bsntOpenSubjects = new Set();
          if (bsntOpenSubjects.has(sid)) bsntOpenSubjects.delete(sid);
          else bsntOpenSubjects.add(sid);
          renderBsnt();
        }
        return;
      }
      const openBtn = e.target.closest("[data-open-bsnt-topic]");
      if (!openBtn) return;
      state.bsntActiveTopicId = openBtn.getAttribute("data-open-bsnt-topic");
      renderBsnt();
      document.getElementById("panel-bsnt")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    const bsntDetailEl = document.getElementById("bsnt-topic-detail-view");
    if (bsntDetailEl) {
      bsntDetailEl.addEventListener("click", (e) => {
        const topicId = state.bsntActiveTopicId;
        if (!topicId) return;

        if (e.target.closest("#btn-bsnt-back")) {
          state.bsntActiveTopicId = null;
          renderBsnt();
          return;
        }

        const navBtn = e.target.closest("[data-open-bsnt-topic]");
        if (navBtn && !navBtn.disabled) {
          state.bsntActiveTopicId = navBtn.getAttribute("data-open-bsnt-topic");
          renderBsnt();
          return;
        }

        const stageBtn = e.target.closest("[data-bsnt-stage]");
        if (stageBtn) {
          const val = parseInt(stageBtn.getAttribute("data-bsnt-stage"), 10) || 0;
          setBsntTopicStage(topicId, val);
          saveState();
          renderBsntTopicDetail(topicId);
          return;
        }

        if (e.target.closest("#btn-bsnt-bump-review")) {
          const td = ensureBsntTopicData(topicId);
          td.reviewCount = (td.reviewCount || 0) + 1;
          td.lastReviewedAt = getTodayISO();
          saveState();
          renderBsntTopicDetail(topicId);
          showToast("Đã ghi nhận +1 lượt ôn tập hôm nay.");
          return;
        }

        if (e.target.closest("#btn-bsnt-reset-review")) {
          const td = ensureBsntTopicData(topicId);
          td.reviewCount = 0;
          td.lastReviewedAt = "";
          saveState();
          renderBsntTopicDetail(topicId);
          showToast("Đã đặt lại số lượt ôn về 0.");
          return;
        }

        if (e.target.closest("#btn-bsnt-push-todo")) {
          const meta = findBsntTopicMeta(topicId);
          if (meta) {
            state.todos.push({
              id: `todo_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
              title: `[BSNT ${meta.subj.name}] ${meta.topic.title}`,
              courseId: "",
              category: "Lý thuyết",
              priority: "medium",
              dueDate: "",
              done: false,
              createdAt: new Date().toISOString()
            });
            saveState();
            renderTasks();
            renderOverview(computeMetrics());
            showToast(`Đã đẩy "${meta.topic.title}" sang Tab 4. Todolist`);
          }
          return;
        }

        const delTodoBtn = e.target.closest("[data-bsnt-todo-del]");
        if (delTodoBtn) {
          const todoId = delTodoBtn.getAttribute("data-bsnt-todo-del");
          const td = ensureBsntTopicData(topicId);
          td.todos = td.todos.filter((x) => x.id !== todoId);
          saveState();
          renderBsntTopicDetail(topicId);
          return;
        }

        const delLinkBtn = e.target.closest("[data-bsnt-link-del]");
        if (delLinkBtn) {
          const linkId = delLinkBtn.getAttribute("data-bsnt-link-del");
          const td = ensureBsntTopicData(topicId);
          td.links = td.links.filter((x) => x.id !== linkId);
          saveState();
          renderBsntTopicDetail(topicId);
          return;
        }

        const delNoteBtn = e.target.closest("[data-bsnt-note-del]");
        if (delNoteBtn) {
          const noteId = delNoteBtn.getAttribute("data-bsnt-note-del");
          const td = ensureBsntTopicData(topicId);
          td.noteItems = td.noteItems.filter((x) => x.id !== noteId);
          saveState();
          renderBsntTopicDetail(topicId);
        }
      });

      bsntDetailEl.addEventListener("change", (e) => {
        const topicId = state.bsntActiveTopicId;
        if (!topicId) return;
        const cb = e.target.closest("input[data-bsnt-todo-toggle]");
        if (cb) {
          const todoId = cb.getAttribute("data-bsnt-todo-toggle");
          const td = ensureBsntTopicData(topicId);
          const item = td.todos.find((x) => x.id === todoId);
          if (item) item.done = cb.checked;
          saveState();
          renderBsntTopicDetail(topicId);
        }
      });

      bsntDetailEl.addEventListener("submit", (e) => {
        const topicId = state.bsntActiveTopicId;
        if (!topicId) return;

        if (e.target.id === "form-bsnt-topic-todo") {
          e.preventDefault();
          const inp = document.getElementById("input-bsnt-topic-todo");
          const txt = inp ? inp.value.trim() : "";
          if (!txt) return;
          const td = ensureBsntTopicData(topicId);
          td.todos.push({
            id: `bt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            text: txt,
            done: false
          });
          saveState();
          renderBsntTopicDetail(topicId);
          return;
        }

        if (e.target.id === "form-bsnt-topic-link") {
          e.preventDefault();
          const titleInp = document.getElementById("input-bsnt-link-title");
          const urlInp = document.getElementById("input-bsnt-link-url");
          const url = urlInp ? urlInp.value.trim() : "";
          const title = titleInp ? titleInp.value.trim() : "";
          if (!url) return;
          const td = ensureBsntTopicData(topicId);
          td.links.push({
            id: `bl_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            title,
            url,
            createdAt: new Date().toISOString()
          });
          saveState();
          renderBsntTopicDetail(topicId);
          showToast("Đã thêm link tài liệu.");
          return;
        }

        if (e.target.id === "form-bsnt-topic-note") {
          e.preventDefault();
          const noteInp = document.getElementById("input-bsnt-topic-note");
          const txt = noteInp ? noteInp.value.trim() : "";
          if (!txt) return;
          const td = ensureBsntTopicData(topicId);
          td.noteItems.push({
            id: `bn_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            text: txt,
            createdAt: new Date().toISOString()
          });
          saveState();
          renderBsntTopicDetail(topicId);
          showToast("Đã lưu ghi chú.");
        }
      });
    }

    // Modal: Add Event
    const eventModal = document.getElementById("modal-add-event");
    document.getElementById("btn-open-add-event").addEventListener("click", () => {
      openAddEventModal(state.scheduleView !== "list" ? state.scheduleSelectedDate : getTodayISO());
    });
    document.getElementById("btn-close-add-event").addEventListener("click", () => {
      eventModal.classList.remove("open");
    });

    document.getElementById("form-add-event").addEventListener("submit", (e) => {
      e.preventDefault();
      const editId = document.getElementById("ev-edit-id").value.trim();
      const title = document.getElementById("ev-title").value.trim();
      const date = document.getElementById("ev-date").value;
      const start = document.getElementById("ev-start").value || "07:00";
      const end = document.getElementById("ev-end").value || "08:40";
      const location = document.getElementById("ev-location").value.trim();
      const type = document.getElementById("ev-type").value;

      if (!title || !date) return;

      if (editId) {
        const editIdEl = document.getElementById("ev-edit-id");
        const origTitle = (editIdEl.dataset.origTitle || title).trim().toLowerCase();
        const origDate = editIdEl.dataset.origDate || date;
        const origType = editIdEl.dataset.origType || type;
        const batchApply = document.getElementById("ev-batch-apply").checked;

        const markDirty = Boolean(gcalCfg.url && gcalCfg.twoWay);
        const existing = state.events.find((ev) => ev.id === editId);
        const oldGcalIdForTypeMove =
          existing && origType !== type && existing.gcalEventId ? existing.gcalEventId : "";
        if (existing) {
          existing.title = title;
          existing.date = date;
          existing.start = start;
          existing.end = end;
          existing.location = location;
          existing.type = type;
          if (markDirty) existing.gcalDirty = true;
        }

        const batchUpdated = existing ? [existing] : [];
        let batchCount = 0;
        if (batchApply && origTitle) {
          state.events.forEach((ev) => {
            if (
              ev.id !== editId &&
              ev.title.trim().toLowerCase() === origTitle &&
              ev.date >= origDate
            ) {
              ev.title = title;
              ev.start = start;
              ev.end = end;
              ev.location = location;
              ev.type = type;
              if (markDirty) ev.gcalDirty = true;
              batchUpdated.push(ev);
              batchCount++;
            }
          });
        }

        saveState();
        eventModal.classList.remove("open");
        e.target.reset();
        renderAll();
        showToast(
          batchCount > 0
            ? `Đã cập nhật ${batchCount + 1} buổi "${title}" từ ${formatShortDateVN(origDate)} trở đi`
            : `Đã cập nhật lịch: ${title}`
        );
        if (batchUpdated.length === 1 && markDirty) {
          const targetEv = batchUpdated[0];
          if (oldGcalIdForTypeMove) {
            targetEv.gcalEventId = "";
            deleteEventFromGcal({
              ...targetEv,
              gcalEventId: oldGcalIdForTypeMove,
              type: origType
            }).then(() => pushEventToGcal(targetEv, false));
          } else {
            pushEventToGcal(targetEv, false);
          }
        } else if (batchUpdated.length > 1 && markDirty) {
          pushBatchEventsToGcal(batchUpdated, false).catch(() => {});
        }
      } else {
        const newEv = {
          id: `ev_user_${Date.now()}`,
          gcalEventId: "",
          gcalDirty: Boolean(gcalCfg.url && gcalCfg.twoWay),
          date,
          start,
          end,
          title,
          location,
          type
        };
        state.events.push(newEv);
        saveState();
        eventModal.classList.remove("open");
        e.target.reset();
        renderAll();
        showToast(`Đã thêm lịch: ${title}`);
        pushEventToGcal(newEv, false);
      }
    });

    // Modal: Edit Todolist Item & Deadline
    const editTaskModal = document.getElementById("modal-edit-task");
    document.getElementById("btn-close-edit-task").addEventListener("click", () => {
      editTaskModal.classList.remove("open");
    });

    document.getElementById("form-edit-task").addEventListener("submit", (e) => {
      e.preventDefault();
      const id = document.getElementById("edit-task-id").value.trim();
      const title = document.getElementById("edit-task-title").value.trim();
      const tag = document.getElementById("edit-task-tag").value;
      const priority = document.getElementById("edit-task-priority").value;
      const dueDate = document.getElementById("edit-task-due").value;

      const todo = state.todos.find((t) => t.id === id);
      if (todo && title) {
        todo.title = title;
        todo.tag = tag;
        todo.priority = priority;
        todo.dueDate = dueDate;
        saveState();
        editTaskModal.classList.remove("open");
        renderTasks();
        renderOverview(computeMetrics());
        showToast("Đã cập nhật đầu việc & hạn hoàn thành.");
      }
    });

    // Modal: Google Calendar Sync
    const gcalModal = document.getElementById("modal-gcal-sync");
    document.getElementById("btn-open-gcal-sync").addEventListener("click", () => {
      document.getElementById("gcal-url-input").value = gcalCfg.url;
      document.getElementById("gcal-key-input").value = gcalCfg.key;
      document.getElementById("gcal-default-type").value = gcalCfg.defaultType;
      document.getElementById("gcal-auto-toggle").checked = gcalCfg.autoSync;
      document.getElementById("gcal-twoway-toggle").checked = gcalCfg.twoWay;
      updateGcalUI();
      gcalModal.classList.add("open");
    });
    document.getElementById("btn-close-gcal-sync").addEventListener("click", () => {
      gcalModal.classList.remove("open");
    });

    document.getElementById("form-gcal-config").addEventListener("submit", async (e) => {
      e.preventDefault();
      const url = document.getElementById("gcal-url-input").value.trim();
      if (!url) return;
      gcalCfg.url = url;
      gcalCfg.key = document.getElementById("gcal-key-input").value.trim();
      gcalCfg.defaultType = document.getElementById("gcal-default-type").value;
      gcalCfg.autoSync = document.getElementById("gcal-auto-toggle").checked;
      gcalCfg.twoWay = document.getElementById("gcal-twoway-toggle").checked;
      saveGcalConfig();
      await syncFromGoogleCalendar(false);
    });

    document.getElementById("btn-gcal-pull-now").addEventListener("click", () => {
      syncFromGoogleCalendar(false);
    });

    document.getElementById("btn-gcal-push-all").addEventListener("click", () => {
      pushAllUpcomingToGcal();
    });

    const restoreSeedBtn = document.getElementById("btn-gcal-restore-seed");
    if (restoreSeedBtn) {
      restoreSeedBtn.addEventListener("click", () => {
        restoreMissingSeedEvents();
      });
    }

    document.getElementById("btn-gcal-disconnect").addEventListener("click", () => {
      gcalCfg.url = "";
      gcalCfg.key = "";
      gcalCfg.lastSyncedAt = "";
      saveGcalConfig();
      document.getElementById("gcal-url-input").value = "";
      document.getElementById("gcal-key-input").value = "";
      gcalStatus = "idle";
      gcalStatusMsg = "Đã ngắt liên kết Google Calendar";
      updateGcalUI();
      showToast("Đã ngắt liên kết Google Calendar.");
    });

    // Modal: Sync Conflict Resolution
    const conflictModal = document.getElementById("modal-sync-conflict");
    document.getElementById("btn-close-sync-conflict").addEventListener("click", () => {
      conflictModal.classList.remove("open");
    });

    document.getElementById("btn-conflict-keep-local").addEventListener("click", async () => {
      conflictModal.classList.remove("open");
      if (MMJ.clearPendingConflict) MMJ.clearPendingConflict();
      await pushToGist(false);
    });

    document.getElementById("btn-conflict-use-remote").addEventListener("click", () => {
      if (pendingConflictRemote) {
        applyRemotePayload(pendingConflictRemote);
        if (MMJ.clearPendingConflict) MMJ.clearPendingConflict();
        showToast("Đã lấy bản từ Cloud về máy này!");
      }
      conflictModal.classList.remove("open");
    });

    // KPI Privacy Lock (4 Overview KPI cards + Face ID / PIN)
    const kpiUnlockModal = document.getElementById("modal-kpi-unlock");
    const overviewKpiGrid = document.getElementById("overview-kpi-grid");
    if (overviewKpiGrid) {
      overviewKpiGrid.addEventListener("click", () => {
        if (!kpiUnlocked) requestKpiUnlock();
      });
      overviewKpiGrid.addEventListener("keydown", (e) => {
        if (!kpiUnlocked && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          requestKpiUnlock();
        }
      });
    }

    const toggleKpiLockBtn = document.getElementById("btn-toggle-kpi-lock");
    if (toggleKpiLockBtn) {
      toggleKpiLockBtn.addEventListener("click", () => {
        if (kpiUnlocked) {
          lockKpi(false);
        } else {
          requestKpiUnlock();
        }
      });
    }

    document.getElementById("btn-close-kpi-unlock").addEventListener("click", () => {
      kpiUnlockModal.classList.remove("open");
    });

    document.getElementById("btn-kpi-faceid-unlock").addEventListener("click", async () => {
      try {
        const ok = await verifyBioCredential();
        if (ok) {
          unlockKpi("Đã mở khóa GPA!");
        }
      } catch (err) {
        showToast("Không thể xác nhận sinh trắc học. Bạn có thể nhập mã PIN.");
      }
    });

    document.getElementById("btn-kpi-faceid-setup").addEventListener("click", async () => {
      try {
        const created = await registerBioCredential();
        if (created) {
          unlockKpi("Đã bật Face ID / Sinh trắc học & mở khóa GPA!");
        }
      } catch (err) {
        showToast("Thiết lập sinh trắc học bị hủy hoặc trình duyệt chưa hỗ trợ.");
      }
    });

    document.getElementById("form-kpi-pin").addEventListener("submit", (e) => {
      e.preventDefault();
      const pinVal = document.getElementById("kpi-pin-input").value.trim();
      const errEl = document.getElementById("kpi-pin-error");
      if (pinVal === KPI_PIN) {
        if (errEl) errEl.style.display = "none";
        unlockKpi("Đã mở khóa GPA!");
      } else {
        if (errEl) errEl.style.display = "block";
        document.getElementById("kpi-pin-input").select();
      }
    });

    [eventModal, editTaskModal, syncModal, gcalModal, conflictModal, kpiUnlockModal].forEach((modal) => {
      modal.addEventListener("click", (e) => {
        if (e.target === modal) modal.classList.remove("open");
      });
    });

    // Online / Visibility Auto-Sync hooks
    async function runAutoSyncSequence() {
      if (syncCfg.token && syncCfg.gistId && syncCfg.autoSync && navigator.onLine) {
        lastPullAttemptMs = Date.now();
        await pullFromGist({ force: false, silent: true });
      }
      if (gcalCfg.url && gcalCfg.autoSync && navigator.onLine) {
        lastGcalPullMs = Date.now();
        await syncFromGoogleCalendar(true);
      }
    }

    window.addEventListener("online", () => {
      touchCurrentDevice({ online: true });
      renderDevices();
      runAutoSyncSequence().then(() => syncDeviceHeartbeatToGist(true));
    });

    window.addEventListener("offline", () => {
      touchCurrentDevice({ online: false });
      renderDevices();
    });

    let hiddenSinceMs = 0;
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") {
        hiddenSinceMs = Date.now();
        touchCurrentDevice({ online: false });
        if (syncCfg.pendingPush && syncCfg.token && syncCfg.gistId && syncCfg.autoSync && navigator.onLine) {
          pushToGist(true);
        }
        return;
      }
      if (document.visibilityState === "visible") {
        touchCurrentDevice({ online: true });
        renderDevices();
        // Auto-lock KPI numbers if user left the app for > 15s
        if (kpiUnlocked && hiddenSinceMs && Date.now() - hiddenSinceMs > 15000) {
          lockKpi(true);
        }
        const now = Date.now();
        const shouldPullGist = syncCfg.token && syncCfg.gistId && syncCfg.autoSync && now - lastPullAttemptMs > 30000;
        const shouldPullGcal = gcalCfg.url && gcalCfg.autoSync && now - lastGcalPullMs > 20000;
        if (shouldPullGist) {
          lastPullAttemptMs = now;
          pullFromGist({ force: false, silent: true }).then((pullOk) => {
            if (pullOk) syncDeviceHeartbeatToGist(false);
            if (gcalCfg.url && gcalCfg.autoSync && navigator.onLine) {
              lastGcalPullMs = Date.now();
              syncFromGoogleCalendar(true);
            }
          });
        } else if (shouldPullGcal && navigator.onLine) {
          lastGcalPullMs = now;
          syncFromGoogleCalendar(true);
        }
      }
    });

    window.addEventListener("pagehide", () => {
      touchCurrentDevice({ online: false });
      if (syncCfg.pendingPush && syncCfg.token && syncCfg.gistId && syncCfg.autoSync && navigator.onLine) {
        pushToGist(true);
      }
    });

    setInterval(() => {
      if (document.visibilityState === "visible" && navigator.onLine) {
        syncDeviceHeartbeatToGist(false);
      }
    }, 90000);
  }

  // Register Service Worker for offline iPad & Laptop PWA support + auto-update
  function registerPWA() {
    if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
      const hadController = Boolean(navigator.serviceWorker.controller);
      let reloading = false;

      navigator.serviceWorker.addEventListener("controllerchange", () => {
        if (hadController && !reloading) {
          reloading = true;
          window.location.reload();
        }
      });

      window.addEventListener("load", () => {
        navigator.serviceWorker
          .register("./sw.js", { updateViaCache: "none" })
          .then((reg) => {
            reg.update().catch(() => {});
            document.addEventListener("visibilitychange", () => {
              if (document.visibilityState === "visible" && navigator.onLine) {
                reg.update().catch(() => {});
              }
            });
            window.addEventListener("online", () => {
              reg.update().catch(() => {});
            });
          })
          .catch(() => {});
      });
    }
  }

  Object.assign(MMJ, {
    APP_VERSION,
    GIST_FILENAME,
    EP_GIST_FILENAME,
    EP_GIST_PROGRESS_FILENAME,
    EP_GIST_BANK_FILENAME,
    EP_SYNC_META_KEY,
    state,
    syncCfg,
    gcalCfg,
    escapeHtml,
    showToast,
    getTodayISO,
    daysBetween,
    addDaysISO,
    formatDateVN,
    formatShortDateVN,
    formatDayMonthVN,
    formatTimeShort,
    parseISO,
    toISO,
    getMondayISO,
    syncModeBarIndicator,
    syncStatsSubIndicator,
    detectDeviceInfo,
    touchCurrentDevice,
    mergeDevicesList,
    saveSyncConfig,
    saveGcalConfig,
    updateGcalUI,
    buildPersistPayload,
    normalizeCourses,
    normalizeEvents,
    normalizeTodos,
    normalizeDrl,
    normalizeSv5tActivities,
    saveState,
    renderAll,
    renderOverview,
    renderDevices,
    computeMetrics,
    prefersReducedMotion,
    LiquidTabGroup,
    DepthTabPanel,
    updateFooterQuestionsTimestamp,
    get EXAM_PREP_CATALOG() { return MMJ.EXAM_PREP_CATALOG || {}; },
    get isRenderingAll() { return isRenderingAll; }
  });

  document.addEventListener("DOMContentLoaded", () => {
    loadSyncConfig();
    loadGcalConfig();
    loadExamPrepPrefs();
    loadState();
    touchCurrentDevice(false);
    applyTheme();
    bindEvents();
    renderAll();
    if (location.hash && location.hash.startsWith("#page/")) {
      const initSub = `sub-${location.hash.slice(6)}`;
      if (FOOTER_SUBPAGES.includes(initSub)) {
        openFooterPage(initSub, { pushHistory: false });
      }
    }
    registerPWA();
    if (typeof MMJ.initDynamicAtmosphere === "function") MMJ.initDynamicAtmosphere();
    initMorphingIndicators();
    initGlassSpotlight();
    if (MMJ.ExamCountdownEngine) MMJ.ExamCountdownEngine.start();
    ExamPrepBank.loadAll();

    if (typeof MMJ.bindExamPrepEvents === "function") MMJ.bindExamPrepEvents();
    updateSyncUI();
    if (gcalCfg.url) {
      gcalStatus = "synced";
      gcalStatusMsg = "Đã liên kết Google Calendar";
    }
    updateGcalUI();

    if (syncCfg.token && syncCfg.gistId && syncCfg.autoSync && navigator.onLine) {
      lastPullAttemptMs = Date.now();
      pullFromGist({ force: false, silent: true }).then((pullOk) => {
        if (pullOk) syncDeviceHeartbeatToGist(true);
        if (gcalCfg.url && gcalCfg.autoSync && navigator.onLine) {
          lastGcalPullMs = Date.now();
          syncFromGoogleCalendar(true);
        }
      });
    } else if (gcalCfg.url && gcalCfg.autoSync && navigator.onLine) {
      lastGcalPullMs = Date.now();
      syncFromGoogleCalendar(true);
    }
  });
})();
