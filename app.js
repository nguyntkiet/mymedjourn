/* ==========================================================================
   MyMedJourn — Core Application Logic (Vanilla JS, Offline-first + GitHub Gist Sync)
   ========================================================================== */

(function () {
  "use strict";

  const STORAGE_KEY = "mymedjourn_state_v2";
  /* App version is the newest entry in VERSION_HISTORY. Run
     scripts/bump-version.js for each release to increment MINOR and sync assets. */

  // type: "new" = Mới, "improve" = Cải thiện, "fix" = Sửa lỗi
  const VERSION_HISTORY = [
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

  let syncStatus = "idle"; // "idle" | "synced" | "syncing" | "pending" | "error"
  let syncStatusMsg = "Chưa kết nối đồng bộ đám mây";
  let syncDebounceTimer = null;
  let lastPullAttemptMs = 0;
  let pendingConflictRemote = null;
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

  function updateSyncUI() {
    const headerDot = document.getElementById("header-sync-dot");
    const headerLabel = document.getElementById("header-sync-label");
    const modalDot = document.getElementById("modal-sync-dot");
    const statusText = document.getElementById("sync-status-text");
    const statusSub = document.getElementById("sync-status-sub");

    const dotClass = syncStatus === "idle" ? "" : syncStatus;
    if (headerDot) headerDot.className = `sync-dot ${dotClass}`;
    if (modalDot) modalDot.className = `sync-dot ${dotClass}`;

    if (headerLabel) {
      if (!syncCfg.token || !syncCfg.gistId) {
        headerLabel.textContent = "☁ Đồng bộ";
      } else if (syncStatus === "syncing") {
        headerLabel.textContent = "Đang đồng bộ...";
      } else if (syncStatus === "pending") {
        headerLabel.textContent = "Chờ mạng...";
      } else if (syncStatus === "error") {
        headerLabel.textContent = "Lỗi đồng bộ";
      } else {
        headerLabel.textContent = "Đã đồng bộ";
      }
    }

    if (statusText) statusText.textContent = syncStatusMsg;
    if (statusSub) {
      if (!syncCfg.token || !syncCfg.gistId) {
        statusSub.textContent = "Đang lưu cục bộ (localStorage). Kết nối GitHub Gist để tự động đồng bộ iPad ↔ Laptop.";
      } else if (syncCfg.lastSyncedAt) {
        statusSub.textContent = `Lần đồng bộ gần nhất: ${formatTimeShort(syncCfg.lastSyncedAt)} · Gist ID: ${syncCfg.gistId.slice(0, 10)}…`;
      } else {
        statusSub.textContent = `Đã cấu hình Gist ID: ${syncCfg.gistId.slice(0, 10)}…`;
      }
    }
  }

  function setSyncState(status, msg) {
    syncStatus = status;
    syncStatusMsg = msg;
    updateSyncUI();
  }

  async function gistRequest(url, method, body, extraOpts) {
    let finalUrl = url;
    if (method === "GET") {
      const sep = finalUrl.includes("?") ? "&" : "?";
      finalUrl += `${sep}_t=${Date.now()}`;
    }
    const bodyStr = body ? JSON.stringify(body) : undefined;
    // Browsers reject fetch keepalive if body exceeds 64KB
    const canKeepalive = Boolean(extraOpts && extraOpts.keepalive && (!bodyStr || bodyStr.length < 60000));
    const res = await fetch(finalUrl, {
      method,
      cache: "no-store",
      keepalive: canKeepalive,
      headers: {
        Authorization: `Bearer ${syncCfg.token}`,
        Accept: "application/vnd.github+json",
        "Content-Type": "application/json"
      },
      body: bodyStr
    });
    if (!res.ok) {
      let detail = `HTTP ${res.status}`;
      try {
        const errJson = await res.json();
        if (errJson && errJson.message) detail = errJson.message;
      } catch (e) {
        // ignore
      }
      throw new Error(detail);
    }
    return res.json();
  }

  async function pushToGist(silent, extraOpts) {
    if (!syncCfg.token) return false;
    clearTimeout(syncDebounceTimer);
    if (!navigator.onLine) {
      syncCfg.pendingPush = true;
      saveSyncConfig();
      setSyncState("pending", "Đang offline — sẽ tự đẩy lên Cloud khi có mạng");
      return false;
    }

    setSyncState("syncing", "Đang đẩy dữ liệu lên GitHub Gist...");
    try {
      touchCurrentDevice({ markSynced: true, online: true });
      const content = JSON.stringify(buildPersistPayload());
      if (!syncCfg.gistId) {
        const created = await gistRequest("https://api.github.com/gists", "POST", {
          description: "MyMedJourn Auto-Sync Data (Private)",
          public: false,
          files: {
            [GIST_FILENAME]: { content }
          }
        });
        syncCfg.gistId = created.id;
        const gistInput = document.getElementById("sync-gist-id-input");
        if (gistInput) gistInput.value = created.id;
      } else {
        await gistRequest(
          `https://api.github.com/gists/${encodeURIComponent(syncCfg.gistId)}`,
          "PATCH",
          {
            files: {
              [GIST_FILENAME]: { content }
            }
          },
          extraOpts
        );
      }

      syncCfg.lastSyncedAt = new Date().toISOString();
      syncCfg.baseUpdatedAt = state.updatedAt || syncCfg.lastSyncedAt;
      syncCfg.pendingPush = false;
      saveSyncConfig();
      setSyncState("synced", "Đã đồng bộ thành công với GitHub Gist");
      if (!silent) showToast("Đã đẩy dữ liệu lên Cloud thành công!");
      return true;
    } catch (err) {
      syncCfg.pendingPush = true;
      saveSyncConfig();
      setSyncState("error", `Lỗi đẩy Cloud: ${err.message}`);
      if (!silent) showToast(`Lỗi đồng bộ: ${err.message}`);
      return false;
    }
  }

  let lastDeviceHeartbeatMs = 0;
  async function syncDeviceHeartbeatToGist(forceHeartbeat) {
    if (!syncCfg.token || !syncCfg.gistId || !syncCfg.autoSync || !navigator.onLine) return false;
    const now = Date.now();
    if (!forceHeartbeat && now - lastDeviceHeartbeatMs < 60000) return false;
    lastDeviceHeartbeatMs = now;
    touchCurrentDevice({ markSynced: true, online: true });
    renderDevices();
    try {
      const content = JSON.stringify(buildPersistPayload());
      await gistRequest(
        `https://api.github.com/gists/${encodeURIComponent(syncCfg.gistId)}`,
        "PATCH",
        { files: { [GIST_FILENAME]: { content } } }
      );
      syncCfg.lastSyncedAt = new Date().toISOString();
      saveSyncConfig();
      return true;
    } catch (_) {
      return false;
    }
  }

  function summarizePayloadStats(payload) {
    const courses = Array.isArray(payload.courses) ? payload.courses : [];
    const doneCourses = courses.filter((c) => c.status === "completed").length;
    const todos = Array.isArray(payload.todos) ? payload.todos : [];
    const pendingTodos = todos.filter((t) => !t.done).length;
    const events = Array.isArray(payload.events) ? payload.events : [];
    const drl = Array.isArray(payload.drlActivities) ? payload.drlActivities : [];
    const sv5t = Array.isArray(payload.sv5tActivities) ? payload.sv5tActivities : [];
    return `• Môn đã học: <strong>${doneCourses}</strong> môn<br>• Todolist: <strong>${todos.length}</strong> việc (${pendingTodos} chưa xong)<br>• Lịch: <strong>${events.length}</strong> sự kiện · ĐRL: <strong>${drl.length}</strong> · SV5T: <strong>${sv5t.length}</strong>`;
  }

  function applyRemotePayload(remote) {
    if (Array.isArray(remote.courses)) {
      state.courses = normalizeCourses(remote.courses);
    }
    if (Array.isArray(remote.events)) {
      state.events = normalizeEvents(remote.events);
    }
    if (Array.isArray(remote.todos)) {
      state.todos = normalizeTodos(remote.todos);
    }
    if (Array.isArray(remote.drlActivities)) {
      state.drlActivities = normalizeDrl(remote.drlActivities);
    }
    if (Array.isArray(remote.sv5tActivities)) {
      state.sv5tActivities = normalizeSv5tActivities(remote.sv5tActivities);
    }
    if (remote.sv5tChecks && typeof remote.sv5tChecks === "object") {
      state.sv5tChecks = remote.sv5tChecks;
    }
    if (remote.bsntProgress && typeof remote.bsntProgress === "object") {
      state.bsntProgress = remote.bsntProgress;
    }
    if (remote.bsntTopicData && typeof remote.bsntTopicData === "object") {
      state.bsntTopicData = remote.bsntTopicData;
    }
    if (Array.isArray(remote.devices)) {
      state.devices = mergeDevicesList(state.devices, remote.devices);
    }
    touchCurrentDevice(true);
    if (remote.gcalCfg && typeof remote.gcalCfg === "object" && remote.gcalCfg.url) {
      gcalCfg.url = remote.gcalCfg.url;
      gcalCfg.key = remote.gcalCfg.key || "";
      gcalCfg.defaultType = remote.gcalCfg.defaultType === "class" ? "class" : "event";
      gcalCfg.autoSync = remote.gcalCfg.autoSync !== false;
      gcalCfg.twoWay = remote.gcalCfg.twoWay !== false;
      saveGcalConfig();
      updateGcalUI();
    }
    if (typeof remote.hideMorningClinical === "boolean") {
      state.hideMorningClinical = remote.hideMorningClinical;
    }
    state.updatedAt = remote.updatedAt || new Date().toISOString();
    saveState({ skipAutoPush: true, preserveTimestamp: true });
    renderAll();
    syncCfg.lastSyncedAt = new Date().toISOString();
    syncCfg.baseUpdatedAt = state.updatedAt;
    syncCfg.pendingPush = false;
    saveSyncConfig();
    setSyncState("synced", "Đã tải bản mới nhất từ Cloud");
  }

  function openSyncConflictModal(remote) {
    pendingConflictRemote = remote;
    const modal = document.getElementById("modal-sync-conflict");
    if (!modal) return;

    document.getElementById("conflict-local-time").textContent = formatTimeShort(state.updatedAt) || "Vừa sửa";
    document.getElementById("conflict-remote-time").textContent = formatTimeShort(remote.updatedAt) || "Mới hơn";
    document.getElementById("conflict-local-summary").innerHTML = summarizePayloadStats(buildPersistPayload());
    document.getElementById("conflict-remote-summary").innerHTML = summarizePayloadStats(remote);
    modal.classList.add("open");
  }

  async function pullFromGist(options) {
    const force = options && options.force;
    const silent = options && options.silent;
    if (!syncCfg.token || !syncCfg.gistId) return false;
    if (!navigator.onLine) {
      setSyncState(syncCfg.pendingPush ? "pending" : "idle", "Đang dùng dữ liệu offline trên thiết bị");
      return false;
    }

    setSyncState("syncing", "Đang kiểm tra dữ liệu từ GitHub Gist...");
    try {
      const gist = await gistRequest(
        `https://api.github.com/gists/${encodeURIComponent(syncCfg.gistId)}`,
        "GET"
      );
      const fileObj = gist.files && (gist.files[GIST_FILENAME] || Object.values(gist.files)[0]);
      if (!fileObj || !fileObj.content) {
        throw new Error("Không tìm thấy file dữ liệu trong Gist.");
      }
      if (typeof pullEpFromGist === "function") {
        pullEpFromGist(gist, true).catch(() => {});
      }

      const remote = JSON.parse(fileObj.content);
      const remoteTime = remote.updatedAt ? Date.parse(remote.updatedAt) : 0;
      const localTime = state.updatedAt ? Date.parse(state.updatedAt) : 0;
      const baseTime = syncCfg.baseUpdatedAt ? Date.parse(syncCfg.baseUpdatedAt) : 0;

      // True conflict: both local (pending offline edits) and remote changed since last agreed sync
      const isConflict =
        !force &&
        syncCfg.pendingPush &&
        baseTime > 0 &&
        remoteTime > baseTime &&
        remote.updatedAt !== state.updatedAt;

      if (isConflict) {
        setSyncState("pending", "Phát hiện xung đột đồng bộ — chờ bạn chọn bản giữ lại");
        openSyncConflictModal(remote);
        return false;
      }

      if (force || remoteTime > localTime) {
        applyRemotePayload(remote);
        if (!silent) showToast("Đã cập nhật dữ liệu mới nhất từ Cloud!");
        return true;
      } else if (syncCfg.pendingPush) {
        return await pushToGist(silent);
      } else if (localTime > remoteTime && (!remoteTime || remoteTime <= baseTime)) {
        return await pushToGist(silent);
      } else if (localTime > remoteTime && remoteTime > baseTime) {
        applyRemotePayload(remote);
        if (!silent) showToast("Đã cập nhật dữ liệu mới nhất từ Cloud!");
        return true;
      } else {
        if (Array.isArray(remote.devices)) {
          state.devices = mergeDevicesList(state.devices, remote.devices);
        }
        touchCurrentDevice({ markSynced: true, online: true });
        renderDevices();
        syncCfg.lastSyncedAt = new Date().toISOString();
        syncCfg.baseUpdatedAt = state.updatedAt || syncCfg.baseUpdatedAt;
        saveSyncConfig();
        setSyncState("synced", "Dữ liệu đã khớp với Cloud");
        if (!silent) showToast("Dữ liệu trên máy đã là bản mới nhất.");
        return true;
      }
    } catch (err) {
      setSyncState("error", `Lỗi tải Cloud: ${err.message}`);
      if (!silent) showToast(`Không thể tải từ Cloud: ${err.message}`);
      return false;
    }
  }

  function scheduleAutoPush() {
    clearTimeout(syncDebounceTimer);
    syncCfg.pendingPush = true;
    saveSyncConfig();
    if (!navigator.onLine) {
      setSyncState("pending", "Đang offline — sẽ tự đồng bộ khi có mạng");
      return;
    }
    setSyncState("syncing", "Đang chuẩn bị đồng bộ thay đổi...");
    syncDebounceTimer = setTimeout(() => {
      pushToGist(true);
    }, 600);
  }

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
        const iso = buildEventTimestampISO(e);
        const cd = getExamCountdown(iso);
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
          const iso = buildEventTimestampISO(ev);
          const cd = getExamCountdown(iso);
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
      if (typeof ExamCountdownEngine !== "undefined") ExamCountdownEngine.tick();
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
    if (typeof epBankCache !== "undefined") {
      epBankCache.forEach((b) => {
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
      } else if (syncStatus === "error") {
        hintEl.style.display = "block";
        hintEl.textContent = `⚠️ ${syncStatusMsg}`;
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

  /* ==========================================================================
     Tab 6: Schedule & Exams (List + Week Grid + Month Grid)
     ========================================================================== */

  function getFilteredScheduleEvents(ignoreUpcomingAndMonth) {
    const today = getTodayISO();
    const q = state.scheduleSearch.trim().toLowerCase();

    return state.events
      .filter((ev) => {
        if (!ignoreUpcomingAndMonth && state.scheduleUpcomingOnly && ev.date < today) return false;
        if (state.scheduleFilter === "exam_pretest" && ev.type !== "exam" && ev.type !== "pretest") return false;
        if (state.scheduleFilter === "exam_only" && ev.type !== "exam") return false;
        if (state.scheduleFilter === "class_only" && ev.type !== "class") return false;
        if (state.scheduleFilter === "event_only" && ev.type !== "event") return false;

        if (!ignoreUpcomingAndMonth && state.scheduleMonth !== "all" && !ev.date.startsWith(state.scheduleMonth)) {
          return false;
        }
        if (q) {
          const hay = `${ev.title} ${ev.location || ""} ${ev.date}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start));
  }

  function renderEventRowHtml(ev) {
    const typeBadge =
      ev.type === "exam"
        ? `<span class="pill pill-rose">Thi chính thức</span>`
        : ev.type === "pretest"
        ? `<span class="pill pill-amber">Pretest</span>`
        : ev.type === "event"
        ? `<span class="pill pill-purple">Event</span>`
        : `<span class="pill pill-blue">Lịch học</span>`;

    return `
      <div class="event-row type-${escapeHtml(ev.type)}">
        <div class="event-time mono">${escapeHtml(ev.start)} – ${escapeHtml(ev.end)}</div>
        <div class="event-main">
          <div class="event-title">${escapeHtml(ev.title)}</div>
          ${ev.location ? `<div class="event-loc">📍 ${escapeHtml(ev.location)}</div>` : ""}
        </div>
        <div class="event-badges">
          ${typeBadge}
          <span class="event-row-actions">
            <button type="button" class="btn btn-ghost btn-sm" data-action="edit-event" data-id="${escapeHtml(ev.id)}" title="Chỉnh sửa ngày giờ / thông tin" aria-label="Sửa ${escapeHtml(ev.title)}">✎</button>
            <button type="button" class="btn btn-ghost btn-sm" data-action="delete-event" data-id="${escapeHtml(ev.id)}" title="Xóa sự kiện này" aria-label="Xóa ${escapeHtml(ev.title)}">✕</button>
          </span>
        </div>
      </div>
    `;
  }

  function renderSelectedDayPanel(dateISO, eventsByDate) {
    const panel = document.getElementById("schedule-selected-day-panel");
    if (!panel) return;
    if (!dateISO || state.scheduleView === "list") {
      panel.style.display = "none";
      return;
    }

    const dayEvents = eventsByDate.get(dateISO) || [];
    panel.style.display = "block";
    panel.innerHTML = `
      <section class="surface-card">
        <div class="section-header" style="margin-bottom: 0.75rem;">
          <div>
            <h3 class="section-title">Chi tiết ngày: ${formatDateVN(dateISO)}</h3>
            <p class="section-desc">${dayEvents.length > 0 ? `Có ${dayEvents.length} sự kiện trong ngày này.` : "Không có sự kiện nào khớp bộ lọc trong ngày này."}</p>
          </div>
          <button type="button" class="btn btn-sm btn-primary" data-action="add-event-on-date" data-date="${escapeHtml(dateISO)}">+ Thêm lịch ngày này</button>
        </div>
        <div class="event-list">
          ${
            dayEvents.length > 0
              ? dayEvents.map(renderEventRowHtml).join("")
              : `<div class="empty-state" style="padding: 1rem;">Trống lịch — thích hợp để tự học hoặc ôn lại bài cũ.</div>`
          }
        </div>
      </section>
    `;
  }

  function renderScheduleWeek(eventsByDate) {
    const today = getTodayISO();
    const monISO = getMondayISO(state.scheduleCursorDate);
    const sunISO = addDaysISO(monISO, 6);

    const titleEl = document.getElementById("cal-period-title");
    if (titleEl) {
      titleEl.textContent = `Tuần ${formatDayMonthVN(monISO)} – ${formatShortDateVN(sunISO)}`;
    }

    let weekExam = 0;
    let weekPretest = 0;
    let weekClass = 0;
    const colsHtml = [];

    for (let i = 0; i < 7; i++) {
      const dateISO = addDaysISO(monISO, i);
      const dayEvents = eventsByDate.get(dateISO) || [];
      let dayExams = 0;
      let dayPretests = 0;
      dayEvents.forEach((ev) => {
        if (ev.type === "exam") {
          weekExam++;
          dayExams++;
        } else if (ev.type === "pretest") {
          weekPretest++;
          dayPretests++;
        } else {
          weekClass++;
        }
      });

      const isToday = dateISO === today;
      const hasHeavy = dayExams + dayPretests >= 2;
      const chipsHtml =
        dayEvents.length > 0
          ? dayEvents
              .map(
                (ev) => `
              <div class="cal-event-chip type-${escapeHtml(ev.type)}" data-action="select-cal-day" data-date="${escapeHtml(dateISO)}" title="${escapeHtml(ev.start)}–${escapeHtml(ev.end)} · ${escapeHtml(ev.title)}">
                <span class="cal-event-chip-time mono">${escapeHtml(ev.start)}–${escapeHtml(ev.end)}</span>
                <span class="cal-event-chip-title">${escapeHtml(ev.title)}</span>
              </div>
            `
              )
              .join("")
          : `<div style="font-size: 0.76rem; color: var(--text-muted); text-align: center; margin-top: 1.5rem;">Trống</div>`;

      colsHtml.push(`
        <div class="cal-week-col ${isToday ? "is-today" : ""} ${hasHeavy ? "has-heavy-exam" : ""}">
          <div class="cal-week-col-head">
            <span class="cal-week-day-name">${WEEKDAYS_SHORT_MON[i]}</span>
            <button type="button" class="btn btn-ghost btn-sm mono cal-week-day-num" style="min-height: 28px; padding: 0 0.35rem;" data-action="select-cal-day" data-date="${escapeHtml(dateISO)}">${formatDayMonthVN(dateISO)}</button>
          </div>
          ${chipsHtml}
        </div>
      `);
    }

    const densityEl = document.getElementById("cal-density-summary");
    if (densityEl) {
      const pressure = weekExam + weekPretest;
      const alertPill =
        pressure >= 3 || weekExam >= 2
          ? `<span class="pill pill-rose">⚠ Tuần cao điểm: ${weekExam} Thi · ${weekPretest} Pretest</span>`
          : pressure >= 1
          ? `<span class="pill pill-amber">${weekExam} Thi · ${weekPretest} Pretest · ${weekClass} Học</span>`
          : `<span class="pill pill-brand">Không có thi/pretest (${weekClass} buổi học)</span>`;
      densityEl.innerHTML = alertPill;
    }

    const calContainer = document.getElementById("schedule-calendar-container");
    calContainer.innerHTML = `<div class="cal-week-wrap"><div class="cal-week-grid">${colsHtml.join("")}</div></div>`;

    // Ensure selected date is within week or show selected day
    renderSelectedDayPanel(state.scheduleSelectedDate, eventsByDate);
  }

  function renderScheduleMonth(eventsByDate) {
    const today = getTodayISO();
    const cur = parseISO(state.scheduleCursorDate);
    const year = cur.getFullYear();
    const month = cur.getMonth(); // 0..11

    const titleEl = document.getElementById("cal-period-title");
    if (titleEl) {
      titleEl.textContent = `Tháng ${String(month + 1).padStart(2, "0")} / ${year}`;
    }

    const firstOfMonth = new Date(year, month, 1);
    const firstDow = firstOfMonth.getDay(); // 0=Sun
    const offsetToMon = firstDow === 0 ? -6 : 1 - firstDow;
    const gridStart = new Date(year, month, 1 + offsetToMon);

    const lastOfMonth = new Date(year, month + 1, 0);
    const lastDow = lastOfMonth.getDay();
    const offsetToSun = lastDow === 0 ? 0 : 7 - lastDow;
    const gridEnd = new Date(year, month + 1, offsetToSun);

    let monthExams = 0;
    let monthPretests = 0;
    let rowsHtml = "";
    let iter = new Date(gridStart);
    let weekIdx = 1;

    while (iter <= gridEnd) {
      let wkExams = 0;
      let wkPretests = 0;
      let wkCells = "";

      for (let d = 0; d < 7; d++) {
        const iso = toISO(iter);
        const inMonth = iter.getMonth() === month;
        const dayEvs = eventsByDate.get(iso) || [];
        const exCount = dayEvs.filter((e) => e.type === "exam").length;
        const preCount = dayEvs.filter((e) => e.type === "pretest").length;
        const evOnlyCount = dayEvs.filter((e) => e.type === "event").length;
        const clsCount = dayEvs.filter((e) => e.type === "class").length;

        wkExams += exCount;
        wkPretests += preCount;
        if (inMonth) {
          monthExams += exCount;
          monthPretests += preCount;
        }

        const badges = [];
        if (exCount > 0) badges.push(`<span class="cal-mini-pill cal-mini-exam mono">${exCount} Thi</span>`);
        if (preCount > 0) badges.push(`<span class="cal-mini-pill cal-mini-pretest mono">${preCount} Pre</span>`);
        if (evOnlyCount > 0) badges.push(`<span class="cal-mini-pill cal-mini-event mono">${evOnlyCount} Ev</span>`);
        if (exCount === 0 && preCount === 0 && evOnlyCount === 0 && clsCount > 0) {
          badges.push(`<span class="cal-mini-pill cal-mini-class mono">${clsCount}</span>`);
        }

        // Prioritize showing exams/pretests/events first in cell preview
        const sortedPreview = [...dayEvs].sort((a, b) => {
          const rank = { exam: 0, pretest: 1, event: 2, class: 3 };
          return (rank[a.type] ?? 3) - (rank[b.type] ?? 3);
        });
        const previewLines = sortedPreview
          .slice(0, 2)
          .map(
            (ev) =>
              `<div class="cal-day-preview-line type-${escapeHtml(ev.type)}" title="${escapeHtml(ev.title)}">${escapeHtml(ev.title)}</div>`
          )
          .join("");
        const moreLine =
          sortedPreview.length > 2
            ? `<div style="font-size: 0.68rem; color: var(--text-muted); padding-left: 0.2rem;">+${sortedPreview.length - 2} khác</div>`
            : "";

        const clsList = ["cal-month-day-cell"];
        if (!inMonth) clsList.push("other-month");
        if (iso === today) clsList.push("is-today");
        if (iso === state.scheduleSelectedDate) clsList.push("is-selected");

        wkCells += `
          <td class="${clsList.join(" ")}" data-action="select-cal-day" data-date="${escapeHtml(iso)}">
            <div class="cal-day-top">
              <span class="cal-day-num mono">${iter.getDate()}</span>
              <div class="cal-day-badges">${badges.join("")}</div>
            </div>
            <div class="cal-day-preview">
              ${previewLines}
              ${moreLine}
            </div>
          </td>
        `;

        iter.setDate(iter.getDate() + 1);
      }

      const wkPressure = wkExams + wkPretests;
      const wkCls =
        wkPressure >= 3 || wkExams >= 2
          ? "cal-month-week-cell week-heavy"
          : wkPressure >= 1
          ? "cal-month-week-cell week-busy"
          : "cal-month-week-cell";
      const wkLabel =
        wkPressure > 0
          ? `<div class="mono" style="font-size: 0.72rem; font-weight: 800;">${wkExams > 0 ? `${wkExams} Thi` : ""}${wkExams > 0 && wkPretests > 0 ? "<br>" : ""}${wkPretests > 0 ? `${wkPretests} Pre` : ""}</div>`
          : `<div style="font-size: 0.7rem; color: var(--text-muted);">Nhẹ</div>`;

      rowsHtml += `
        <tr>
          <td class="${wkCls}" title="Mật độ Thi & Pretest của Tuần ${weekIdx}">
            <div style="font-size: 0.68rem; font-weight: 700; color: var(--text-muted); margin-bottom: 0.2rem;">Tuần ${weekIdx}</div>
            ${wkLabel}
          </td>
          ${wkCells}
        </tr>
      `;
      weekIdx++;
    }

    const densityEl = document.getElementById("cal-density-summary");
    if (densityEl) {
      densityEl.innerHTML = `
        <span class="pill pill-rose mono">${monthExams} Thi chính thức</span>
        <span class="pill pill-amber mono">${monthPretests} Pretest</span>
        <span class="cal-legend-item" style="font-size: 0.76rem;">Bấm vào ngày để xem chi tiết</span>
      `;
    }

    const calContainer = document.getElementById("schedule-calendar-container");
    calContainer.innerHTML = `
      <div class="cal-month-wrap">
        <table class="cal-month-table">
          <thead>
            <tr>
              <th>Mật độ</th>
              ${WEEKDAYS_SHORT_MON.map((w) => `<th>${w}</th>`).join("")}
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
    `;

    renderSelectedDayPanel(state.scheduleSelectedDate, eventsByDate);
  }

  function renderScheduleSidebar() {
    const miniEl = document.getElementById("schedule-mini-cal");
    const upEl = document.getElementById("schedule-upcoming-exams");
    const today = getTodayISO();

    if (miniEl) {
      const cursor = parseISO(state.scheduleCursorDate || today);
      const year = cursor.getFullYear();
      const month = cursor.getMonth();
      const firstDay = new Date(year, month, 1);
      const startDow = (firstDay.getDay() + 6) % 7; // Monday = 0
      const gridStart = new Date(year, month, 1 - startDow);

      const typesByDate = new Map();
      state.events.forEach((ev) => {
        if (!typesByDate.has(ev.date)) typesByDate.set(ev.date, new Set());
        typesByDate.get(ev.date).add(ev.type || "class");
      });

      let cellsHtml = "";
      for (let i = 0; i < 42; i++) {
        const d = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i);
        const iso = toISO(d);
        const isOut = d.getMonth() !== month;
        const isToday = iso === today;
        const isSelected = iso === state.scheduleSelectedDate;
        const types = typesByDate.get(iso);
        let dotsHtml = "";
        if (types && types.size > 0) {
          const ordered = ["exam", "pretest", "class", "event"].filter((t) => types.has(t)).slice(0, 3);
          dotsHtml = `<span class="sched-mini-dots">${ordered.map((t) => `<span class="sched-mini-dot ${t}"></span>`).join("")}</span>`;
        } else {
          dotsHtml = `<span class="sched-mini-dots"></span>`;
        }
        cellsHtml += `
          <button type="button" class="sched-mini-day ${isOut ? "is-out" : ""} ${isToday ? "is-today" : ""} ${isSelected ? "is-selected" : ""}" data-mini-date="${iso}" title="${formatDateVN(iso)}">
            <span>${d.getDate()}</span>
            ${dotsHtml}
          </button>
        `;
      }

      miniEl.innerHTML = `
        <div class="sched-mini-head">
          <span class="sched-mini-title">Tháng ${String(month + 1).padStart(2, "0")} / ${year}</span>
          <div class="sched-mini-nav">
            <button type="button" class="sched-mini-btn" data-mini-nav="-1" aria-label="Tháng trước">‹</button>
            <button type="button" class="sched-mini-btn" data-mini-nav="0">Hôm nay</button>
            <button type="button" class="sched-mini-btn" data-mini-nav="1" aria-label="Tháng sau">›</button>
          </div>
        </div>
        <div class="sched-mini-weekdays">
          <span>T2</span><span>T3</span><span>T4</span><span>T5</span><span>T6</span><span>T7</span><span>CN</span>
        </div>
        <div class="sched-mini-grid">${cellsHtml}</div>
      `;
    }

    if (upEl) {
      const exams = state.events
        .filter((ev) => (ev.type === "exam" || ev.type === "pretest") && ev.date >= today)
        .sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start))
        .slice(0, 4);

      const listHtml = exams.length
        ? exams
            .map((ev) => {
              const diff = daysBetween(today, ev.date);
              const badgeCls = ev.type === "exam" ? "pill-rose" : "pill-amber";
              const diffLabel = diff === 0 ? "Hôm nay" : diff === 1 ? "Ngày mai" : `Còn ${diff} ngày`;
              const [, mm, dd] = ev.date.split("-");
              return `
                <button type="button" class="sched-upcoming-item" data-jump-date="${escapeHtml(ev.date)}">
                  <div class="sched-upcoming-info">
                    <div class="sched-upcoming-name">${escapeHtml(ev.title)}</div>
                    <div class="sched-upcoming-sub mono">${dd}/${mm} · ${escapeHtml(ev.start)}</div>
                  </div>
                  <span class="pill ${badgeCls} mono" style="flex-shrink:0;">${diffLabel}</span>
                </button>
              `;
            })
            .join("")
        : `<div class="empty-state" style="padding: 0.65rem 0.25rem; font-size: 0.78rem;">Chưa có lịch thi / pretest sắp tới.</div>`;

      upEl.innerHTML = `
        <div class="sched-upcoming-head">
          <span class="sched-upcoming-eyebrow">Kỳ thi sắp tới</span>
        </div>
        <div class="sched-upcoming-list">${listHtml}</div>
      `;
    }
  }

  function renderSchedule() {
    // View switcher active state
    document.querySelectorAll("[data-sched-view]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-sched-view") === state.scheduleView);
    });

    const upcomingBtn = document.getElementById("sched-toggle-upcoming-btn");
    if (upcomingBtn) {
      upcomingBtn.classList.toggle("active", state.scheduleUpcomingOnly);
      upcomingBtn.setAttribute("aria-pressed", state.scheduleUpcomingOnly ? "true" : "false");
      upcomingBtn.innerHTML = state.scheduleUpcomingOnly
        ? '<span aria-hidden="true">✓</span> Sắp tới'
        : "Sắp tới";
      upcomingBtn.style.display = state.scheduleView === "list" ? "" : "none";
    }

    document.querySelectorAll("[data-sched-filter]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-sched-filter") === state.scheduleFilter);
    });

    const today = getTodayISO();
    const totalBtn = document.getElementById("sched-filter-all-btn");
    if (totalBtn) {
      const baseCount =
        state.scheduleView === "list" && state.scheduleUpcomingOnly
          ? state.events.filter((e) => e.date >= today).length
          : state.events.length;
      totalBtn.textContent = `Tất cả (${baseCount})`;
    }

    const listEl = document.getElementById("schedule-days-container");
    const calBar = document.getElementById("schedule-calendar-bar");
    const calEl = document.getElementById("schedule-calendar-container");
    const selDayEl = document.getElementById("schedule-selected-day-panel");

    if (state.scheduleView === "list") {
      calBar.style.display = "none";
      calEl.style.display = "none";
      selDayEl.style.display = "none";
      listEl.style.display = "block";

      const filtered = getFilteredScheduleEvents(false);

      if (filtered.length === 0) {
        listEl.innerHTML = `<div class="surface-card empty-state">Không có lịch học hoặc lịch thi nào khớp với bộ lọc đang chọn.</div>`;
      } else {
        const byDate = new Map();
        filtered.forEach((ev) => {
          if (!byDate.has(ev.date)) byDate.set(ev.date, []);
          byDate.get(ev.date).push(ev);
        });

        let html = "";
        byDate.forEach((dayEvents, dateISO) => {
          const diff = daysBetween(today, dateISO);
          let countdownHtml = "";
          if (diff === 0) {
            countdownHtml = `<span class="pill pill-brand mono">Hôm nay</span>`;
          } else if (diff === 1) {
            countdownHtml = `<span class="pill pill-amber mono">Ngày mai</span>`;
          } else if (diff > 1) {
            countdownHtml = `<span class="pill pill-neutral mono">Còn ${diff} ngày</span>`;
          } else {
            countdownHtml = `<span class="pill pill-neutral mono" style="opacity: 0.7">Đã qua (${Math.abs(diff)} ngày)</span>`;
          }

          html += `
            <div class="day-group" data-sched-date="${escapeHtml(dateISO)}">
              <div class="day-header">
                <span class="day-title">${formatDateVN(dateISO)}</span>
                ${countdownHtml}
              </div>
              <div class="event-list">${dayEvents.map(renderEventRowHtml).join("")}</div>
            </div>
          `;
        });

        listEl.innerHTML = html;
      }
    } else {
      // Week or Month Calendar Grid
      listEl.style.display = "none";
      calBar.style.display = "flex";
      calEl.style.display = "block";

      const gridEvents = getFilteredScheduleEvents(true);

      const byDate = new Map();
      gridEvents.forEach((ev) => {
        if (!byDate.has(ev.date)) byDate.set(ev.date, []);
        byDate.get(ev.date).push(ev);
      });

      if (state.scheduleView === "week") {
        renderScheduleWeek(byDate);
      } else {
        renderScheduleMonth(byDate);
      }
    }

    renderScheduleSidebar();

    if (!isRenderingAll && typeof renderExamPrep === "function") {
      renderExamPrep();
    }
  }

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

  /* ==========================================================================
     Tab 9: Ôn tập và làm đề (MedHub-style Year & Subject Card Grid)
     ========================================================================== */

  const EXAM_PREP_YEARS = ["Y1", "Y2", "Y3", "Y4", "Y5", "Y6"];
  const EXAM_PREP_CATALOG = {
    Y1: [],
    Y2: [],
    Y3: [
      {
        id: "y3-noi-tiet",
        title: "Nội tiết",
        theme: "amber",
        icon: "thyroid",
        questions: 0,
        exams: 0,
        slides: 0,
        doneCount: 0,
        unit: "câu",
        cta: "Bắt đầu ôn",
        completed: false
      },
      {
        id: "y3-dinh-duong",
        title: "Dinh dưỡng",
        theme: "green",
        icon: "nutrition",
        questions: 0,
        exams: 0,
        slides: 0,
        doneCount: 0,
        unit: "câu",
        cta: "Bắt đầu ôn",
        completed: false
      },
      {
        id: "y3-osce-noi",
        title: "OSCE Nội",
        theme: "teal",
        icon: "heart",
        isOsce: true,
        cases: 0,
        practicedCases: 0,
        stationTurns: 0,
        doneCount: 0,
        totalCount: 0,
        unit: "ca",
        defaultSchedule: { date: "2027-04-01", time: "07:30" },
        cta: "Bắt đầu luyện trạm",
        completed: false
      },
      {
        id: "y3-co-xuong-khop",
        title: "Cơ xương khớp",
        theme: "cyan",
        icon: "orthopedics",
        questions: 59,
        exams: 5,
        slides: 8,
        doneCount: 0,
        unit: "câu",
        cta: "Bắt đầu ôn",
        completed: false
      },
      {
        id: "y3-dich-te",
        title: "Dịch tễ học",
        theme: "blue",
        icon: "epidemiology",
        questions: 0,
        exams: 0,
        slides: 0,
        doneCount: 0,
        unit: "câu",
        cta: "Bắt đầu ôn",
        completed: true
      },
      {
        id: "y3-dan-so",
        title: "Dân số học",
        theme: "orange",
        icon: "population",
        questions: 0,
        exams: 0,
        slides: 0,
        doneCount: 0,
        unit: "câu",
        cta: "Bắt đầu ôn",
        completed: true
      },
      {
        id: "y3-osce-ngoai",
        title: "OSCE Ngoại",
        theme: "rose",
        icon: "surgery",
        isOsce: true,
        cases: 0,
        practicedCases: 0,
        stationTurns: 0,
        doneCount: 0,
        totalCount: 0,
        unit: "ca",
        cta: "Bắt đầu luyện trạm",
        completed: true
      }
    ],
    Y4: [],
    Y5: [],
    Y6: []
  };

  const EXAM_PREP_LESSONS = {
    "y3-noi-tiet": [
      { id: "nt-1", num: 1, title: "Bài 1. Sinh lý – Hormone tăng trưởng (GH)", total: 0, done: 0, correct: 0 },
      { id: "nt-2", num: 2, title: "Bài 2. Sinh lý – Hormone giáp", total: 0, done: 0, correct: 0 },
      { id: "nt-3", num: 3, title: "Bài 3. Sinh lý – Hormone thượng thận", total: 0, done: 0, correct: 0 },
      { id: "nt-4", num: 4, title: "Bài 4. Sinh lý – Hormone tụy nội tiết", total: 0, done: 0, correct: 0 },
      { id: "nt-5", num: 5, title: "Bài 5. Sinh lý – Thăng bằng calci, phospho", total: 0, done: 0, correct: 0 },
      { id: "nt-6", num: 6, title: "Bài 6. CLS – Nguyên lý thăm dò chức năng tuyến nội tiết", total: 0, done: 0, correct: 0 },
      { id: "nt-7", num: 7, title: "Bài 7. CLS – Hình ảnh học tuyến giáp & thượng thận", total: 0, done: 0, correct: 0 },
      { id: "nt-8", num: 8, title: "Bài 8. CLS – Hình ảnh học tuyến yên", total: 0, done: 0, correct: 0 },
      { id: "nt-9", num: 9, title: "Bài 9. SLB – Hội chứng cường giáp, suy giáp", total: 0, done: 0, correct: 0 },
      { id: "nt-10", num: 10, title: "Bài 10. SLB – Hội chứng Cushing", total: 0, done: 0, correct: 0 },
      { id: "nt-11", num: 11, title: "Bài 11. SLB – Suy thượng thận", total: 0, done: 0, correct: 0 },
      { id: "nt-12", num: 12, title: "Bài 12. SLB – Đái tháo đường", total: 0, done: 0, correct: 0 },
      { id: "nt-13", num: 13, title: "Bài 13. Dược lý – Thuốc điều trị rối loạn chức năng tuyến giáp", total: 0, done: 0, correct: 0 },
      { id: "nt-14", num: 14, title: "Bài 14. Dược lý – Thuốc glucocorticoid", total: 0, done: 0, correct: 0 },
      { id: "nt-15", num: 15, title: "Bài 15. Dược lý – Thuốc hạ đường huyết", total: 0, done: 0, correct: 0 },
      { id: "nt-16", num: 16, title: "Phụ lục. Ngoài slide", total: 0, done: 0, correct: 0 }
    ],
    "y3-co-xuong-khop": [
      { id: "cxk-1", num: 1, title: "Bài 1. Chuyển hóa xương", total: 0, done: 0, correct: 0 },
      { id: "cxk-2", num: 2, title: "Bài 2. Chuyển hóa sụn khớp", total: 0, done: 0, correct: 0 },
      { id: "cxk-3", num: 3, title: "Bài 3. Dây chằng: Cơ sinh học và chức năng", total: 0, done: 0, correct: 0 },
      { id: "cxk-4", num: 4, title: "Bài 4. Tiếp cận chấn thương cơ quan vận động", total: 0, done: 0, correct: 0 },
      { id: "cxk-5", num: 5, title: "Bài 5. Tiếp cận đau vùng khớp không do chấn thương", total: 0, done: 0, correct: 0 },
      { id: "cxk-6", num: 6, title: "Bài 6. Nhiễm trùng khớp", total: 0, done: 0, correct: 0 },
      { id: "cxk-7", num: 7, title: "Bài 7. Inflammasome", total: 0, done: 0, correct: 0 },
      { id: "cxk-8", num: 8, title: "Bài 8. Tiếp cận đau vùng thắt lưng", total: 0, done: 0, correct: 0 }
    ]
  };

  const EXAM_PREP_GLANDS = {
    "y3-noi-tiet": [
      { id: "pituitary", name: "Tuyến yên", lessons: [1, 8], lessonLabel: "Bài 1, 8", color: "#34d399" },
      { id: "thyroid", name: "Tuyến giáp", lessons: [2, 7, 9, 13], lessonLabel: "Bài 2, 7, 9, 13", color: "#f59e0b" },
      { id: "parathyroid", name: "Tuyến cận giáp", lessons: [5], lessonLabel: "Bài 5", color: "#fbbf24" },
      { id: "adrenal", name: "Tuyến thượng thận", lessons: [3, 7, 10, 11, 14], lessonLabel: "Bài 3, 7, 10, 11, 14", color: "#38bdf8" },
      { id: "pancreas", name: "Tuyến tụy", lessons: [4, 12, 15], lessonLabel: "Bài 4, 12, 15", color: "#4ade80" }
    ]
  };

  const EXAM_PREP_PREFS_KEY = "mymedjourn_ep_prefs_v1";
  const EXAM_PREP_RULE_CONFIG = {
    shuffleExcludeRegex: /a\s*và\s*b|cả\s*a,\s*b|tất cả đều đúng|không có đáp án nào/i,
    priorityRules: [
      {
        key: "flaggedRule",
        num: 1,
        cls: "is-1",
        title: "Câu đánh dấu",
        options: [
          { value: "priority", label: "Ưu tiên" },
          { value: "must", label: "Bắt buộc lấy trước" },
          { value: "skip", label: "Bỏ qua" }
        ]
      },
      {
        key: "wrongRule",
        num: 2,
        cls: "is-2",
        title: "Câu sai",
        options: [
          { value: "latest_wrong", label: "Đang sai ở lần làm gần nhất" },
          { value: "ever_wrong", label: "Đã từng sai" },
          { value: "multi_wrong", label: "Sai nhiều lần" },
          { value: "skip", label: "Bỏ qua" }
        ]
      },
      {
        key: "unseenRule",
        num: 3,
        cls: "is-3",
        title: "Câu chưa làm",
        options: [
          { value: "unseen", label: "Chưa từng làm" },
          { value: "skip", label: "Bỏ qua" }
        ]
      }
    ]
  };

  let examPrepYear = "Y3";
  let examPrepShowCompleted = false;
  let examPrepActiveSubjectId = null;
  let examPrepMode = "practice"; // "practice" | "anki" | "wrong" | "exam" | "stats"
  let examPrepSource = "by_lesson"; // "by_lesson" | "by_exam" | "like_real"
  let examPrepFilter = "all"; // "all" | "todo" | "doing" | "done"
  let examPrepSearch = "";
  let examPrepSelectedGland = null;
  const examPrepSelectedLessons = new Set();
  const examPrepSelectedDecks = new Set();
  let examPrepQuestionLimit = 0; // 0 = Max (all available)
  let examPrepBuilderCollapsed = false;
  let examPrepStatsSubTab = "overview"; // "overview" | "weak" | "by_exam" | "history"
  let examPrepWeakMetric = "wrong"; // "wrong" | "accuracy" | "turn_acc" | "time"
  let examPrepHistoryFilter = "all"; // "all" | "exam" | "practice"
  const examPrepOpenGroups = { past: true, pretest: true, slide: false, other: true };
  const examPrepOptions = {
    timeLimit: 60,
    shuffleQ: true,
    shuffleA: true,
    prioritizeReview: true,
    onlyPriority: false,
    flaggedRule: "priority",
    wrongRule: "latest_wrong",
    unseenRule: "unseen",
    dailyNewLimit: 20
  };

  const EXAM_PREP_CUSTOM_DATES_KEY = "mymedjourn_ep_exam_dates_v1";
  let examPrepCustomDates = {};
  let examPrepEditingDateSubjectId = null;

  function loadExamPrepPrefs() {
    try {
      const rawDates = localStorage.getItem(EXAM_PREP_CUSTOM_DATES_KEY);
      if (rawDates) {
        const parsed = JSON.parse(rawDates);
        if (parsed && typeof parsed === "object") examPrepCustomDates = parsed;
      }
    } catch (_e) {}
    try {
      const raw = localStorage.getItem(EXAM_PREP_PREFS_KEY);
      if (!raw) return;
      const p = JSON.parse(raw);
      if (typeof p.timeLimit === "number") examPrepOptions.timeLimit = p.timeLimit;
      if (typeof p.shuffleQ === "boolean") examPrepOptions.shuffleQ = p.shuffleQ;
      if (typeof p.shuffleA === "boolean") examPrepOptions.shuffleA = p.shuffleA;
      if (typeof p.prioritizeReview === "boolean") examPrepOptions.prioritizeReview = p.prioritizeReview;
      if (typeof p.onlyPriority === "boolean") examPrepOptions.onlyPriority = p.onlyPriority;
      if (p.flaggedRule) examPrepOptions.flaggedRule = p.flaggedRule;
      if (p.wrongRule) examPrepOptions.wrongRule = p.wrongRule;
      if (p.unseenRule) examPrepOptions.unseenRule = p.unseenRule;
      if (typeof p.dailyNewLimit === "number") examPrepOptions.dailyNewLimit = Math.max(0, Math.min(200, p.dailyNewLimit));
    } catch (_e) {}
  }

  function saveExamPrepPrefs() {
    try {
      localStorage.setItem(EXAM_PREP_PREFS_KEY, JSON.stringify(examPrepOptions));
    } catch (_e) {}
  }

  function saveExamPrepCustomDates(options) {
    try {
      localStorage.setItem(EXAM_PREP_CUSTOM_DATES_KEY, JSON.stringify(examPrepCustomDates));
    } catch (_e) {}
    if (!options || !options.skipAutoPush) {
      epProgress.updatedAt = new Date().toISOString();
      saveExamPrepProgress({ preserveTimestamp: true });
    }
  }

  /* ==========================================================================
     ExamPrep Bank (IndexedDB) + Progress/SRS + ZipReader + Anki TSV Parser
     ========================================================================== */

  const EXAM_PREP_PROGRESS_KEY = "mymedjourn_ep_progress_v1";
  const epBankCache = new Map(); // subjectId -> { mcqs: [], cards: [], updatedAt }
  const epMediaCache = new Map(); // `${subjectId}::${filename}` -> dataUrl
  let epProgress = { qProgress: {}, cProgress: {}, sessions: [], updatedAt: "" };
  let epSyncMeta = {
    lastSyncedAt: "",
    pendingPush: false,
    pendingProgressPush: false,
    pendingBankPush: false,
    lastBackupAt: "",
    sessionsSinceBackup: 0
  };
  let epSyncState = { status: "idle", message: "" };
  let epSyncDebounceTimer = null;
  let epPendingJsonPreview = null; // { raw, stats, filename }
  let epUndoSnapshot = null; // { payload, importedAt }

  function loadEpSyncMeta() {
    try {
      const raw = localStorage.getItem(EP_SYNC_META_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        epSyncMeta.lastSyncedAt = parsed.lastSyncedAt || "";
        epSyncMeta.pendingProgressPush = Boolean(parsed.pendingProgressPush || parsed.pendingPush);
        epSyncMeta.pendingBankPush = Boolean(parsed.pendingBankPush || parsed.pendingPush);
        epSyncMeta.pendingPush = epSyncMeta.pendingProgressPush || epSyncMeta.pendingBankPush;
        epSyncMeta.lastBackupAt = parsed.lastBackupAt || "";
        epSyncMeta.sessionsSinceBackup = Number(parsed.sessionsSinceBackup) || 0;
      }
    } catch (_e) {}
  }

  function saveEpSyncMeta() {
    epSyncMeta.pendingPush = Boolean(epSyncMeta.pendingProgressPush || epSyncMeta.pendingBankPush);
    try {
      localStorage.setItem(EP_SYNC_META_KEY, JSON.stringify(epSyncMeta));
    } catch (_e) {}
  }

  loadEpSyncMeta();

  function loadExamPrepProgress() {
    try {
      const raw = localStorage.getItem(EXAM_PREP_PROGRESS_KEY);
      if (!raw) return;
      const p = JSON.parse(raw);
      if (p && typeof p === "object") {
        epProgress.qProgress = p.qProgress && typeof p.qProgress === "object" ? p.qProgress : {};
        epProgress.cProgress = p.cProgress && typeof p.cProgress === "object" ? p.cProgress : {};
        epProgress.sessions = Array.isArray(p.sessions) ? p.sessions : [];
        epProgress.updatedAt = p.updatedAt || "";
      }
    } catch (_e) {}
  }

  function saveExamPrepProgress(options) {
    const prevSessLen = epProgress.sessions ? epProgress.sessions.length : 0;
    if (!options || !options.preserveTimestamp) {
      epProgress.updatedAt = new Date().toISOString();
    }
    try {
      localStorage.setItem(EXAM_PREP_PROGRESS_KEY, JSON.stringify(epProgress));
    } catch (_e) {}
    if (options && options.addedSession) {
      epSyncMeta.sessionsSinceBackup = (epSyncMeta.sessionsSinceBackup || 0) + 1;
      saveEpSyncMeta();
    } else if (epProgress.sessions && epProgress.sessions.length > prevSessLen) {
      epSyncMeta.sessionsSinceBackup = (epSyncMeta.sessionsSinceBackup || 0) + (epProgress.sessions.length - prevSessLen);
      saveEpSyncMeta();
    }
    if (!options || !options.skipAutoPush) {
      scheduleEpAutoPush((options && options.syncScope) || "progress");
    }
  }

  const ExamPrepBank = {
    dbPromise: null,
    loadPromise: null,
    open() {
      if (this.dbPromise) return this.dbPromise;
      if (typeof indexedDB === "undefined") return Promise.resolve(null);
      this.dbPromise = new Promise((resolve) => {
        const req = indexedDB.open("MyMedJournBankDB", 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains("subjects")) {
            db.createObjectStore("subjects", { keyPath: "subjectId" });
          }
          if (!db.objectStoreNames.contains("media")) {
            db.createObjectStore("media", { keyPath: "key" });
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      });
      return this.dbPromise;
    },
    loadAll() {
      if (this.loadPromise) return this.loadPromise;
      this.loadPromise = (async () => {
        loadExamPrepProgress();
        const db = await this.open();
        if (!db) return;
        await Promise.all([
          new Promise((resolve) => {
            const tx = db.transaction("subjects", "readonly");
            const req = tx.objectStore("subjects").getAll();
            req.onsuccess = () => {
              (req.result || []).forEach((rec) => {
                if (rec && rec.subjectId) {
                  epBankCache.set(rec.subjectId, {
                    subjectId: rec.subjectId,
                    mcqs: Array.isArray(rec.mcqs) ? rec.mcqs : [],
                    cards: Array.isArray(rec.cards) ? rec.cards : [],
                    updatedAt: rec.updatedAt || ""
                  });
                }
              });
              resolve();
            };
            req.onerror = () => resolve();
          }),
          new Promise((resolve) => {
            const tx = db.transaction("media", "readonly");
            const req = tx.objectStore("media").getAll();
            req.onsuccess = () => {
              (req.result || []).forEach((rec) => {
                if (rec && rec.key && rec.dataUrl) {
                  epMediaCache.set(rec.key, rec.dataUrl);
                  const sep = rec.key.indexOf("::");
                  if (sep > 0) {
                    const sid = rec.key.slice(0, sep);
                    const fname = rec.key.slice(sep + 2);
                    epMediaCache.set(`${sid}::${fname.toLowerCase()}`, rec.dataUrl);
                  }
                }
              });
              resolve();
            };
            req.onerror = () => resolve();
          })
        ]);
        const ntStored = epBankCache.get("y3-noi-tiet");
        if (ntStored && Array.isArray(ntStored.mcqs)) {
          const cleaned = ntStored.mcqs.filter((q) => q && !String(q.id || "").startsWith("nt-cls-"));
          if (cleaned.length !== ntStored.mcqs.length) {
            await this.saveSubjectData("y3-noi-tiet", { mcqs: cleaned, cards: ntStored.cards || [] });
          }
        }
        if (typeof updateFooterQuestionsTimestamp === "function") updateFooterQuestionsTimestamp();
        if (typeof renderExamPrep === "function") renderExamPrep();
      })();
      return this.loadPromise;
    },
    getSubjectData(subjectId) {
      const stored = epBankCache.get(subjectId) || { subjectId, mcqs: [], cards: [], updatedAt: "" };
      const builtin = (typeof window !== "undefined" && window.EXAM_PREP_BUILTIN_BANKS && window.EXAM_PREP_BUILTIN_BANKS[subjectId]) || [];
      if (!builtin.length) return stored;
      const builtinIds = new Set(builtin.map((q) => q && q.id).filter(Boolean));
      const seen = new Set();
      const mergedMcqs = [];
      (stored.mcqs || []).forEach((q) => {
        if (q && q.id && !builtinIds.has(q.id) && !seen.has(q.id)) {
          seen.add(q.id);
          mergedMcqs.push(q);
        }
      });
      builtin.forEach((q) => {
        if (q && q.id && !seen.has(q.id)) {
          seen.add(q.id);
          mergedMcqs.push(q);
        }
      });
      return { ...stored, mcqs: mergedMcqs };
    },
    async saveSubjectData(subjectId, data, options) {
      const rec = {
        subjectId,
        mcqs: Array.isArray(data.mcqs) ? data.mcqs : [],
        cards: Array.isArray(data.cards) ? data.cards : [],
        updatedAt: (options && options.updatedAt) || new Date().toISOString()
      };
      epBankCache.set(subjectId, rec);
      if (typeof updateFooterQuestionsTimestamp === "function") updateFooterQuestionsTimestamp();
      const db = await this.open();
      if (db) {
        await new Promise((resolve) => {
          const tx = db.transaction("subjects", "readwrite");
          tx.objectStore("subjects").put(rec);
          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
        });
      }
      if (!options || !options.skipAutoPush) {
        scheduleEpAutoPush("bank");
      }
    },
    async saveMediaBatch(subjectId, entries) {
      if (!entries || !entries.length) return;
      const db = await this.open();
      entries.forEach(({ filename, dataUrl }) => {
        const norm = String(filename || "").trim();
        if (!norm || !dataUrl) return;
        const key = `${subjectId}::${norm}`;
        epMediaCache.set(key, dataUrl);
        epMediaCache.set(`${subjectId}::${norm.toLowerCase()}`, dataUrl);
      });
      if (!db) return;
      return new Promise((resolve) => {
        const tx = db.transaction("media", "readwrite");
        const store = tx.objectStore("media");
        entries.forEach(({ filename, dataUrl }) => {
          const norm = String(filename || "").trim();
          if (!norm || !dataUrl) return;
          store.put({ key: `${subjectId}::${norm}`, subjectId, filename: norm, dataUrl });
        });
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      });
    },
    getMediaUrl(subjectId, filename) {
      if (!filename) return "";
      const clean = String(filename).trim();
      return (
        epMediaCache.get(`${subjectId}::${clean}`) ||
        epMediaCache.get(`${subjectId}::${clean.toLowerCase()}`) ||
        ""
      );
    },
    async clearSubject(subjectId, kind, options) {
      const cur = this.getSubjectData(subjectId);
      const next = {
        mcqs: kind === "mcqs" || kind === "all" ? [] : cur.mcqs,
        cards: kind === "cards" || kind === "all" ? [] : cur.cards
      };
      await this.saveSubjectData(subjectId, next, options);
    },
    async clearAll() {
      epBankCache.clear();
      epMediaCache.clear();
      const db = await this.open();
      if (!db) return;
      await new Promise((resolve) => {
        const tx = db.transaction(["subjects", "media"], "readwrite");
        tx.objectStore("subjects").clear();
        tx.objectStore("media").clear();
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      });
    }
  };

  function getEpLatestBankTimestamp() {
    let latest = epProgress.updatedAt ? Date.parse(epProgress.updatedAt) || 0 : 0;
    epBankCache.forEach((b) => {
      if (b && b.updatedAt) {
        const t = Date.parse(b.updatedAt) || 0;
        if (t > latest) latest = t;
      }
    });
    return latest;
  }

  function buildEpSyncPayload(scopeSubjectId) {
    const devInfo = typeof detectDeviceInfo === "function" ? detectDeviceInfo() : { name: "Thiết bị" };
    const banks = {};
    const media = {};
    const subjectQids = new Set();

    epBankCache.forEach((b, sid) => {
      if (scopeSubjectId && sid !== scopeSubjectId) return;
      if (!b) return;
      const mcqs = Array.isArray(b.mcqs) ? b.mcqs : [];
      const cards = Array.isArray(b.cards) ? b.cards : [];
      if (mcqs.length || cards.length) {
        banks[sid] = { mcqs, cards, updatedAt: b.updatedAt || "" };
        mcqs.forEach((q) => { if (q && q.id) subjectQids.add(q.id); });
        cards.forEach((c) => { if (c && c.id) subjectQids.add(c.id); });
      }
    });

    const seenMediaKeys = new Set();
    epMediaCache.forEach((dataUrl, key) => {
      const sep = key.indexOf("::");
      if (sep <= 0) return;
      const sid = key.slice(0, sep);
      if (scopeSubjectId && sid !== scopeSubjectId) return;
      const lowerKey = key.toLowerCase();
      if (seenMediaKeys.has(lowerKey)) return;
      seenMediaKeys.add(lowerKey);
      media[key] = dataUrl;
    });

    let scopedProgress = epProgress;
    let scopedCustomDates = examPrepCustomDates;
    let scopeTitle = null;
    if (scopeSubjectId) {
      const subj = Object.values(EXAM_PREP_CATALOG).flat().find((s) => s.id === scopeSubjectId);
      scopeTitle = subj ? subj.title : scopeSubjectId;
      const qProgress = {};
      const cProgress = {};
      Object.entries(epProgress.qProgress || {}).forEach(([qid, val]) => {
        if (subjectQids.has(qid) || qid.includes(scopeSubjectId)) qProgress[qid] = val;
      });
      Object.entries(epProgress.cProgress || {}).forEach(([cid, val]) => {
        if (subjectQids.has(cid) || cid.includes(scopeSubjectId)) cProgress[cid] = val;
      });
      const sessions = (epProgress.sessions || []).filter((s) => s && s.subjectId === scopeSubjectId);
      scopedProgress = { qProgress, cProgress, sessions, updatedAt: epProgress.updatedAt || "" };
      scopedCustomDates = examPrepCustomDates[scopeSubjectId] ? { [scopeSubjectId]: examPrepCustomDates[scopeSubjectId] } : {};
    }

    const latestMs = getEpLatestBankTimestamp();
    return {
      app: "MyMedJourn-Tab9",
      version: 1,
      appVersion: APP_VERSION,
      deviceName: devInfo.name || "Thiết bị",
      exportedAt: new Date().toISOString(),
      updatedAt: latestMs ? new Date(latestMs).toISOString() : new Date().toISOString(),
      scopeSubjectId: scopeSubjectId || null,
      scopeSubjectTitle: scopeTitle,
      epProgress: scopedProgress,
      examPrepCustomDates: scopedCustomDates,
      examPrepOptions: scopeSubjectId ? undefined : examPrepOptions,
      banks,
      media
    };
  }

  function summarizeEpBackup(payload) {
    if (!payload || typeof payload !== "object") return null;
    const isValid = payload.app === "MyMedJourn-Tab9" || payload.epProgress || payload.banks;
    if (!isValid) return null;
    const banks = payload.banks && typeof payload.banks === "object" ? payload.banks : {};
    const media = payload.media && typeof payload.media === "object" ? payload.media : {};
    const prog = payload.epProgress && typeof payload.epProgress === "object" ? payload.epProgress : {};
    let subjectCount = 0;
    let mcqCount = 0;
    let cardCount = 0;
    Object.values(banks).forEach((b) => {
      if (!b || typeof b !== "object") return;
      const m = Array.isArray(b.mcqs) ? b.mcqs.length : 0;
      const c = Array.isArray(b.cards) ? b.cards.length : 0;
      if (m + c > 0) subjectCount++;
      mcqCount += m;
      cardCount += c;
    });
    const qProg = prog.qProgress && typeof prog.qProgress === "object" ? prog.qProgress : {};
    const cProg = prog.cProgress && typeof prog.cProgress === "object" ? prog.cProgress : {};
    const sessions = Array.isArray(prog.sessions) ? prog.sessions : [];
    let flaggedCount = 0;
    let noteCount = 0;
    Object.values(qProg).forEach((v) => {
      if (v && v.flagged) flaggedCount++;
      if (v && v.note && String(v.note).trim()) noteCount++;
    });
    Object.values(cProg).forEach((v) => {
      if (v && v.note && String(v.note).trim()) noteCount++;
    });
    return {
      subjectCount,
      mcqCount,
      cardCount,
      mediaCount: Object.keys(media).length,
      sessionCount: sessions.length,
      attemptedCount: Object.keys(qProg).length,
      flaggedCount,
      noteCount,
      exportedAt: payload.exportedAt || payload.updatedAt || "",
      deviceName: payload.deviceName || "Không rõ",
      appVersion: payload.appVersion || "—",
      scopeLabel: payload.scopeSubjectTitle ? `Môn: ${payload.scopeSubjectTitle}` : "Toàn bộ Tab 9"
    };
  }

  async function applyEpPayload(remote, mode, options) {
    if (!remote || typeof remote !== "object") return false;
    await ExamPrepBank.loadAll();
    if (options && options.saveUndo) {
      epUndoSnapshot = {
        payload: buildEpSyncPayload(),
        importedAt: new Date().toISOString()
      };
    }

    const rBanks = remote.banks && typeof remote.banks === "object" ? remote.banks : {};
    const rMedia = remote.media && typeof remote.media === "object" ? remote.media : {};
    const rProg = remote.epProgress && typeof remote.epProgress === "object" ? remote.epProgress : {};
    const rDates = remote.examPrepCustomDates && typeof remote.examPrepCustomDates === "object" ? remote.examPrepCustomDates : {};
    const rOpts = remote.examPrepOptions && typeof remote.examPrepOptions === "object" ? remote.examPrepOptions : null;

    if (mode === "replace") {
      if (remote.scopeSubjectId) {
        const sid = remote.scopeSubjectId;
        const b = rBanks[sid] || { mcqs: [], cards: [] };
        await ExamPrepBank.saveSubjectData(sid, b, { skipAutoPush: true, updatedAt: b.updatedAt });
        const mediaEntries = [];
        Object.entries(rMedia).forEach(([k, dataUrl]) => {
          const sep = k.indexOf("::");
          if (sep > 0 && k.slice(0, sep) === sid) {
            mediaEntries.push({ filename: k.slice(sep + 2), dataUrl });
          }
        });
        if (mediaEntries.length) await ExamPrepBank.saveMediaBatch(sid, mediaEntries);
        Object.assign(epProgress.qProgress, rProg.qProgress || {});
        Object.assign(epProgress.cProgress, rProg.cProgress || {});
        const otherSessions = (epProgress.sessions || []).filter((s) => s && s.subjectId !== sid);
        epProgress.sessions = [...(Array.isArray(rProg.sessions) ? rProg.sessions : []), ...otherSessions]
          .sort((a, b) => (b.startedAtMs || 0) - (a.startedAtMs || 0));
        if (rDates[sid]) examPrepCustomDates[sid] = rDates[sid];
      } else {
        await ExamPrepBank.clearAll();
        for (const [sid, b] of Object.entries(rBanks)) {
          if (b && typeof b === "object") {
            await ExamPrepBank.saveSubjectData(sid, b, { skipAutoPush: true, updatedAt: b.updatedAt });
          }
        }
        const mediaBySid = new Map();
        Object.entries(rMedia).forEach(([k, dataUrl]) => {
          const sep = k.indexOf("::");
          if (sep <= 0 || !dataUrl) return;
          const sid = k.slice(0, sep);
          const filename = k.slice(sep + 2);
          if (!mediaBySid.has(sid)) mediaBySid.set(sid, []);
          mediaBySid.get(sid).push({ filename, dataUrl });
        });
        for (const [sid, entries] of mediaBySid.entries()) {
          await ExamPrepBank.saveMediaBatch(sid, entries);
        }
        epProgress = {
          qProgress: rProg.qProgress && typeof rProg.qProgress === "object" ? { ...rProg.qProgress } : {},
          cProgress: rProg.cProgress && typeof rProg.cProgress === "object" ? { ...rProg.cProgress } : {},
          sessions: Array.isArray(rProg.sessions) ? [...rProg.sessions] : [],
          updatedAt: remote.updatedAt || new Date().toISOString()
        };
        examPrepCustomDates = { ...rDates };
        if (rOpts) {
          Object.assign(examPrepOptions, rOpts);
          saveExamPrepPrefs();
        }
      }
    } else {
      // Smart Merge
      const lq = epProgress.qProgress || (epProgress.qProgress = {});
      Object.entries(rProg.qProgress || {}).forEach(([qid, rv]) => {
        if (!rv || typeof rv !== "object") return;
        const lv = lq[qid];
        if (!lv) {
          lq[qid] = { ...rv };
          return;
        }
        const rt = Date.parse(rv.lastSeenAt || rv.updatedAt || 0) || 0;
        const lt = Date.parse(lv.lastSeenAt || lv.updatedAt || 0) || 0;
        const base = rt > lt ? { ...rv } : { ...lv };
        base.flagged = Boolean(lv.flagged || rv.flagged);
        base.note = (rt >= lt ? (rv.note || lv.note) : (lv.note || rv.note)) || "";
        lq[qid] = base;
      });

      const lc = epProgress.cProgress || (epProgress.cProgress = {});
      Object.entries(rProg.cProgress || {}).forEach(([cid, rv]) => {
        if (!rv || typeof rv !== "object") return;
        const lv = lc[cid];
        if (!lv) {
          lc[cid] = { ...rv };
          return;
        }
        const rt = Date.parse(rv.lastSeenAt || rv.updatedAt || 0) || 0;
        const lt = Date.parse(lv.lastSeenAt || lv.updatedAt || 0) || 0;
        const base = rt > lt ? { ...rv } : { ...lv };
        base.note = (rt >= lt ? (rv.note || lv.note) : (lv.note || rv.note)) || "";
        lc[cid] = base;
      });

      const sessMap = new Map();
      const getSessKey = (s) => (s && s.id) || `${s.subjectId || ""}|${s.mode || ""}|${s.startedAtMs || s.endedAt || ""}|${s.total || 0}`;
      (epProgress.sessions || []).forEach((s) => { if (s) sessMap.set(getSessKey(s), s); });
      (Array.isArray(rProg.sessions) ? rProg.sessions : []).forEach((s) => {
        if (s && !sessMap.has(getSessKey(s))) sessMap.set(getSessKey(s), s);
      });
      epProgress.sessions = Array.from(sessMap.values()).sort((a, b) => (b.startedAtMs || 0) - (a.startedAtMs || 0));

      examPrepCustomDates = { ...examPrepCustomDates, ...rDates };
      if (rOpts && !remote.scopeSubjectId) {
        Object.assign(examPrepOptions, rOpts);
        saveExamPrepPrefs();
      }

      const normStem = (t) => String(t || "").trim().toLowerCase().replace(/\s+/g, " ");
      for (const [sid, rb] of Object.entries(rBanks)) {
        if (!rb || typeof rb !== "object") continue;
        const lb = ExamPrepBank.getSubjectData(sid);
        const mergedMcqs = [...(lb.mcqs || [])];
        const mcqSeen = new Set(mergedMcqs.map((q) => q.id || normStem(q.question)));
        (Array.isArray(rb.mcqs) ? rb.mcqs : []).forEach((q) => {
          const k = q && (q.id || normStem(q.question));
          if (q && k && !mcqSeen.has(k)) {
            mcqSeen.add(k);
            mergedMcqs.push(q);
          }
        });
        const mergedCards = [...(lb.cards || [])];
        const cardSeen = new Set(mergedCards.map((c) => c.id || normStem(c.question)));
        (Array.isArray(rb.cards) ? rb.cards : []).forEach((c) => {
          const k = c && (c.id || normStem(c.question));
          if (c && k && !cardSeen.has(k)) {
            cardSeen.add(k);
            mergedCards.push(c);
          }
        });
        const lTime = lb.updatedAt ? Date.parse(lb.updatedAt) || 0 : 0;
        const rTime = rb.updatedAt ? Date.parse(rb.updatedAt) || 0 : 0;
        const newerAt = new Date(Math.max(lTime, rTime, Date.now())).toISOString();
        await ExamPrepBank.saveSubjectData(sid, { mcqs: mergedMcqs, cards: mergedCards }, { skipAutoPush: true, updatedAt: newerAt });
      }

      const mediaBySid = new Map();
      Object.entries(rMedia).forEach(([k, dataUrl]) => {
        const sep = k.indexOf("::");
        if (sep <= 0 || !dataUrl) return;
        const sid = k.slice(0, sep);
        const filename = k.slice(sep + 2);
        if (!ExamPrepBank.getMediaUrl(sid, filename)) {
          if (!mediaBySid.has(sid)) mediaBySid.set(sid, []);
          mediaBySid.get(sid).push({ filename, dataUrl });
        }
      });
      for (const [sid, entries] of mediaBySid.entries()) {
        await ExamPrepBank.saveMediaBatch(sid, entries);
      }
    }

    saveExamPrepCustomDates({ skipAutoPush: true });
    saveExamPrepProgress({
      skipAutoPush: Boolean(options && options.skipAutoPush),
      preserveTimestamp: Boolean(options && options.preserveTimestamp)
    });
    renderExamPrep();
    return true;
  }

  function uint8ToBase64(bytes) {
    let bin = "";
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
    }
    return btoa(bin);
  }

  function base64ToUint8(b64) {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  async function compressEpJsonString(jsonStr) {
    if (typeof CompressionStream === "undefined" || !jsonStr || jsonStr.length < 512) return jsonStr;
    try {
      const stream = new Blob([jsonStr]).stream().pipeThrough(new CompressionStream("gzip"));
      const buf = await new Response(stream).arrayBuffer();
      const wrapped = JSON.stringify({ __epGzip: 1, data: uint8ToBase64(new Uint8Array(buf)) });
      return wrapped.length < jsonStr.length ? wrapped : jsonStr;
    } catch (_e) {
      return jsonStr;
    }
  }

  async function parseEpJsonFlexible(rawStr) {
    if (!rawStr) return null;
    const parsed = JSON.parse(rawStr);
    if (parsed && typeof parsed === "object" && parsed.__epGzip && typeof parsed.data === "string") {
      if (typeof DecompressionStream === "undefined") {
        throw new Error("Trình duyệt không hỗ trợ giải nén Gzip (DecompressionStream).");
      }
      const bytes = base64ToUint8(parsed.data);
      const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
      const txt = await new Response(stream).text();
      return JSON.parse(txt);
    }
    return parsed;
  }

  function getEpOnlyBankTimestamp() {
    let latest = 0;
    epBankCache.forEach((b) => {
      if (b && b.updatedAt) {
        const t = Date.parse(b.updatedAt) || 0;
        if (t > latest) latest = t;
      }
    });
    return latest;
  }

  function buildEpProgressPayload() {
    const devInfo = typeof detectDeviceInfo === "function" ? detectDeviceInfo() : { name: "Thiết bị" };
    return {
      app: "MyMedJourn-Tab9-Progress",
      version: 1,
      appVersion: APP_VERSION,
      deviceName: devInfo.name || "Thiết bị",
      updatedAt: epProgress.updatedAt || new Date().toISOString(),
      epProgress,
      examPrepCustomDates,
      examPrepOptions
    };
  }

  function buildEpBankPayload() {
    const banks = {};
    const media = {};
    epBankCache.forEach((b, sid) => {
      if (!b) return;
      const mcqs = Array.isArray(b.mcqs) ? b.mcqs : [];
      const cards = Array.isArray(b.cards) ? b.cards : [];
      if (mcqs.length || cards.length) {
        banks[sid] = { mcqs, cards, updatedAt: b.updatedAt || "" };
      }
    });
    const seenMediaKeys = new Set();
    epMediaCache.forEach((dataUrl, key) => {
      const sep = key.indexOf("::");
      if (sep <= 0) return;
      const lowerKey = key.toLowerCase();
      if (seenMediaKeys.has(lowerKey)) return;
      seenMediaKeys.add(lowerKey);
      media[key] = dataUrl;
    });
    const bankMs = getEpOnlyBankTimestamp();
    return {
      app: "MyMedJourn-Tab9-Bank",
      version: 1,
      appVersion: APP_VERSION,
      updatedAt: bankMs ? new Date(bankMs).toISOString() : "",
      banks,
      media
    };
  }

  async function readGistFileJson(fileObj) {
    if (!fileObj) return null;
    let rawContent = fileObj.content || "";
    if (fileObj.truncated && fileObj.raw_url) {
      const res = await fetch(fileObj.raw_url);
      if (res.ok) rawContent = await res.text();
    }
    if (!rawContent) return null;
    return parseEpJsonFlexible(rawContent);
  }

  async function pushEpToGist(silent, scope) {
    const targetScope = scope || "all";
    if (!syncCfg.token || !syncCfg.gistId) {
      if (!silent) showToast("Chưa cấu hình GitHub Token / Gist ID ở mục Đồng bộ Cloud.");
      return false;
    }
    if (!navigator.onLine) {
      if (targetScope === "progress" || targetScope === "all") epSyncMeta.pendingProgressPush = true;
      if (targetScope === "bank" || targetScope === "all") epSyncMeta.pendingBankPush = true;
      saveEpSyncMeta();
      epSyncState = { status: "pending", message: "Đang offline — Tab 9 sẽ tự đồng bộ khi có mạng" };
      return false;
    }
    epSyncState = { status: "syncing", message: "Đang nén & đẩy dữ liệu Tab 9 lên Gist..." };
    try {
      await ExamPrepBank.loadAll();
      const files = {};
      const pushProgress = targetScope === "progress" || targetScope === "all" || epSyncMeta.pendingProgressPush;
      const pushBank = targetScope === "bank" || targetScope === "all" || epSyncMeta.pendingBankPush;

      if (pushProgress) {
        const pContent = await compressEpJsonString(JSON.stringify(buildEpProgressPayload()));
        files[EP_GIST_PROGRESS_FILENAME] = { content: pContent };
      }
      if (pushBank) {
        const bContent = await compressEpJsonString(JSON.stringify(buildEpBankPayload()));
        files[EP_GIST_BANK_FILENAME] = { content: bContent };
      }

      if (Object.keys(files).length > 0) {
        await gistRequest(
          `https://api.github.com/gists/${encodeURIComponent(syncCfg.gistId)}`,
          "PATCH",
          { files }
        );
      }

      if (pushProgress) epSyncMeta.pendingProgressPush = false;
      if (pushBank) epSyncMeta.pendingBankPush = false;
      epSyncMeta.lastSyncedAt = new Date().toISOString();
      saveEpSyncMeta();
      epSyncState = { status: "synced", message: "Đã đồng bộ Tab 9 lên Gist" };
      if (!silent) showToast("Đã nén & đẩy dữ liệu Tab 9 lên Cloud!");
      if (state.activeTab === "exam_prep") renderExamPrep();
      return true;
    } catch (err) {
      if (targetScope === "progress" || targetScope === "all") epSyncMeta.pendingProgressPush = true;
      if (targetScope === "bank" || targetScope === "all") epSyncMeta.pendingBankPush = true;
      saveEpSyncMeta();
      epSyncState = { status: "error", message: `Lỗi đẩy Tab 9: ${err.message}` };
      if (!silent) showToast(`Lỗi đồng bộ Tab 9: ${err.message}`);
      return false;
    }
  }

  function scheduleEpAutoPush(scope) {
    const sc = scope || "progress";
    clearTimeout(epSyncDebounceTimer);
    if (!syncCfg.token || !syncCfg.gistId || !syncCfg.autoSync) return;
    if (sc === "bank") epSyncMeta.pendingBankPush = true;
    else epSyncMeta.pendingProgressPush = true;
    saveEpSyncMeta();
    if (!navigator.onLine) return;
    epSyncDebounceTimer = setTimeout(() => {
      const target = epSyncMeta.pendingBankPush && epSyncMeta.pendingProgressPush
        ? "all"
        : epSyncMeta.pendingBankPush
        ? "bank"
        : "progress";
      pushEpToGist(true, target);
    }, sc === "bank" ? 900 : 1800);
  }

  async function pullEpFromGist(gistObj, silent) {
    if (!syncCfg.token || !syncCfg.gistId || !navigator.onLine) return false;
    try {
      await ExamPrepBank.loadAll();
      const gist = gistObj || (await gistRequest(`https://api.github.com/gists/${encodeURIComponent(syncCfg.gistId)}`, "GET"));
      const files = (gist && gist.files) || {};
      const progFile = files[EP_GIST_PROGRESS_FILENAME];
      const bankFile = files[EP_GIST_BANK_FILENAME];
      const legacyFile = files[EP_GIST_FILENAME];

      if (!progFile && !bankFile && !legacyFile) {
        if (getEpLatestBankTimestamp() > 0 || epBankCache.size > 0) {
          return await pushEpToGist(true, "all");
        }
        return false;
      }

      let pulledAny = false;
      let needPushProgress = epSyncMeta.pendingProgressPush;
      let needPushBank = epSyncMeta.pendingBankPush;

      if (progFile || bankFile) {
        if (bankFile) {
          const remoteBank = await readGistFileJson(bankFile);
          if (remoteBank) {
            const rBankTime = remoteBank.updatedAt ? Date.parse(remoteBank.updatedAt) || 0 : 0;
            const lBankTime = getEpOnlyBankTimestamp();
            const rBankCount = remoteBank.banks ? Object.keys(remoteBank.banks).length : 0;
            if (rBankTime > lBankTime || (epBankCache.size === 0 && rBankCount > 0)) {
              await applyEpPayload({ banks: remoteBank.banks, media: remoteBank.media, updatedAt: remoteBank.updatedAt }, "merge", { skipAutoPush: true, preserveTimestamp: true });
              pulledAny = true;
            } else if (lBankTime > rBankTime) {
              needPushBank = true;
            }
          }
        } else if (epBankCache.size > 0) {
          needPushBank = true;
        }

        if (progFile) {
          const remoteProg = await readGistFileJson(progFile);
          if (remoteProg) {
            const rProgTime = remoteProg.updatedAt ? Date.parse(remoteProg.updatedAt) || 0 : 0;
            const lProgTime = epProgress.updatedAt ? Date.parse(epProgress.updatedAt) || 0 : 0;
            if (rProgTime > lProgTime) {
              await applyEpPayload({ epProgress: remoteProg.epProgress, examPrepCustomDates: remoteProg.examPrepCustomDates, examPrepOptions: remoteProg.examPrepOptions, updatedAt: remoteProg.updatedAt }, "merge", { skipAutoPush: true, preserveTimestamp: true });
              pulledAny = true;
            } else if (lProgTime > rProgTime) {
              needPushProgress = true;
            }
          }
        } else if (epProgress.updatedAt) {
          needPushProgress = true;
        }
      } else if (legacyFile) {
        const remoteEp = await readGistFileJson(legacyFile);
        if (remoteEp) {
          const remoteTime = remoteEp.updatedAt ? Date.parse(remoteEp.updatedAt) || 0 : 0;
          const localTime = getEpLatestBankTimestamp();
          const remoteBankCount = remoteEp.banks ? Object.keys(remoteEp.banks).length : 0;
          if (remoteTime > localTime || (epBankCache.size === 0 && remoteBankCount > 0)) {
            await applyEpPayload(remoteEp, "merge", { skipAutoPush: true, preserveTimestamp: true });
            pulledAny = true;
          } else if (localTime > remoteTime) {
            needPushProgress = true;
            needPushBank = true;
          }
        }
      }

      if (needPushProgress || needPushBank) {
        const scope = needPushProgress && needPushBank ? "all" : needPushBank ? "bank" : "progress";
        await pushEpToGist(silent, scope);
        return true;
      }

      epSyncMeta.lastSyncedAt = new Date().toISOString();
      saveEpSyncMeta();
      epSyncState = { status: "synced", message: pulledAny ? "Đã tải dữ liệu Tab 9 mới nhất từ Gist" : "Tab 9 đã khớp với Cloud" };
      if (!silent) {
        showToast(pulledAny ? "Đã tải bộ câu hỏi & tiến độ Tab 9 từ Cloud!" : "Dữ liệu Tab 9 trên máy đã là bản mới nhất.");
      }
      return true;
    } catch (err) {
      epSyncState = { status: "error", message: `Lỗi tải Tab 9: ${err.message}` };
      if (!silent) showToast(`Không thể tải Tab 9 từ Cloud: ${err.message}`);
      return false;
    }
  }

  async function bytesToDataUrl(bytes, filename) {
    const ext = String(filename || "").split(".").pop().toLowerCase();
    const mimeMap = {
      png: "image/png",
      jpg: "image/jpeg",
      jpeg: "image/jpeg",
      webp: "image/webp",
      gif: "image/gif",
      svg: "image/svg+xml"
    };
    const mime = mimeMap[ext] || "application/octet-stream";
    const blob = new Blob([bytes], { type: mime });
    const origDataUrl = await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () => resolve("");
      reader.readAsDataURL(blob);
    });
    if (!origDataUrl || !["png", "jpg", "jpeg", "webp"].includes(ext) || typeof document === "undefined") {
      return origDataUrl;
    }
    // Auto-resize >1280px and compress to WebP/JPEG if smaller
    try {
      let bmp = null;
      if (typeof createImageBitmap === "function") {
        bmp = await createImageBitmap(blob);
      }
      const w = bmp ? bmp.width : 0;
      const h = bmp ? bmp.height : 0;
      if (w > 0 && h > 0) {
        const maxDim = 1280;
        const scale = Math.max(w, h) > maxDim ? maxDim / Math.max(w, h) : 1;
        const tw = Math.max(1, Math.round(w * scale));
        const th = Math.max(1, Math.round(h * scale));
        const canvas = document.createElement("canvas");
        canvas.width = tw;
        canvas.height = th;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(bmp, 0, 0, tw, th);
          if (typeof bmp.close === "function") bmp.close();
          const webpUrl = canvas.toDataURL("image/webp", 0.82);
          const candidate = webpUrl.startsWith("data:image/webp") ? webpUrl : canvas.toDataURL("image/jpeg", 0.84);
          if (candidate && candidate.length > 0 && candidate.length < origDataUrl.length) {
            return candidate;
          }
        } else if (typeof bmp.close === "function") {
          bmp.close();
        }
      }
    } catch (_e) {}
    return origDataUrl;
  }

  async function readZipArchive(arrayBuffer) {
    const view = new DataView(arrayBuffer);
    const bytes = new Uint8Array(arrayBuffer);
    let eocdOffset = -1;
    const minOffset = Math.max(0, bytes.length - 65557);
    for (let i = bytes.length - 22; i >= minOffset; i--) {
      if (view.getUint32(i, true) === 0x06054b50) {
        eocdOffset = i;
        break;
      }
    }
    if (eocdOffset === -1) throw new Error("File .zip không hợp lệ (không tìm thấy End-of-Central-Directory).");

    const cdCount = view.getUint16(eocdOffset + 10, true);
    const cdOffset = view.getUint32(eocdOffset + 16, true);
    const decoder = new TextDecoder("utf-8");
    const out = [];

    let ptr = cdOffset;
    for (let i = 0; i < cdCount && ptr + 46 <= bytes.length; i++) {
      if (view.getUint32(ptr, true) !== 0x02014b50) break;
      const compression = view.getUint16(ptr + 10, true);
      const compSize = view.getUint32(ptr + 20, true);
      const nameLen = view.getUint16(ptr + 28, true);
      const extraLen = view.getUint16(ptr + 30, true);
      const commentLen = view.getUint16(ptr + 32, true);
      const localHeaderOffset = view.getUint32(ptr + 42, true);
      const name = decoder.decode(bytes.subarray(ptr + 46, ptr + 46 + nameLen));
      ptr += 46 + nameLen + extraLen + commentLen;

      if (name.endsWith("/") || name.startsWith("__MACOSX/")) continue;
      if (localHeaderOffset + 30 > bytes.length || view.getUint32(localHeaderOffset, true) !== 0x04034b50) continue;

      const lhNameLen = view.getUint16(localHeaderOffset + 26, true);
      const lhExtraLen = view.getUint16(localHeaderOffset + 28, true);
      const dataStart = localHeaderOffset + 30 + lhNameLen + lhExtraLen;
      const compBytes = bytes.subarray(dataStart, dataStart + compSize);

      let fileBytes = null;
      if (compression === 0) {
        fileBytes = compBytes;
      } else if (compression === 8 && typeof DecompressionStream !== "undefined") {
        const ds = new DecompressionStream("deflate-raw");
        const writer = ds.writable.getWriter();
        writer.write(compBytes);
        writer.close();
        const ab = await new Response(ds.readable).arrayBuffer();
        fileBytes = new Uint8Array(ab);
      } else {
        continue;
      }

      const basename = name.split("/").pop().split("\\").pop();
      out.push({ name, basename, bytes: fileBytes });
    }
    return out;
  }

  function extractImageFilename(raw) {
    const s = String(raw || "").trim();
    if (!s) return "";
    const m = /<img[^>]+src=["']([^"']+)["']/i.exec(s);
    const target = m ? m[1] : s;
    const base = target.split("/").pop().split("\\").pop().split("?")[0];
    try {
      return decodeURIComponent(base).trim();
    } catch (_e) {
      return base.trim();
    }
  }

  function splitTsvRows(rawText) {
    const text = String(rawText || "").replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
    const rows = [];
    let row = [];
    let cell = "";
    let inQuotes = false;

    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (inQuotes) {
        if (ch === '"') {
          if (text[i + 1] === '"') {
            cell += '"';
            i++;
          } else {
            inQuotes = false;
          }
        } else {
          cell += ch;
        }
      } else if (ch === '"' && cell.length === 0) {
        inQuotes = true;
      } else if (ch === "\t") {
        row.push(cell);
        cell = "";
      } else if (ch === "\n") {
        row.push(cell);
        rows.push(row);
        row = [];
        cell = "";
      } else {
        cell += ch;
      }
    }
    if (cell.length > 0 || row.length > 0) {
      row.push(cell);
      rows.push(row);
    }
    return rows;
  }

  function parseAnkiTsv(rawText, filename) {
    const allRows = splitTsvRows(rawText);
    const headers = {};
    const dataRows = [];

    for (const r of allRows) {
      if (r.length === 1 && !r[0].trim()) continue;
      if (r[0] && r[0].startsWith("#") && r.length === 1) {
        const idx = r[0].indexOf(":");
        if (idx > 0) {
          headers[r[0].slice(1, idx).trim().toLowerCase()] = r[0].slice(idx + 1).trim();
        }
        continue;
      }
      dataRows.push(r);
    }

    if (!dataRows.length) {
      return { noteType: "unknown", mcqs: [], cards: [], filename };
    }

    let columns = headers.columns ? headers.columns.split(",").map((c) => c.trim()) : null;
    if (!columns && dataRows[0]) {
      const firstLower = dataRows[0].map((c) => c.trim().toLowerCase());
      if (firstLower.includes("question") && firstLower.includes("correct_answer")) {
        columns = dataRows.shift().map((c) => c.trim());
      } else if (firstLower.includes("cau hoi") && firstLower.includes("dap an")) {
        columns = dataRows.shift().map((c) => c.trim());
      }
    }

    const noteHeader = (headers.notetype || "").toLowerCase();
    const colCount = columns ? columns.length : dataRows[0].length;
    const isMcq =
      noteHeader.includes("mcq") ||
      (columns && columns.some((c) => c.toLowerCase() === "correct_answer")) ||
      colCount === 12;
    const isCloze =
      !isMcq &&
      (noteHeader.includes("cloze") ||
        (columns && columns.some((c) => c.toLowerCase() === "cau hoi")) ||
        colCount === 10);

    const mcqs = [];
    const cards = [];
    const defaultColsMcq = ["id", "Question", "A", "B", "C", "D", "E", "Correct_answer", "explanation", "image", "source", "my note"];
    const defaultColsCloze = ["id", "Cau hoi", "Dap an", "Clinical_Note", "Image", "Source", "Giai thich", "Co che", "note", "my note"];

    if (isMcq) {
      const cols = columns || defaultColsMcq;
      const idxMap = Object.fromEntries(cols.map((c, i) => [c.toLowerCase(), i]));
      const get = (r, key, fallbackIdx) => String(r[idxMap[key] ?? fallbackIdx] || "").trim();

      dataRows.forEach((r, rowIdx) => {
        const qText = get(r, "question", 1);
        if (!qText) return;
        const id = get(r, "id", 0) || `mcq_${Date.now()}_${rowIdx}`;
        const options = {};
        ["A", "B", "C", "D", "E"].forEach((k, idx) => {
          const val = get(r, k.toLowerCase(), 2 + idx);
          if (val) options[k] = val;
        });
        const corrRaw = get(r, "correct_answer", 7).toUpperCase().replace(/[^A-E]/g, "");
        const source = get(r, "source", 10);
        const imageRaw = get(r, "image", 9);
        mcqs.push({
          id,
          question: qText,
          options,
          correctAnswer: corrRaw || "A",
          explanation: get(r, "explanation", 8),
          imageRaw,
          imageFile: extractImageFilename(imageRaw),
          source,
          myNote: get(r, "my note", 11),
          deckTag: source ? source.split(">")[0].trim() : filename || "Tất cả"
        });
      });
      return { noteType: "MCQ - KIET", mcqs, cards, filename };
    }

    if (isCloze) {
      const cols = columns || defaultColsCloze;
      const idxMap = Object.fromEntries(cols.map((c, i) => [c.toLowerCase(), i]));
      const get = (r, key, fallbackIdx) => String(r[idxMap[key] ?? fallbackIdx] || "").trim();

      dataRows.forEach((r, rowIdx) => {
        const qText = get(r, "cau hoi", 1);
        if (!qText) return;
        const id = get(r, "id", 0) || `cloze_${Date.now()}_${rowIdx}`;
        const source = get(r, "source", 5);
        const imageRaw = get(r, "image", 4);
        cards.push({
          id,
          question: qText,
          answer: get(r, "dap an", 2),
          clinicalNote: get(r, "clinical_note", 3),
          imageRaw,
          imageFile: extractImageFilename(imageRaw),
          source,
          explanation: get(r, "giai thich", 6),
          mechanism: get(r, "co che", 7),
          note: get(r, "note", 8),
          myNote: get(r, "my note", 9),
          deckTag: source ? source.split(">")[0].trim() : filename || "Tất cả"
        });
      });
      return { noteType: "Cloze card - KIET", mcqs, cards, filename };
    }

    // Generic fallback: 2+ columns -> Front/Back Cloze-style card
    dataRows.forEach((r, rowIdx) => {
      if (!r[0] || !r[0].trim()) return;
      cards.push({
        id: `card_${Date.now()}_${rowIdx}`,
        question: r[0].trim(),
        answer: (r[1] || "").trim(),
        clinicalNote: "",
        imageRaw: "",
        imageFile: "",
        source: (r[2] || "").trim(),
        explanation: "",
        mechanism: "",
        note: "",
        myNote: "",
        deckTag: filename || "Tất cả"
      });
    });
    return { noteType: "Thẻ cơ bản", mcqs, cards, filename };
  }

  function getSubjectLiveSummary(subject) {
    const sid = typeof subject === "string" ? subject : subject.id;
    const bank = ExamPrepBank.getSubjectData(sid);
    const mcqs = bank.mcqs || [];
    const cards = bank.cards || [];
    const today = getTodayISO();

    let doneMcq = 0;
    let correctMcq = 0;
    let wrongMcq = 0;
    let flaggedMcq = 0;
    let notedMcq = 0;
    let dueWrongCount = 0;

    mcqs.forEach((q) => {
      const p = epProgress.qProgress[q.id];
      const hasNote = Boolean((p && p.note) || q.myNote);
      if (hasNote) notedMcq++;
      if (p) {
        if (p.attempts > 0) {
          doneMcq++;
          if (p.lastCorrect) correctMcq++;
          else wrongMcq++;
        }
        if (p.flagged) flaggedMcq++;
        if ((!p.lastCorrect && p.attempts > 0) || p.flagged) {
          if (!p.srs || !p.srs.dueDate || p.srs.dueDate <= today) {
            dueWrongCount++;
          }
        }
      }
    });

    const nowMs = Date.now();
    let dueCardsCount = 0;
    cards.forEach((c) => {
      const cp = epProgress.cProgress[c.id];
      if (!cp || !cp.dueAt || cp.dueAt <= nowMs) dueCardsCount++;
    });

    const avgAcc = doneMcq > 0 ? Math.round((correctMcq / doneMcq) * 100) : 0;
    const sourcesSet = new Set(mcqs.map((q) => q.deckTag).filter(Boolean));
    return {
      totalMcq: mcqs.length,
      totalCards: cards.length,
      totalDecks: sourcesSet.size,
      doneMcq,
      correctMcq,
      wrongMcq,
      flaggedMcq,
      notedMcq,
      dueWrongCount,
      dueCardsCount,
      avgAcc
    };
  }

  function resolveMcqLessonNum(q, lessons) {
    if (typeof q.lessonNum === "number" && q.lessonNum > 0) return q.lessonNum;
    if (q.skipLessonMatch || q.lessonNum === 0) return 0;
    const hay = `${q.source || ""} ${q.deckTag || ""} ${q.id || ""}`.toLowerCase();
    for (const l of lessons || []) {
      const m = /bài\s*(\d+)/i.exec(l.title);
      if (m && new RegExp(`bài\\s*0?${m[1]}\\b`, "i").test(hay)) return l.num;
      const shortTitle = l.title.replace(/^Bài\s*\d+\.\s*/i, "").trim().toLowerCase();
      if (shortTitle && shortTitle.length >= 6 && hay.includes(shortTitle)) return l.num;
    }
    return 0;
  }

  function getLessonLiveStats(subject, lesson) {
    const bank = ExamPrepBank.getSubjectData(subject.id);
    const lessons = EXAM_PREP_LESSONS[subject.id] || [];
    const items = (bank.mcqs || []).filter((q) => resolveMcqLessonNum(q, lessons) === lesson.num);
    let done = 0;
    let correct = 0;
    items.forEach((q) => {
      const p = epProgress.qProgress[q.id];
      if (p && p.attempts > 0) {
        done++;
        if (p.lastCorrect) correct++;
      }
    });
    const total = items.length;
    const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
    return { total, done, correct, pct };
  }

  async function assignUnassignedMcqsToLesson(subjectId, lessonNum, onlyUnassigned) {
    const bank = ExamPrepBank.getSubjectData(subjectId);
    const lessons = EXAM_PREP_LESSONS[subjectId] || [];
    const targetNum = Number(lessonNum);
    if (!targetNum) return 0;
    let changed = 0;
    const nextMcqs = (bank.mcqs || []).map((q) => {
      if (q.skipLessonMatch) return q;
      const cur = resolveMcqLessonNum(q, lessons);
      if (!onlyUnassigned || cur === 0) {
        changed++;
        return { ...q, lessonNum: targetNum };
      }
      return q;
    });
    if (changed > 0) {
      await ExamPrepBank.saveSubjectData(subjectId, { mcqs: nextMcqs, cards: bank.cards || [] });
    }
    return changed;
  }

  function getFilteredMcqPool(subject) {
    const bank = ExamPrepBank.getSubjectData(subject.id);
    const lessons = EXAM_PREP_LESSONS[subject.id] || [];
    let pool = bank.mcqs || [];
    if (examPrepSource === "by_lesson" && examPrepSelectedLessons.size > 0) {
      pool = pool.filter((q) => examPrepSelectedLessons.has(resolveMcqLessonNum(q, lessons)));
    } else if (examPrepSource === "by_exam" && examPrepSelectedDecks.size > 0) {
      pool = pool.filter((q) => examPrepSelectedDecks.has(q.deckTag || "Bộ câu hỏi khác"));
    }
    if (examPrepSearch && examPrepSearch.trim()) {
      const q = examPrepSearch.trim().toLowerCase();
      pool = pool.filter((item) => `${item.question} ${item.source} ${item.explanation}`.toLowerCase().includes(q));
    }
    return pool;
  }

  function buildQuizQueue(subject, overridePool) {
    let pool = overridePool ? [...overridePool] : [...getFilteredMcqPool(subject)];
    if (!pool.length) return [];

    const classify = (q) => {
      const p = epProgress.qProgress[q.id];
      const isFlagged = Boolean(p && p.flagged);
      const isLatestWrong = Boolean(p && p.attempts > 0 && !p.lastCorrect);
      const isEverWrong = Boolean(p && p.wrongCount > 0);
      const isMultiWrong = Boolean(p && p.wrongCount >= 2);
      const isUnseen = !p || !p.attempts;

      let flagMatch = false;
      if (examPrepOptions.flaggedRule !== "skip") flagMatch = isFlagged;

      let wrongMatch = false;
      if (examPrepOptions.wrongRule === "latest_wrong") wrongMatch = isLatestWrong;
      else if (examPrepOptions.wrongRule === "ever_wrong") wrongMatch = isEverWrong;
      else if (examPrepOptions.wrongRule === "multi_wrong") wrongMatch = isMultiWrong;

      let unseenMatch = false;
      if (examPrepOptions.unseenRule === "unseen") unseenMatch = isUnseen;

      return { flagMatch, wrongMatch, unseenMatch };
    };

    if (examPrepOptions.prioritizeReview && !overridePool) {
      const tier1 = [];
      const tier2 = [];
      const tier3 = [];
      const rest = [];
      pool.forEach((q) => {
        const c = classify(q);
        if (c.flagMatch) tier1.push(q);
        else if (c.wrongMatch) tier2.push(q);
        else if (c.unseenMatch) tier3.push(q);
        else rest.push(q);
      });
      const shuffleArr = (arr) => {
        if (!examPrepOptions.shuffleQ) return arr;
        for (let i = arr.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
      };
      pool = examPrepOptions.onlyPriority
        ? [...shuffleArr(tier1), ...shuffleArr(tier2), ...shuffleArr(tier3)]
        : [...shuffleArr(tier1), ...shuffleArr(tier2), ...shuffleArr(tier3), ...shuffleArr(rest)];
    } else if (examPrepOptions.shuffleQ) {
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
    }
    if (!overridePool && examPrepQuestionLimit > 0 && pool.length > examPrepQuestionLimit) {
      pool = pool.slice(0, examPrepQuestionLimit);
    }
    return pool;
  }

  function computeExamPrepSelectionStats(subject) {
    const pool = getFilteredMcqPool(subject);
    const poolTotal = pool.length;
    if (!poolTotal) {
      return {
        poolTotal: 0,
        maxAvailable: 0,
        flaggedMatch: 0,
        flaggedTake: 0,
        wrongMatch: 0,
        wrongTake: 0,
        unseenMatch: 0,
        unseenTake: 0,
        selectedCount: 0
      };
    }

    const matchInfo = (q) => {
      const p = epProgress.qProgress[q.id];
      const f = examPrepOptions.flaggedRule !== "skip" && Boolean(p && p.flagged);
      let w = false;
      if (examPrepOptions.wrongRule === "latest_wrong" && p && p.attempts > 0 && !p.lastCorrect) w = true;
      else if (examPrepOptions.wrongRule === "ever_wrong" && p && p.wrongCount > 0) w = true;
      else if (examPrepOptions.wrongRule === "multi_wrong" && p && p.wrongCount >= 2) w = true;
      const u = examPrepOptions.unseenRule === "unseen" && (!p || !p.attempts);
      return { f, w, u };
    };

    let flaggedMatch = 0;
    let wrongMatch = 0;
    let unseenMatch = 0;
    pool.forEach((q) => {
      const m = matchInfo(q);
      if (m.f) flaggedMatch++;
      if (m.w) wrongMatch++;
      if (m.u) unseenMatch++;
    });

    const maxAvailable =
      examPrepOptions.prioritizeReview && examPrepOptions.onlyPriority
        ? pool.filter((q) => {
            const m = matchInfo(q);
            return m.f || m.w || m.u;
          }).length
        : poolTotal;

    const queue = buildQuizQueue(subject, null);
    let flaggedTake = 0;
    let wrongTake = 0;
    let unseenTake = 0;
    queue.forEach((q) => {
      const m = matchInfo(q);
      if (m.f) flaggedTake++;
      else if (m.w) wrongTake++;
      else if (m.u) unseenTake++;
    });

    return {
      poolTotal,
      maxAvailable,
      flaggedMatch,
      flaggedTake,
      wrongMatch,
      wrongTake,
      unseenMatch,
      unseenTake,
      selectedCount: queue.length
    };
  }

  const SUBJECT_EMBLEMS = {
    thyroid: `<svg viewBox="0 0 32 32" width="28" height="28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="16" cy="5.5" r="2.2" fill="currentColor" fill-opacity="0.35" stroke="currentColor" stroke-width="1.3"/>
      <path d="M16 7.8v19.5" stroke="currentColor" stroke-opacity="0.45" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M14.2 10.5h3.6M14.2 22.5h3.6M14.2 25.5h3.6" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.2" stroke-linecap="round"/>
      <path d="M12.2 11.2c-3.4 0-6.2 3.1-6.2 7.2 0 4.1 2.7 7.1 6.1 7.1 2 0 3.1-1.3 3.9-2.9.8 1.6 1.9 2.9 3.9 2.9 3.4 0 6.1-3 6.1-7.1 0-4.1-2.8-7.2-6.2-7.2-2 0-3.1 1.4-3.8 2.8-.7-1.4-1.8-2.8-3.8-2.8z" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>
      <circle cx="16" cy="5.5" r="4.5" stroke="currentColor" stroke-opacity="0.3" stroke-width="1" stroke-dasharray="2 2"/>
    </svg>`,
    nutrition: `<svg viewBox="0 0 32 32" width="28" height="28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M16 9.5c2.2-3.4 5.5-4.3 7.8-4-.2 2.4-1.5 5-5.3 5.2" fill="currentColor" fill-opacity="0.32" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M16 11.2c-1.8-1.1-4.3-.9-6.2.6-2.5 2-3.4 6-1.9 9.7 1.3 3.2 4 5.4 6.4 5.4 1.1 0 1.4-.5 1.7-.5s.6.5 1.7.5c2.4 0 5.1-2.2 6.4-5.4 1.5-3.7.6-7.7-1.9-9.7-1.9-1.5-4.4-1.7-6.2-.6z" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>
      <circle cx="16" cy="18.5" r="3.4" stroke="currentColor" stroke-opacity="0.75" stroke-width="1.2"/>
      <circle cx="16" cy="15.1" r="1.1" fill="currentColor"/>
      <circle cx="19" cy="20.2" r="1.1" fill="currentColor"/>
      <circle cx="13" cy="20.2" r="1.1" fill="currentColor"/>
    </svg>`,
    heart: `<svg viewBox="0 0 32 32" width="28" height="28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M7.5 6.5v5.8a4.5 4.5 0 0 0 9 0V6.5" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.4" stroke-linecap="round"/>
      <path d="M16 26.8s-8.8-5.3-8.8-11.8a5 5 0 0 1 8.8-3.2A5 5 0 0 1 24.8 15c0 6.5-8.8 11.8-8.8 11.8z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M8.8 16.8h3.4l1.4-3.4 2.1 6.2 1.8-4.1 1.2 1.3h4.5" stroke="#ffffff" stroke-opacity="0.92" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,
    epidemiology: `<svg viewBox="0 0 32 32" width="28" height="28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="14" cy="16" r="6.2" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.6"/>
      <path d="M14 5.5v4.3M14 22.2v4.3M3.5 16h4.3M20.2 16h4.3M6.7 8.7l3 3M18.3 20.3l3 3M21.3 8.7l-3 3M9.7 20.3l-3 3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
      <circle cx="14" cy="5.2" r="1.4" fill="currentColor"/>
      <circle cx="25.5" cy="9.5" r="2" fill="currentColor" fill-opacity="0.4" stroke="currentColor" stroke-width="1.2"/>
      <circle cx="26.5" cy="21" r="1.8" fill="currentColor" fill-opacity="0.4" stroke="currentColor" stroke-width="1.2"/>
      <path d="M19.5 13l4.2-2.5M19.8 18.2l5 2.1" stroke="currentColor" stroke-opacity="0.7" stroke-width="1.2" stroke-dasharray="2 2"/>
    </svg>`,
    population: `<svg viewBox="0 0 32 32" width="28" height="28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="6" y="21" width="20" height="3.2" rx="1.6" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.1"/>
      <rect x="8.5" y="16.5" width="15" height="3.2" rx="1.6" fill="currentColor" fill-opacity="0.3" stroke="currentColor" stroke-opacity="0.65" stroke-width="1.1"/>
      <rect x="11.5" y="12" width="9" height="3.2" rx="1.6" fill="currentColor" fill-opacity="0.38" stroke="currentColor" stroke-opacity="0.75" stroke-width="1.1"/>
      <circle cx="16" cy="7.2" r="2.6" fill="currentColor" fill-opacity="0.35" stroke="currentColor" stroke-width="1.4"/>
      <circle cx="9.2" cy="10.2" r="2" stroke="currentColor" stroke-opacity="0.8" stroke-width="1.3"/>
      <circle cx="22.8" cy="10.2" r="2" stroke="currentColor" stroke-opacity="0.8" stroke-width="1.3"/>
    </svg>`,
    surgery: `<svg viewBox="0 0 32 32" width="28" height="28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M7.5 24.5l11.2-11.2 4.6-6.3c.5-.7 1.5-.6 1.8.2.3.8.1 1.8-.6 2.5l-4.2 4.2-9.6 9.6-3.2 1z" fill="currentColor" fill-opacity="0.25" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M9.5 9.5l12 12M19 22.5a2.3 2.3 0 1 0 3.3 3.3 2.3 2.3 0 0 0-3.3-3.3z" stroke="currentColor" stroke-opacity="0.85" stroke-width="1.4" stroke-linecap="round"/>
      <path d="M12 20l2.5 2.5M14.5 17.5l2.5 2.5" stroke="#ffffff" stroke-opacity="0.75" stroke-width="1.2" stroke-linecap="round"/>
    </svg>`,
    orthopedics: `<svg viewBox="0 0 32 32" width="28" height="28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M11.2 6.8a2.6 2.6 0 0 1 4.4 1.6 2.6 2.6 0 0 1 4.5-1.4c1.3 1.3 1 3.4-.5 4.4l-1.4 1v7.2l1.4 1c1.5 1 1.8 3.1.5 4.4a2.6 2.6 0 0 1-4.5-1.4 2.6 2.6 0 0 1-4.4 1.6c-1.4-1.2-1.2-3.4.3-4.5l1.3-.9v-7.6l-1.3-.9c-1.5-1.1-1.7-3.3-.3-4.5z" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>
      <circle cx="16" cy="16" r="2.1" fill="#ffffff" fill-opacity="0.85"/>
    </svg>`,
    cardiology: `<svg viewBox="0 0 32 32" width="28" height="28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M16 26.5s-8.5-5.2-8.5-11.5a5 5 0 0 1 8.5-3.2A5 5 0 0 1 24.5 15c0 6.3-8.5 11.5-8.5 11.5z" fill="currentColor" fill-opacity="0.25" stroke="currentColor" stroke-width="1.6"/>
      <path d="M9 16.5h3.5l1.5-3.5 2 6 1.8-4 1.2 1.5H23" stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,
    neurology: `<svg viewBox="0 0 32 32" width="28" height="28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M16 7c-4.5 0-8 3.2-8 7.5 0 2.5 1.2 4.7 3 6.1V25h10v-4.4c1.8-1.4 3-3.6 3-6.1C24 10.2 20.5 7 16 7z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.5"/>
      <path d="M16 7v14M11.5 12.5c1.5 0 2.5 1 2.5 2.5M20.5 12.5c-1.5 0-2.5 1-2.5 2.5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
    </svg>`,
    pediatrics: `<svg viewBox="0 0 32 32" width="28" height="28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="16" cy="11" r="4.5" fill="currentColor" fill-opacity="0.25" stroke="currentColor" stroke-width="1.5"/>
      <path d="M9 24.5c0-3.9 3.1-7 7-7s7 3.1 7 7" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
    </svg>`,
    obstetrics: `<svg viewBox="0 0 32 32" width="28" height="28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="16" cy="15" r="7.5" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.5"/>
      <circle cx="16" cy="15" r="3" stroke="#fff" stroke-opacity="0.8" stroke-width="1.4"/>
    </svg>`,
    pharmacology: `<svg viewBox="0 0 32 32" width="28" height="28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="8" y="11" width="16" height="10" rx="5" transform="rotate(-35 16 16)" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.6"/>
      <path d="M13 12l6 8" stroke="currentColor" stroke-width="1.4"/>
    </svg>`,
    anatomy: `<svg viewBox="0 0 32 32" width="28" height="28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M11 7a2.5 2.5 0 1 1 5 0v18a2.5 2.5 0 1 1-5 0V7z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.5"/>
      <path d="M16 11h6M16 16h6M16 21h6" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
    </svg>`,
    physiology: `<svg viewBox="0 0 32 32" width="28" height="28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M5 17h4.5l2.5-7 3.5 12 3-8 2 3H27" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,
    stethoscope: `<svg viewBox="0 0 32 32" width="28" height="28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M8 6.5v6.2a5.2 5.2 0 0 0 10.4 0V6.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M13.2 17.9V20a5.8 5.8 0 0 0 11.6 0v-4.2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
      <circle cx="24.8" cy="13.5" r="2.4" fill="currentColor" fill-opacity="0.3" stroke="currentColor" stroke-width="1.5"/>
    </svg>`
  };

  function getExamPrepIconSvg(type) {
    return SUBJECT_EMBLEMS[type] || SUBJECT_EMBLEMS.stethoscope;
  }

  function normalizeExamMatchText(str) {
    return String(str || "")
      .toLowerCase()
      .replace(/[đĐ]/g, "d")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function stripExamAffixes(normStr) {
    return String(normStr || "")
      .replace(/\b(thi\s+cuoi\s+ky|thi\s+giua\s+ky|thi\s+ket\s+thuc|thi\s+chinh\s+thuc|thi\s+hoc\s+phan|thi|pretest)\b/g, " ")
      .replace(/\b(lt|th|ls|osce|he)\b/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function isExamScheduleEvent(ev) {
    if (!ev || !ev.date) return false;
    if (ev.type === "exam" || ev.type === "pretest") return true;
    const normTitle = normalizeExamMatchText(ev.title);
    return /\b(thi\s+chinh\s+thuc|thi\s+cuoi\s+ky|thi\s+giua\s+ky|thi\s+ket\s+thuc|pretest)\b/.test(normTitle);
  }

  function buildEventTimestampISO(ev) {
    if (!ev || !ev.date || !/^\d{4}-\d{2}-\d{2}$/.test(ev.date)) return "";
    const timeStr = ev.start && /^\d{2}:\d{2}/.test(ev.start) ? ev.start.slice(0, 5) : "00:00";
    return `${ev.date}T${timeStr}:00+07:00`;
  }

  function findExamEventForSubject(subject, events) {
    if (!subject || !Array.isArray(events) || !events.length) return null;
    const candidates = events.filter(isExamScheduleEvent);
    if (!candidates.length) return null;

    // Priority 1: Explicit ID link
    const idMatches = candidates.filter(
      (ev) => (ev.subjectId && ev.subjectId === subject.id) || (ev.courseId && ev.courseId === subject.id)
    );

    let ranked = [];
    if (idMatches.length > 0) {
      ranked = idMatches.map((ev) => ({ ev, score: 200 }));
    } else {
      const names = [subject.title, ...(Array.isArray(subject.aliases) ? subject.aliases : [])]
        .map((n) => {
          const norm = normalizeExamMatchText(n);
          return subject.isOsce ? norm : stripExamAffixes(norm) || norm;
        })
        .filter((n) => n.length >= 2);
      if (!names.length) return null;

      candidates.forEach((ev) => {
        const rawNorm = normalizeExamMatchText(ev.title);
        const stripped = stripExamAffixes(rawNorm);
        let bestScore = 0;

        names.forEach((name) => {
          const esc = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
          const boundaryRe = new RegExp(`(^|\\s)${esc}(\\s|$)`);
          if (stripped === name) {
            bestScore = Math.max(bestScore, 100);
          } else if (boundaryRe.test(stripped)) {
            let s = 60;
            if (/\b(thcsn|thuc hanh|giai phau|atcs)\b/.test(rawNorm) && !/\b(thcsn|thuc hanh|giai phau|atcs)\b/.test(name)) {
              s -= 30;
            }
            bestScore = Math.max(bestScore, s);
          } else if (boundaryRe.test(rawNorm)) {
            bestScore = Math.max(bestScore, 40);
          }
        });

        if (bestScore > 0) {
          if (ev.type === "exam") bestScore += 15;
          ranked.push({ ev, score: bestScore });
        }
      });
    }

    if (!ranked.length) return null;
    const maxScore = Math.max(...ranked.map((r) => r.score));
    const topMatches = ranked.filter((r) => r.score === maxScore).map((r) => r.ev);

    const nowMs = Date.now();
    const withTime = topMatches
      .map((ev) => {
        const iso = buildEventTimestampISO(ev);
        const ms = parseExamTimestamp(iso);
        return Number.isFinite(ms) ? { ev, iso, ms } : null;
      })
      .filter(Boolean);
    if (!withTime.length) return null;

    const upcoming = withTime.filter((x) => x.ms > nowMs).sort((a, b) => a.ms - b.ms);
    if (upcoming.length > 0) return upcoming[0];

    const past = withTime.filter((x) => x.ms <= nowMs).sort((a, b) => b.ms - a.ms);
    return past[0] || null;
  }

  function resolveSubjectSchedule(subject) {
    if (!subject) {
      return { matched: null, date: "", time: "", examDateTime: "", examDateLabel: "", countdown: null, isCompleted: false, isCustom: false };
    }
    const custom = examPrepCustomDates[subject.id];
    if (custom && custom.date && /^\d{4}-\d{2}-\d{2}$/.test(custom.date)) {
      const timeStr = custom.time && /^\d{2}:\d{2}$/.test(custom.time) ? custom.time : "00:00";
      const iso = `${custom.date}T${timeStr}:00+07:00`;
      const countdown = getExamCountdown(iso);
      return {
        matched: null,
        date: custom.date,
        time: custom.time || "",
        examDateTime: iso,
        examDateLabel: `${formatDateVN(custom.date)}${custom.time ? ` · ${custom.time}` : ""}`,
        countdown,
        isCompleted: Boolean(countdown && countdown.isDone),
        isCustom: true
      };
    }

    const matched = findExamEventForSubject(subject, state.events || []);
    if (matched) {
      const { ev, iso } = matched;
      const countdown = getExamCountdown(iso);
      return {
        matched: ev,
        date: ev.date,
        time: ev.start || "",
        examDateTime: iso,
        examDateLabel: `${formatDateVN(ev.date)}${ev.start ? ` · ${ev.start}` : ""}`,
        countdown,
        isCompleted: Boolean(subject.completed || (countdown && countdown.isDone)),
        isCustom: false
      };
    }

    if (subject.defaultSchedule && subject.defaultSchedule.date) {
      const d = subject.defaultSchedule;
      const timeStr = d.time && /^\d{2}:\d{2}$/.test(d.time) ? d.time : "00:00";
      const iso = `${d.date}T${timeStr}:00+07:00`;
      const countdown = getExamCountdown(iso);
      return {
        matched: null,
        date: d.date,
        time: d.time || "",
        examDateTime: iso,
        examDateLabel: `${formatDateVN(d.date)}${d.time ? ` · ${d.time}` : ""}`,
        countdown,
        isCompleted: Boolean(subject.completed || (countdown && countdown.isDone)),
        isCustom: false
      };
    }

    return {
      matched: null,
      date: "",
      time: "",
      examDateTime: "",
      examDateLabel: "",
      countdown: null,
      isCompleted: Boolean(subject.completed),
      isCustom: false
    };
  }

  function parseExamTimestamp(examDateTime) {
    if (!examDateTime || typeof examDateTime !== "string") return NaN;
    const raw = examDateTime.trim();
    if (!raw) return NaN;
    let normalized = raw;
    if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
      normalized = `${raw}T00:00:00+07:00`;
    } else if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(raw)) {
      normalized = `${raw}+07:00`;
    }
    const ms = Date.parse(normalized);
    return Number.isFinite(ms) ? ms : NaN;
  }

  function getExamCountdown(examDateTime, prepStartDate) {
    const targetMs = parseExamTimestamp(examDateTime);
    if (!Number.isFinite(targetMs)) return null;
    const nowMs = Date.now();
    const diffMs = targetMs - nowMs;

    let pct = 0;
    const startMs = parseExamTimestamp(prepStartDate);
    if (Number.isFinite(startMs) && targetMs > startMs) {
      pct = Math.max(0, Math.min(100, Math.round(((nowMs - startMs) / (targetMs - startMs)) * 100)));
    }

    if (diffMs <= 0) {
      return { label: "✓ Đã thi xong", tier: "is-done", isDone: true, pct: 100, needsSecondTick: false };
    }
    const days = Math.floor(diffMs / 86400000);
    const hours = Math.floor((diffMs % 86400000) / 3600000);
    const minutes = Math.floor((diffMs % 3600000) / 60000);
    const seconds = Math.floor((diffMs % 60000) / 1000);
    const pad2 = (n) => String(n).padStart(2, "0");

    if (diffMs < 86400000) {
      return {
        label: `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`,
        tier: "is-final",
        isDone: false,
        pct,
        needsSecondTick: true
      };
    }
    if (days <= 7) {
      return {
        label: `${days} ngày ${hours}g ${minutes}p`,
        tier: "is-urgent",
        isDone: false,
        pct,
        needsSecondTick: false
      };
    }
    return {
      label: `${days} ngày ${hours} giờ`,
      tier: "is-normal",
      isDone: false,
      pct,
      needsSecondTick: false
    };
  }
  const formatLiveCountdown = getExamCountdown;

  const ExamCountdownEngine = {
    timerId: null,
    currentIntervalMs: 0,
    stop() {
      if (this.timerId) {
        clearInterval(this.timerId);
        this.timerId = null;
      }
      this.currentIntervalMs = 0;
    },
    tick() {
      const nodes = document.querySelectorAll("[data-ep-countdown]");
      if (!nodes.length) {
        this.stop();
        return;
      }
      let wantSecondTick = false;
      let hasActive = false;
      let overviewExpired = false;
      nodes.forEach((el) => {
        const dt = el.getAttribute("data-ep-countdown");
        const start = el.getAttribute("data-ep-start") || "";
        const info = getExamCountdown(dt, start);
        if (!info) return;
        if (info.isDone && el.closest("#overview-upcoming-exams")) {
          overviewExpired = true;
        }
        if (!info.isDone) hasActive = true;
        if (info.needsSecondTick) wantSecondTick = true;
        const textEl = el.querySelector(".ep-cd-text");
        if (textEl && textEl.textContent !== info.label) {
          textEl.textContent = info.label;
        }
        el.classList.remove("is-normal", "is-urgent", "is-final", "is-done");
        el.classList.add(info.tier);
        const barEl = el.parentElement && el.parentElement.querySelector(".ep-countdown-track > span");
        if (barEl) barEl.style.width = `${info.pct}%`;
      });
      if (overviewExpired) {
        renderOverview(computeMetrics());
        return;
      }
      if (!hasActive) {
        this.stop();
        return;
      }
      const desiredMs = wantSecondTick ? 1000 : 60000;
      if (this.currentIntervalMs !== desiredMs) {
        this.start(desiredMs);
      }
    },
    start(intervalMs) {
      const ms = intervalMs || 60000;
      if (this.timerId) clearInterval(this.timerId);
      this.currentIntervalMs = ms;
      this.timerId = setInterval(() => {
        if (document.hidden) return;
        this.tick();
      }, ms);
    }
  };

  function renderExamPrepCard(item) {
    const live = getSubjectLiveSummary(item);
    const total = item.isOsce ? item.totalCount || item.cases : live.totalMcq || item.questions || 0;
    const done = item.isOsce ? item.doneCount || 0 : live.doneMcq;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    const circumference = 106.8;
    const offset = circumference - (circumference * Math.min(100, pct)) / 100;

    const metaText = item.isOsce
      ? `<strong>${item.cases}</strong> ca &nbsp;<strong>${item.practicedCases}</strong> ca đã luyện<br/><strong>${item.stationTurns}</strong> lượt trạm`
      : `<strong>${live.totalMcq}</strong> câu hỏi &nbsp;<strong>${item.exams || 0}</strong> đề &nbsp;<strong>${live.totalCards}</strong> thẻ Anki`;

    const sched = resolveSubjectSchedule(item);
    const cd = !item.completed ? sched.countdown : null;
    const isCompleted = sched.isCompleted;
    const leftMidHtml = isCompleted
      ? `<span class="exam-prep-done-pill">✓ Đã thi xong</span>
         ${sched.examDateLabel ? `<div class="exam-prep-exam-date">${escapeHtml(sched.examDateLabel)}</div>` : ""}`
      : cd
        ? `<span class="exam-prep-countdown-pill ${cd.tier} mono" data-ep-countdown="${escapeHtml(sched.examDateTime)}">
             <span class="ep-cd-dot" aria-hidden="true"></span>
             <span class="ep-cd-text">${escapeHtml(cd.label)}</span>
           </span>
           ${sched.examDateLabel ? `<div class="exam-prep-exam-date">${escapeHtml(sched.examDateLabel)}</div>` : ""}`
        : `<span class="exam-prep-countdown-pill is-normal" style="opacity:0.72;">Chưa có lịch thi</span>`;

    const isPrimaryCta = !isCompleted && pct > 0;

    return `
      <article class="exam-prep-card" data-theme="${escapeHtml(item.theme || "blue")}">
        <div class="exam-prep-card-top">
          <div class="exam-prep-card-head">
            <div class="exam-prep-icon">${getExamPrepIconSvg(item.icon)}</div>
            <div>
              <h3 class="exam-prep-title">${escapeHtml(item.title)}</h3>
              <div class="exam-prep-meta">${metaText}</div>
            </div>
          </div>
          <div class="exam-prep-ring" aria-label="Tiến độ ${pct}%">
            <svg viewBox="0 0 40 40">
              <circle class="exam-prep-ring-bg" cx="20" cy="20" r="17"></circle>
              <circle class="exam-prep-ring-fg" cx="20" cy="20" r="17" stroke-dasharray="${circumference}" stroke-dashoffset="${offset.toFixed(1)}"></circle>
            </svg>
            <div class="exam-prep-ring-val">${pct}%</div>
          </div>
        </div>

        <div class="exam-prep-card-mid">
          <div>${leftMidHtml}</div>
          <div class="exam-prep-progress-text">
            <div class="exam-prep-progress-label">Đã làm</div>
            <div class="exam-prep-progress-num mono">${done}/${total} ${escapeHtml(item.unit || "câu")}</div>
          </div>
        </div>

        <button type="button" class="exam-prep-cta ${isPrimaryCta ? "primary" : ""}" data-ep-open="${escapeHtml(item.id)}">
          <span>${escapeHtml(item.cta || "Bắt đầu ôn")}</span>
          <span class="exam-prep-cta-arrow">→</span>
        </button>
      </article>
    `;
  }

  function renderEndocrineMapSvg(selectedGland) {
    const hl = (id) => (selectedGland === id ? "is-selected" : "");
    // Unified 185x270 viewBox: right-hand 5 rows sit at y = 27, 81, 135, 189, 243 (10%, 30%, 50%, 70%, 90%)
    return `
      <svg class="ep-gland-svg" viewBox="0 0 185 270" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Bản đồ các tuyến nội tiết">
        <g pointer-events="none">
          <!-- Human head, neck & torso silhouette -->
          <path d="M90 16c21 0 35 16 35 36 0 14-7 26-17 31v13c18 6 38 19 44 45l9 58c2 11-5 20-16 20H35c-11 0-18-9-16-20l9-58c6-26 26-39 44-45V83c-10-5-17-17-17-31 0-20 14-36 35-36z" stroke="rgba(148,163,184,0.34)" stroke-width="1.5" fill="rgba(15,23,42,0.22)"/>
          <!-- Subtle kidney anatomical landmarks -->
          <path d="M62 162c0-7 5-12 10-12 5 0 9 5 9 13 0 9-4 17-9 17-6 0-10-6-10-18z" stroke="rgba(148,163,184,0.22)" stroke-width="1.1" fill="rgba(148,163,184,0.06)"/>
          <path d="M118 162c0-7-5-12-10-12-5 0-9 5-9 13 0 9 4 17 9 17 6 0 10-6 10-18z" stroke="rgba(148,163,184,0.22)" stroke-width="1.1" fill="rgba(148,163,184,0.06)"/>
        </g>

        <!-- 1. Tuyến yên (Pituitary: base of brain / sella turcica) -> y = 27 -->
        <g class="ep-gland-node ${hl("pituitary")}" data-ep-gland="pituitary" tabindex="0" role="button" aria-label="Tuyến yên: Bài 1, 8">
          <circle cx="90" cy="50" r="8" fill="rgba(52,211,153,0.14)"/>
          <ellipse cx="90" cy="50" rx="5.2" ry="4.2" fill="rgba(52,211,153,0.45)" stroke="#34d399" stroke-width="1.5"/>
          <polyline class="ep-gland-line" points="95,50 132,50 148,27 185,27" stroke="#34d399"/>
          <circle class="ep-gland-anchor" cx="95" cy="50" r="2.5" fill="#34d399"/>
        </g>

        <!-- 2. Tuyến giáp (Thyroid: butterfly bilobed in lower neck) -> y = 81 -->
        <g class="ep-gland-node ${hl("thyroid")}" data-ep-gland="thyroid" tabindex="0" role="button" aria-label="Tuyến giáp: Bài 2, 7, 9, 13">
          <path d="M77 95c-5 0-9 5-9 11s4 11 9 11c3 0 6-2 8-5h10c2 3 5 5 8 5 5 0 9-5 9-11s-4-11-9-11c-3 0-6 2-8 5H85c-2-3-5-5-8-5z" fill="rgba(245,158,11,0.3)" stroke="#f59e0b" stroke-width="1.5"/>
          <polyline class="ep-gland-line" points="112,102 138,102 152,81 185,81" stroke="#f59e0b"/>
          <circle class="ep-gland-anchor" cx="112" cy="102" r="2.5" fill="#f59e0b"/>
        </g>

        <!-- 3. Tuyến cận giáp (Parathyroid: 4 posterior-medial poles) -> y = 135 -->
        <g class="ep-gland-node ${hl("parathyroid")}" data-ep-gland="parathyroid" tabindex="0" role="button" aria-label="Tuyến cận giáp: Bài 5">
          <circle cx="81" cy="99" r="2.8" fill="#fbbf24" stroke="#1e293b" stroke-width="0.9"/>
          <circle cx="99" cy="99" r="2.8" fill="#fbbf24" stroke="#1e293b" stroke-width="0.9"/>
          <circle cx="81" cy="113" r="2.8" fill="#fbbf24" stroke="#1e293b" stroke-width="0.9"/>
          <circle cx="99" cy="113" r="2.8" fill="#fbbf24" stroke="#1e293b" stroke-width="0.9"/>
          <polyline class="ep-gland-line" points="102,113 136,113 152,135 185,135" stroke="#fbbf24"/>
          <circle class="ep-gland-anchor" cx="102" cy="113" r="2.4" fill="#fbbf24"/>
        </g>

        <!-- 4. Tuyến thượng thận (Adrenal caps on superior renal poles) -> y = 189 -->
        <g class="ep-gland-node ${hl("adrenal")}" data-ep-gland="adrenal" tabindex="0" role="button" aria-label="Tuyến thượng thận: Bài 3, 7, 10, 11, 14">
          <path d="M62 152c2-6 8-9 13-7 5 2 7 6 5 10-4-1-12-1-18-3z" fill="rgba(56,189,248,0.34)" stroke="#38bdf8" stroke-width="1.4"/>
          <path d="M118 152c-2-6-8-9-13-7-5 2-7 6-5 10 4-1 12-1 18-3z" fill="rgba(56,189,248,0.34)" stroke="#38bdf8" stroke-width="1.4"/>
          <polyline class="ep-gland-line" points="117,151 142,151 156,189 185,189" stroke="#38bdf8"/>
          <circle class="ep-gland-anchor" cx="117" cy="151" r="2.5" fill="#38bdf8"/>
        </g>

        <!-- 5. Tuyến tụy (Pancreas: retroperitoneal oblique organ) -> y = 243 -->
        <g class="ep-gland-node ${hl("pancreas")}" data-ep-gland="pancreas" tabindex="0" role="button" aria-label="Tuyến tụy: Bài 4, 12, 15">
          <path d="M72 184c12-6 33-12 45-7 5 2 4 10-3 12-13 4-32 7-42 3-5-2-5-6 0-8z" fill="rgba(74,222,128,0.32)" stroke="#4ade80" stroke-width="1.4"/>
          <polyline class="ep-gland-line" points="115,184 136,184 156,243 185,243" stroke="#4ade80"/>
          <circle class="ep-gland-anchor" cx="115" cy="184" r="2.5" fill="#4ade80"/>
        </g>
      </svg>
    `;
  }

  /* ==========================================================================
     TSV / ZIP Importer Modal + Anki Cloze Player + Quiz Player
     ========================================================================== */

  let epImportState = {
    open: false,
    subjectId: null,
    mergeMode: "merge", // "merge" | "replace"
    loading: false,
    error: "",
    filesSummary: [],
    mcqs: [],
    cards: [],
    mediaEntries: [] // { filename, dataUrl }
  };

  function openEpImportModal(subjectId) {
    epImportState = {
      open: true,
      subjectId,
      mergeMode: "merge",
      loading: false,
      error: "",
      filesSummary: [],
      mcqs: [],
      cards: [],
      mediaEntries: []
    };
    renderEpOverlayModal();
  }

  async function processEpImportFiles(fileList) {
    if (!fileList || !fileList.length) return;
    epImportState.loading = true;
    epImportState.error = "";
    epImportState.filesSummary = [];
    epImportState.mcqs = [];
    epImportState.cards = [];
    epImportState.mediaEntries = [];
    renderEpOverlayModal();

    const decoder = new TextDecoder("utf-8");
    const imgExts = /\.(png|jpe?g|webp|gif|svg)$/i;
    const tsvExts = /\.(tsv|txt)$/i;

    try {
      for (const file of Array.from(fileList)) {
        const lower = file.name.toLowerCase();
        if (lower.endsWith(".zip")) {
          const ab = await file.arrayBuffer();
          const entries = await readZipArchive(ab);
          let zipTsvCount = 0;
          let zipImgCount = 0;
          for (const entry of entries) {
            if (tsvExts.test(entry.basename)) {
              const txt = decoder.decode(entry.bytes);
              const parsed = parseAnkiTsv(txt, entry.basename);
              epImportState.mcqs.push(...parsed.mcqs);
              epImportState.cards.push(...parsed.cards);
              zipTsvCount++;
            } else if (imgExts.test(entry.basename)) {
              const dataUrl = await bytesToDataUrl(entry.bytes, entry.basename);
              if (dataUrl) {
                epImportState.mediaEntries.push({ filename: entry.basename, dataUrl });
                zipImgCount++;
              }
            }
          }
          epImportState.filesSummary.push(`📦 ${file.name} (${zipTsvCount} TSV, ${zipImgCount} ảnh)`);
        } else if (tsvExts.test(lower)) {
          const txt = await file.text();
          const parsed = parseAnkiTsv(txt, file.name);
          epImportState.mcqs.push(...parsed.mcqs);
          epImportState.cards.push(...parsed.cards);
          epImportState.filesSummary.push(`📄 ${file.name} (${parsed.noteType}: ${parsed.mcqs.length} MCQ, ${parsed.cards.length} thẻ)`);
        } else if (imgExts.test(lower)) {
          const ab = await file.arrayBuffer();
          const dataUrl = await bytesToDataUrl(new Uint8Array(ab), file.name);
          if (dataUrl) {
            epImportState.mediaEntries.push({ filename: file.name, dataUrl });
            epImportState.filesSummary.push(`🖼️ ${file.name}`);
          }
        }
      }
      if (!epImportState.mcqs.length && !epImportState.cards.length && !epImportState.mediaEntries.length) {
        epImportState.error = "Không tìm thấy dữ liệu .tsv hoặc ảnh hợp lệ trong file đã chọn.";
      }
    } catch (err) {
      epImportState.error = err && err.message ? err.message : "Không thể đọc file vừa chọn.";
    } finally {
      epImportState.loading = false;
      renderEpOverlayModal();
    }
  }

  async function commitEpImport() {
    const sid = epImportState.subjectId;
    if (!sid) return;
    const cur = ExamPrepBank.getSubjectData(sid);
    let nextMcqs = epImportState.mergeMode === "replace" && epImportState.mcqs.length ? [] : [...cur.mcqs];
    let nextCards = epImportState.mergeMode === "replace" && epImportState.cards.length ? [] : [...cur.cards];

    const mergeById = (base, incoming) => {
      const map = new Map(base.map((item) => [item.id, item]));
      incoming.forEach((item) => map.set(item.id, item));
      return Array.from(map.values());
    };

    if (epImportState.mcqs.length) {
      const targetLesson = Number(epImportState.targetLessonNum || 0);
      const taggedMcqs = targetLesson > 0
        ? epImportState.mcqs.map((q) => ({ ...q, lessonNum: targetLesson }))
        : epImportState.mcqs;
      nextMcqs = mergeById(nextMcqs, taggedMcqs);
    }
    if (epImportState.cards.length) nextCards = mergeById(nextCards, epImportState.cards);

    await ExamPrepBank.saveMediaBatch(sid, epImportState.mediaEntries);
    await ExamPrepBank.saveSubjectData(sid, { mcqs: nextMcqs, cards: nextCards });

    const addedMsg = `Đã nạp ${epImportState.mcqs.length} câu MCQ, ${epImportState.cards.length} thẻ Anki, ${epImportState.mediaEntries.length} ảnh.`;
    epImportState.open = false;
    renderEpOverlayModal();
    renderExamPrep();
    showToast(addedMsg);
  }

  function renderRichHtmlWithMedia(rawHtml, subjectId, fallbackImgFile) {
    let html = String(rawHtml || "");
    // Rewrite <img src="..."> with cached media DataURLs if available
    html = html.replace(/<img([^>]+)src=["']([^"']+)["']([^>]*)>/gi, (_m, pre, src, post) => {
      const fname = extractImageFilename(src);
      const url = ExamPrepBank.getMediaUrl(subjectId, fname) || src;
      return `<img${pre}src="${escapeHtml(url)}" class="ep-inline-img"${post}>`;
    });
    if (fallbackImgFile && !/<img\b/i.test(html)) {
      const url = ExamPrepBank.getMediaUrl(subjectId, fallbackImgFile) || (/^(?:\.\/|\/|https?:|data:)/i.test(fallbackImgFile) ? fallbackImgFile : "");
      if (url) {
        html += `<div class="ep-card-media"><img src="${escapeHtml(url)}" alt="Hình minh họa" class="ep-inline-img"/></div>`;
      }
    }
    return html;
  }

  function formatClozeText(rawHtml, revealed) {
    const s = String(rawHtml || "");
    return s.replace(/\{\{c\d+::([\s\S]*?)(?:::([\s\S]*?))?\}\}/gi, (_m, answer, hint) => {
      if (revealed) {
        return `<mark class="ep-cloze-reveal">${answer}</mark>`;
      }
      const placeholder = hint ? `[${hint}]` : "[ ... ]";
      return `<span class="ep-cloze-blank">${placeholder}</span>`;
    });
  }

  // ---- Anki Cloze Player State ----
  let epAnkiSession = null; // { subjectId, subjectTitle, queue: [], idx, revealed, noteDraft, doneCount }

  function startAnkiSession(subject, filterTag, mode) {
    const bank = ExamPrepBank.getSubjectData(subject.id);
    const nowMs = Date.now();
    let cards = bank.cards || [];
    if (filterTag && filterTag !== "__all__") {
      cards = cards.filter((c) => (c.deckTag || "Tất cả") === filterTag);
    }
    if (mode === "due") {
      const due = cards.filter((c) => {
        const cp = epProgress.cProgress[c.id];
        return !cp || !cp.dueAt || cp.dueAt <= nowMs;
      });
      if (due.length > 0) cards = due;
    }
    if (!cards.length) {
      showToast("Chưa có thẻ Anki nào trong bộ này.");
      return;
    }
    epAnkiSession = {
      subjectId: subject.id,
      subjectTitle: subject.title,
      queue: [...cards],
      idx: 0,
      revealed: false,
      doneCount: 0
    };
    renderEpOverlayModal();
  }

  function gradeAnkiCard(rating) {
    if (!epAnkiSession) return;
    const card = epAnkiSession.queue[epAnkiSession.idx];
    if (!card) return;
    const prev = epProgress.cProgress[card.id] || { reps: 0, lapses: 0, intervalDays: 0, ease: 2.5, dueAt: 0, note: "" };
    let nextInterval = 1;
    let nextEase = prev.ease || 2.5;
    let nextReps = (prev.reps || 0) + 1;
    let nextLapses = prev.lapses || 0;
    let dueMs = Date.now();

    if (rating === 1) {
      // Quên (<10p)
      nextReps = 0;
      nextLapses += 1;
      nextInterval = 0;
      nextEase = Math.max(1.3, nextEase - 0.2);
      dueMs += 10 * 60 * 1000;
    } else if (rating === 2) {
      // Khó
      nextInterval = prev.intervalDays ? Math.max(1, Math.round(prev.intervalDays * 1.2)) : 1;
      nextEase = Math.max(1.3, nextEase - 0.15);
      dueMs += nextInterval * 86400000;
    } else if (rating === 3) {
      // Tốt
      nextInterval = prev.intervalDays === 0 ? 1 : prev.intervalDays === 1 ? 4 : Math.round(prev.intervalDays * nextEase);
      dueMs += nextInterval * 86400000;
    } else {
      // Dễ
      nextInterval = prev.intervalDays === 0 ? 4 : Math.round((prev.intervalDays || 1) * nextEase * 1.3);
      nextEase = Math.min(3.0, nextEase + 0.15);
      dueMs += nextInterval * 86400000;
    }

    epProgress.cProgress[card.id] = {
      ...prev,
      reps: nextReps,
      lapses: nextLapses,
      intervalDays: nextInterval,
      ease: nextEase,
      dueAt: dueMs,
      updatedAt: new Date().toISOString()
    };
    saveExamPrepProgress();

    epAnkiSession.doneCount++;
    if (rating === 1 && epAnkiSession.queue.length > 1) {
      // Re-queue forgotten card later in session
      epAnkiSession.queue.push(card);
    }
    if (epAnkiSession.idx + 1 >= epAnkiSession.queue.length) {
      const finished = epAnkiSession.doneCount;
      epAnkiSession = null;
      renderEpOverlayModal();
      renderExamPrep();
      showToast(`Hoàn thành phiên Anki (${finished} lượt thẻ)!`);
      return;
    }
    epAnkiSession.idx++;
    epAnkiSession.revealed = false;
    renderEpOverlayModal();
  }

  function renderExamPrepAnkiView(subject) {
    const bank = ExamPrepBank.getSubjectData(subject.id);
    const cards = bank.cards || [];
    const nowMs = Date.now();
    let dueCount = 0;
    let masteredCount = 0;
    const deckMap = new Map();

    cards.forEach((c) => {
      const cp = epProgress.cProgress[c.id];
      const isDue = !cp || !cp.dueAt || cp.dueAt <= nowMs;
      if (isDue) dueCount++;
      if (cp && cp.intervalDays >= 7) masteredCount++;
      const tag = c.deckTag || "Bộ thẻ chung";
      if (!deckMap.has(tag)) deckMap.set(tag, { tag, total: 0, due: 0 });
      const d = deckMap.get(tag);
      d.total++;
      if (isDue) d.due++;
    });

    const decksHtml = Array.from(deckMap.values())
      .map(
        (d) => `
      <div class="ep-anki-deck-row">
        <div class="ep-anki-deck-info">
          <div class="ep-anki-deck-name">${escapeHtml(d.tag)}</div>
          <div class="ep-anki-deck-meta mono">${d.total} thẻ · ${d.due} đến hạn</div>
        </div>
        <button type="button" class="btn btn-sm btn-primary" data-ep-anki-start="${escapeHtml(d.tag)}">Học bộ này →</button>
      </div>
    `
      )
      .join("");

    return `
      <div class="ep-anki-wrap">
        <div class="ep-ws-card ep-anki-dropzone" id="ep-anki-dropzone">
          <div class="ep-anki-drop-inner">
            <div class="ep-anki-drop-icon" aria-hidden="true">📥</div>
            <div class="ep-anki-drop-copy">
              <strong>Nhập bộ thẻ từ Notion-to-Anki (.tsv hoặc .zip)</strong>
              <span>Kéo–thả file <code>.tsv</code> rời hoặc file <code>.zip</code> (chứa <code>.tsv</code> + thư mục <code>media/</code>) vào đây</span>
            </div>
            <button type="button" class="btn btn-primary btn-sm" id="btn-ep-open-import">Chọn file .tsv / .zip</button>
          </div>
        </div>

        ${
          cards.length > 0
            ? `
          <div class="ep-ws-card">
            <div class="ep-sr-hero-row" style="justify-content:space-between;align-items:center;flex-wrap:wrap;gap:1rem;">
              <div style="display:flex;gap:1.5rem;flex-wrap:wrap;">
                <div>
                  <div class="ep-ws-card-title">TỔNG THẺ</div>
                  <div class="ep-ws-kpi-val mono">${cards.length}</div>
                </div>
                <div>
                  <div class="ep-ws-card-title">ĐẾN HẠN ÔN</div>
                  <div class="ep-ws-kpi-val mono" style="color:#fbbf24;">${dueCount}</div>
                </div>
                <div>
                  <div class="ep-ws-card-title">ĐÃ THUỘC (≥7 NGÀY)</div>
                  <div class="ep-ws-kpi-val mono" style="color:#4ade80;">${masteredCount}</div>
                </div>
              </div>
              <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
                <button type="button" class="btn btn-primary ep-start-btn" data-ep-anki-start="__all__" ${dueCount === 0 && cards.length === 0 ? "disabled" : ""}>
                  ▶ Học ${dueCount > 0 ? `${dueCount} thẻ đến hạn` : `tất cả (${cards.length})`}
                </button>
                <button type="button" class="btn btn-sm" id="btn-ep-clear-cards" title="Xóa toàn bộ thẻ Anki của môn này">Xóa thẻ</button>
              </div>
            </div>
          </div>

          <div class="ep-ws-card">
            <div class="ep-ws-card-head">
              <h3 class="ep-ws-card-title">BỘ THẺ THEO BÀI / NGUỒN (${deckMap.size})</h3>
            </div>
            <div class="ep-anki-deck-list">${decksHtml}</div>
          </div>
        `
            : `
          <div class="ep-ws-card" style="text-align:center;padding:28px 20px;">
            ${
              (bank.mcqs || []).length > 0
                ? `<div style="font-size:15px;font-weight:700;margin-bottom:6px;">Đã nạp ${(bank.mcqs || []).length} câu trắc nghiệm (MCQ - KIET)</div>
                   <div style="font-size:13px;color:var(--text-secondary);margin-bottom:14px;">File bạn vừa nhập là bộ câu hỏi trắc nghiệm nên nằm ở mục <strong>Luyện tập</strong> và <strong>Thi thử</strong>. Mục <strong>Anki</strong> dùng cho thẻ điền khuyết (<code>Cloze card - KIET</code>).</div>
                   <button type="button" class="btn btn-primary btn-sm" data-ep-mode="practice">Mở Luyện tập (${(bank.mcqs || []).length} câu) →</button>`
                : `<div style="font-size:15px;font-weight:700;margin-bottom:6px;">Chưa có thẻ Cloze Anki cho ${escapeHtml(subject.title)}</div>
                   <div style="font-size:13px;color:var(--text-secondary);">Xuất file <code>.tsv</code> (<code>Cloze card - KIET</code>) hoặc nén kèm thư mục <code>media/</code> thành <code>.zip</code> từ repo <strong>notion-to-anki</strong> rồi thả vào khung phía trên.</div>`
            }
          </div>
        `
        }
      </div>
    `;
  }

  // ---- Quiz Player State (Practice / Exam / Wrong Review) ----
  const EXAM_PREP_DRAFT_KEY = "mymedjourn_ep_draft_v1";
  const EP_ERROR_TAGS = [
    "Quên kiến thức",
    "Đọc nhầm đề",
    "Phân vân 2 đáp án",
    "Hiểu sai cơ chế"
  ];
  let epQuizSession = null;
  let epQuizTimerId = null;
  let epZoomedImageSrc = "";

  function saveQuizDraft() {
    if (!epQuizSession || epQuizSession.submitted) return;
    try {
      const payload = {
        subjectId: epQuizSession.subjectId,
        subjectTitle: epQuizSession.subjectTitle,
        mode: epQuizSession.mode,
        idx: epQuizSession.idx,
        startedAtMs: epQuizSession.startedAtMs,
        elapsedSec: epQuizSession.elapsedSec || 0,
        remainingSec: epQuizSession.remainingSec || 0,
        focusMode: Boolean(epQuizSession.focusMode),
        navFilter: epQuizSession.navFilter || "all",
        items: epQuizSession.items.map((it) => ({
          qid: it.q.id,
          displayKeys: it.displayKeys,
          chosenOrigKey: it.chosenOrigKey,
          revealed: it.revealed,
          timeSec: it.timeSec,
          eliminated: it.eliminated || {},
          prevAttempt: it.prevAttempt || null
        }))
      };
      localStorage.setItem(EXAM_PREP_DRAFT_KEY, JSON.stringify(payload));
    } catch (_e) {}
  }

  function clearQuizDraft() {
    try {
      localStorage.removeItem(EXAM_PREP_DRAFT_KEY);
    } catch (_e) {}
  }

  function formatMmSs(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    const mm = Math.floor(s / 60);
    const ss = s % 60;
    return `${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`;
  }

  function syncQuizClockDom() {
    if (!epQuizSession) return;
    const clockEl = document.getElementById("ep-quiz-clock");
    if (!clockEl) return;
    if (epQuizSession.mode === "exam") {
      const rem = epQuizSession.remainingSec;
      clockEl.textContent = formatMmSs(rem);
      clockEl.classList.toggle("is-warn", rem > 60 && rem <= 300);
      clockEl.classList.toggle("is-critical", rem <= 60);
    } else {
      clockEl.textContent = formatMmSs(epQuizSession.elapsedSec);
    }
  }

  function startQuizTimerInterval() {
    if (epQuizTimerId) clearInterval(epQuizTimerId);
    epQuizTimerId = setInterval(() => {
      if (!epQuizSession || epQuizSession.submitted) {
        clearInterval(epQuizTimerId);
        epQuizTimerId = null;
        return;
      }
      if (epQuizSession.mode === "exam") {
        epQuizSession.remainingSec = Math.max(0, epQuizSession.remainingSec - 1);
        syncQuizClockDom();
        if (epQuizSession.remainingSec === 0) {
          submitQuizSession();
        }
      } else {
        epQuizSession.elapsedSec = (epQuizSession.elapsedSec || 0) + 1;
        syncQuizClockDom();
      }
    }, 1000);
  }

  function shouldLockOptionShuffle(optionsMap) {
    const lockRe = /(cả\s*[a-e]|tất cả đều|[a-e]\s*và\s*[a-e]|không có đáp án|đều đúng|đều sai)/i;
    return Object.values(optionsMap || {}).some((txt) => lockRe.test(String(txt || "")));
  }

  function runSessionTransition(isEnter, applyDomFn) {
    if (prefersReducedMotion()) {
      applyDomFn();
      return;
    }
    const dir = isEnter ? "enter" : "exit";
    if (typeof document.startViewTransition === "function") {
      document.documentElement.dataset.epSessionVt = dir;
      const vt = document.startViewTransition(() => {
        applyDomFn();
      });
      vt.finished.finally(() => {
        delete document.documentElement.dataset.epSessionVt;
      });
      return;
    }
    applyDomFn();
    const shell = document.querySelector(".ep-session-shell");
    if (isEnter && shell && typeof shell.animate === "function") {
      shell.style.willChange = "transform, opacity";
      const anim = shell.animate(
        [
          { opacity: 0, transform: "translate3d(0, 14px, 0) scale(0.985)" },
          { opacity: 1, transform: "translate3d(0, 0, 0) scale(1)" }
        ],
        { duration: 340, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
      );
      anim.onfinish = () => {
        shell.style.willChange = "auto";
      };
      anim.oncancel = () => {
        shell.style.willChange = "auto";
      };
    }
  }

  function startQuizSession(subject, mode, overridePool) {
    const queue = buildQuizQueue(subject, overridePool);
    if (!queue.length) {
      showToast("Chưa có câu hỏi nào phù hợp. Hãy nhập file .tsv / .zip trước.");
      return;
    }

    const items = queue.map((q) => {
      const origKeys = Object.keys(q.options || {});
      let displayKeys = [...origKeys];
      if (examPrepOptions.shuffleA && !shouldLockOptionShuffle(q.options)) {
        for (let i = displayKeys.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [displayKeys[i], displayKeys[j]] = [displayKeys[j], displayKeys[i]];
        }
      }
      const prev = epProgress.qProgress[q.id];
      const prevAttempt = prev && prev.attempts > 0
        ? { lastAnswer: prev.lastAnswer || "", lastCorrect: Boolean(prev.lastCorrect) }
        : null;
      return {
        q,
        displayKeys,
        chosenOrigKey: "",
        revealed: false,
        timeSec: 0,
        eliminated: {},
        prevAttempt
      };
    });

    const totalSec = mode === "exam" ? Math.max(60, (examPrepOptions.timeLimit || 60) * 60) : 0;
    epQuizSession = {
      subjectId: subject.id,
      subjectTitle: subject.title,
      mode, // "practice" | "exam" | "wrong"
      items,
      idx: 0,
      submitted: false,
      startedAtMs: Date.now(),
      questionEnterMs: Date.now(),
      elapsedSec: 0,
      remainingSec: totalSec,
      showNoteBox: false,
      navFilter: "all", // "all" | "unanswered" | "flagged"
      lastAnimDir: 0
    };
    epZoomedImageSrc = "";
    saveQuizDraft();
    startQuizTimerInterval();
    runSessionTransition(true, () => {
      renderEpOverlayModal();
    });
  }

  function recordQuestionAnswer(q, chosenOrigKey, timeSec) {
    const isCorrect = chosenOrigKey === q.correctAnswer;
    const prev = epProgress.qProgress[q.id] || {
      attempts: 0,
      correctCount: 0,
      wrongCount: 0,
      lastCorrect: false,
      lastAnswer: "",
      flagged: false,
      note: q.myNote || "",
      errorTag: "",
      lastTimeSec: 0,
      srs: { intervalDays: 0, ease: 2.5, dueDate: getTodayISO(), reps: 0, lapses: 0 }
    };
    const nextSrs = { ...(prev.srs || { intervalDays: 0, ease: 2.5, reps: 0, lapses: 0 }) };
    if (isCorrect) {
      nextSrs.reps = (nextSrs.reps || 0) + 1;
      nextSrs.intervalDays = nextSrs.intervalDays === 0 ? 1 : nextSrs.intervalDays === 1 ? 4 : Math.round(nextSrs.intervalDays * (nextSrs.ease || 2.5));
    } else {
      nextSrs.reps = 0;
      nextSrs.lapses = (nextSrs.lapses || 0) + 1;
      nextSrs.intervalDays = 0;
    }
    const dueDt = new Date();
    dueDt.setDate(dueDt.getDate() + nextSrs.intervalDays);
    nextSrs.dueDate = toISO(dueDt);

    epProgress.qProgress[q.id] = {
      ...prev,
      attempts: (prev.attempts || 0) + 1,
      correctCount: (prev.correctCount || 0) + (isCorrect ? 1 : 0),
      wrongCount: (prev.wrongCount || 0) + (isCorrect ? 0 : 1),
      lastCorrect: isCorrect,
      lastAnswer: chosenOrigKey,
      lastTimeSec: Math.max(1, Math.round(timeSec || 1)),
      updatedAt: new Date().toISOString(),
      srs: nextSrs
    };
    saveExamPrepProgress();
    return isCorrect;
  }

  function selectQuizOption(origKey) {
    if (!epQuizSession || epQuizSession.submitted) return;
    const item = epQuizSession.items[epQuizSession.idx];
    if (!item) return;
    if (epQuizSession.mode !== "exam" && item.revealed) return;
    if (item.eliminated && item.eliminated[origKey]) {
      delete item.eliminated[origKey];
      saveQuizDraft();
      renderEpOverlayModal();
      return;
    }

    const elapsed = Math.max(1, Math.round((Date.now() - epQuizSession.questionEnterMs) / 1000));
    item.timeSec += elapsed;
    epQuizSession.questionEnterMs = Date.now();
    item.chosenOrigKey = origKey;

    if (epQuizSession.mode !== "exam") {
      item.revealed = true;
      recordQuestionAnswer(item.q, origKey, item.timeSec);
    }
    saveQuizDraft();
    renderEpOverlayModal();
  }

  function toggleQuizOptionEliminate(origKey) {
    if (!epQuizSession || epQuizSession.submitted) return;
    const item = epQuizSession.items[epQuizSession.idx];
    if (!item || (epQuizSession.mode !== "exam" && item.revealed)) return;
    if (!item.eliminated) item.eliminated = {};
    item.eliminated[origKey] = !item.eliminated[origKey];
    if (item.eliminated[origKey] && item.chosenOrigKey === origKey) {
      item.chosenOrigKey = "";
    }
    saveQuizDraft();
    renderEpOverlayModal();
  }

  function navigateQuizTo(nextIdx) {
    if (!epQuizSession) return;
    const clamped = Math.max(0, Math.min(epQuizSession.items.length - 1, Number(nextIdx) || 0));
    if (clamped === epQuizSession.idx) return;
    epQuizSession.lastAnimDir = clamped > epQuizSession.idx ? 1 : -1;
    epQuizSession.idx = clamped;
    epQuizSession.questionEnterMs = Date.now();
    saveQuizDraft();
    renderEpOverlayModal();
  }

  function submitQuizSession(closeAfterSave) {
    if (!epQuizSession) return;
    if (!epQuizSession.submitted) {
      epQuizSession.submitted = true;
      if (epQuizTimerId) {
        clearInterval(epQuizTimerId);
        epQuizTimerId = null;
      }

      let correct = 0;
      let answered = 0;
      const sessItems = [];
      epQuizSession.items.forEach((it) => {
        if (it.chosenOrigKey) {
          answered++;
          const ok = epQuizSession.mode === "exam"
            ? recordQuestionAnswer(it.q, it.chosenOrigKey, it.timeSec || 10)
            : it.chosenOrigKey === it.q.correctAnswer;
          if (ok) correct++;
          sessItems.push({ qid: it.q.id, chosen: it.chosenOrigKey, isCorrect: ok, timeSec: it.timeSec || 10 });
        }
        it.revealed = true;
      });

      const total = epQuizSession.items.length;
      const durationSec = Math.max(1, Math.round((Date.now() - epQuizSession.startedAtMs) / 1000));
      const score10 = total > 0 ? Number(((correct / total) * 10).toFixed(1)) : 0;

      if (answered > 0 || epQuizSession.mode === "exam") {
        epProgress.sessions.unshift({
          id: `sess_${Date.now()}`,
          subjectId: epQuizSession.subjectId,
          mode: epQuizSession.mode,
          dateISO: new Date().toISOString(),
          durationSec,
          total,
          answered,
          correct,
          score10,
          items: sessItems
        });
        if (epProgress.sessions.length > 80) epProgress.sessions.length = 80;
        saveExamPrepProgress();
      }
      clearQuizDraft();
    }

    if (closeAfterSave) {
      epQuizSession = null;
      epZoomedImageSrc = "";
      examPrepMode = "stats";
      runSessionTransition(false, () => {
        renderEpOverlayModal();
        renderExamPrep();
      });
      return;
    }
    renderEpOverlayModal();
    renderExamPrep();
  }

  function closeQuizSession(skipConfirm) {
    if (!epQuizSession) return;
    const answeredCount = epQuizSession.items.filter((it) => it.chosenOrigKey).length;
    if (!skipConfirm && !epQuizSession.submitted && answeredCount > 0 && answeredCount < epQuizSession.items.length) {
      const ok = confirm(`Bạn đã làm ${answeredCount}/${epQuizSession.items.length} câu. Thoát và lưu tiến độ hiện tại?`);
      if (!ok) return;
    }
    if (epQuizTimerId) {
      clearInterval(epQuizTimerId);
      epQuizTimerId = null;
    }
    if (!epQuizSession.submitted && answeredCount > 0) {
      const answeredItems = epQuizSession.items.filter((it) => it.chosenOrigKey);
      const correct = answeredItems.filter((it) => it.chosenOrigKey === it.q.correctAnswer).length;
      const durationSec = Math.max(1, Math.round((Date.now() - epQuizSession.startedAtMs) / 1000));
      epProgress.sessions.unshift({
        id: `sess_${Date.now()}`,
        subjectId: epQuizSession.subjectId,
        mode: epQuizSession.mode,
        dateISO: new Date().toISOString(),
        durationSec,
        total: epQuizSession.items.length,
        answered: answeredItems.length,
        correct,
        incomplete: true,
        score10: Number(((correct / epQuizSession.items.length) * 10).toFixed(1)),
        items: answeredItems.map((it) => ({
          qid: it.q.id,
          chosen: it.chosenOrigKey,
          isCorrect: it.chosenOrigKey === it.q.correctAnswer,
          timeSec: it.timeSec || 10
        }))
      });
      if (epProgress.sessions.length > 80) epProgress.sessions.length = 80;
      saveExamPrepProgress();
    }
    clearQuizDraft();
    epQuizSession = null;
    epZoomedImageSrc = "";
    runSessionTransition(false, () => {
      renderEpOverlayModal();
      renderExamPrep();
    });
  }

  function renderEpOverlayModal() {
    let root = document.getElementById("ep-overlay-root");
    if (!root) {
      root = document.createElement("div");
      root.id = "ep-overlay-root";
      document.body.appendChild(root);
    }

    if (epImportState.open) {
      const subj = (EXAM_PREP_CATALOG[examPrepYear] || []).find((s) => s.id === epImportState.subjectId) || { title: "Môn học" };
      const hasData = epImportState.mcqs.length > 0 || epImportState.cards.length > 0;
      root.innerHTML = `
        <div class="ep-modal-backdrop" id="ep-import-backdrop" role="dialog" aria-modal="true" aria-label="Nhập file TSV hoặc ZIP">
          <div class="ep-modal-card">
            <div class="ep-modal-head">
              <div>
                <div class="ep-ws-card-title">NHẬP DỮ LIỆU NOTION-TO-ANKI</div>
                <h3 style="margin:0.15rem 0 0;font-size:1.08rem;">${escapeHtml(subj.title)}</h3>
              </div>
              <button type="button" class="btn btn-icon btn-sm" id="btn-ep-import-close" aria-label="Đóng">✕</button>
            </div>

            <label class="ep-import-drop" id="ep-modal-dropzone" for="input-ep-import-files">
              <input type="file" id="input-ep-import-files" accept=".tsv,.txt,.zip,image/*" multiple hidden />
              <div style="font-size:1.6rem;">📂</div>
              <div style="font-weight:700;font-size:0.9rem;">Kéo–thả hoặc bấm để chọn file <code>.tsv</code> / <code>.zip</code></div>
              <div style="font-size:0.78rem;color:var(--text-secondary);">Hỗ trợ cả <code>MCQ - KIET</code> (12 cột), <code>Cloze card - KIET</code> (10 cột) và thư mục <code>media/</code> nén trong <code>.zip</code></div>
            </label>

            ${epImportState.loading ? `<div class="ep-import-status">⏳ Đang đọc và giải nén file…</div>` : ""}
            ${epImportState.error ? `<div class="ep-import-error">⚠️ ${escapeHtml(epImportState.error)}</div>` : ""}

            ${
              epImportState.filesSummary.length
                ? `
              <div class="ep-import-preview">
                <div class="ep-ws-card-title" style="margin-bottom:0.4rem;">XEM TRƯỚC DỮ LIỆU</div>
                <ul class="ep-import-file-list">
                  ${epImportState.filesSummary.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}
                </ul>
                <div class="ep-import-stats-row">
                  <span class="pill pill-blue mono">${epImportState.mcqs.length} câu MCQ</span>
                  <span class="pill pill-amber mono">${epImportState.cards.length} thẻ Anki Cloze</span>
                  <span class="pill pill-emerald mono">${epImportState.mediaEntries.length} ảnh media</span>
                </div>
                ${
                  (EXAM_PREP_LESSONS[epImportState.subjectId] || []).length > 0 && epImportState.mcqs.length > 0
                    ? `<div style="margin-bottom:0.7rem;">
                         <label class="ep-ws-card-title" for="select-ep-import-lesson" style="display:block;margin-bottom:0.3rem;">GÁN VÀO BÀI HỌC</label>
                         <select id="select-ep-import-lesson" class="select-control" style="width:100%;">
                           <option value="0">Tự động nhận diện theo cột Source</option>
                           ${(EXAM_PREP_LESSONS[epImportState.subjectId] || [])
                             .map((l) => `<option value="${l.num}" ${Number(epImportState.targetLessonNum || 0) === l.num ? "selected" : ""}>${escapeHtml(l.title)}</option>`)
                             .join("")}
                         </select>
                       </div>`
                    : ""
                }
                <div class="ep-import-mode-row">
                  <label><input type="radio" name="ep-import-mode" value="merge" ${epImportState.mergeMode === "merge" ? "checked" : ""} /> Gộp thông minh (giữ câu cũ, cập nhật trùng ID)</label>
                  <label><input type="radio" name="ep-import-mode" value="replace" ${epImportState.mergeMode === "replace" ? "checked" : ""} /> Thay thế bộ cũ của môn này</label>
                </div>
              </div>
            `
                : ""
            }

            <div class="ep-modal-foot">
              <button type="button" class="btn btn-sm" id="btn-ep-import-cancel">Hủy</button>
              <button type="button" class="btn btn-sm btn-primary" id="btn-ep-import-commit" ${hasData && !epImportState.loading ? "" : "disabled"}>Xác nhận nhập</button>
            </div>
          </div>
        </div>
      `;
      return;
    }

    if (epAnkiSession) {
      const card = epAnkiSession.queue[epAnkiSession.idx];
      const cp = epProgress.cProgress[card.id] || {};
      const frontHtml = renderRichHtmlWithMedia(formatClozeText(card.question, epAnkiSession.revealed), epAnkiSession.subjectId, card.imageFile);
      root.innerHTML = `
        <div class="ep-modal-backdrop" role="dialog" aria-modal="true" aria-label="Học thẻ Anki">
          <div class="ep-player-card">
            <div class="ep-player-head">
              <div>
                <div class="ep-ws-card-title">ANKI CLOZE · ${escapeHtml(epAnkiSession.subjectTitle)}</div>
                <div class="mono" style="font-size:0.82rem;color:var(--text-secondary);">Thẻ ${epAnkiSession.idx + 1} / ${epAnkiSession.queue.length}${card.deckTag ? ` · ${escapeHtml(card.deckTag)}` : ""}</div>
              </div>
              <button type="button" class="btn btn-sm" id="btn-ep-anki-exit">✕ Thoát</button>
            </div>

            <div class="ep-anki-stage">
              <div class="ep-anki-question">${frontHtml}</div>

              ${
                epAnkiSession.revealed
                  ? `
                <div class="ep-anki-back">
                  ${card.answer ? `<div class="ep-anki-answer-box"><strong>Đáp án:</strong> ${escapeHtml(card.answer)}</div>` : ""}
                  ${card.clinicalNote ? `<div class="ep-anki-meta-box is-clinical"><strong>🩺 Clinical Note:</strong><div>${card.clinicalNote}</div></div>` : ""}
                  ${card.explanation ? `<div class="ep-anki-meta-box"><strong>💡 Giải thích:</strong><div>${card.explanation}</div></div>` : ""}
                  ${card.mechanism ? `<div class="ep-anki-meta-box"><strong>⚙️ Cơ chế:</strong><div>${card.mechanism}</div></div>` : ""}
                  ${card.note ? `<div class="ep-anki-meta-box"><strong>📌 Lưu ý:</strong><div>${card.note}</div></div>` : ""}
                  ${card.source ? `<div class="ep-anki-source">📚 Nguồn: ${escapeHtml(card.source)}</div>` : ""}
                  <div class="ep-anki-note-edit">
                    <label class="ep-ws-card-title" for="ep-anki-mynote">GHI CHÚ CÁ NHÂN (MY NOTE)</label>
                    <textarea id="ep-anki-mynote" class="input-control" rows="2" placeholder="Ghi chú riêng cho thẻ này...">${escapeHtml(cp.note !== undefined ? cp.note : card.myNote || "")}</textarea>
                  </div>
                </div>
              `
                  : `<div style="text-align:center;margin-top:1.25rem;"><button type="button" class="btn btn-primary" id="btn-ep-anki-reveal">Hiện đáp án (Space)</button></div>`
              }
            </div>

            ${
              epAnkiSession.revealed
                ? `
              <div class="ep-anki-grade-bar">
                <button type="button" class="ep-grade-btn is-again" data-anki-grade="1"><strong>Quên</strong><span>&lt;10 phút</span></button>
                <button type="button" class="ep-grade-btn is-hard" data-anki-grade="2"><strong>Khó</strong><span>1 ngày</span></button>
                <button type="button" class="ep-grade-btn is-good" data-anki-grade="3"><strong>Tốt</strong><span>4 ngày</span></button>
                <button type="button" class="ep-grade-btn is-easy" data-anki-grade="4"><strong>Dễ</strong><span>7+ ngày</span></button>
              </div>
            `
                : ""
            }
          </div>
        </div>
      `;
      return;
    }

    document.body.classList.toggle("ep-session-active", Boolean(epQuizSession));

    if (epQuizSession) {
      const it = epQuizSession.items[epQuizSession.idx];
      const q = it.q;
      const qp = epProgress.qProgress[q.id] || {};
      const letters = ["A", "B", "C", "D", "E"];
      const modeLabel = epQuizSession.mode === "exam" ? "Thi thử" : epQuizSession.mode === "wrong" ? "Ôn câu sai" : "Luyện tập";
      const totalQ = epQuizSession.items.length;
      const answeredCount = epQuizSession.items.filter((x) => Boolean(x.chosenOrigKey)).length;
      const correctCount = epQuizSession.items.filter((x) => x.chosenOrigKey && x.chosenOrigKey === x.q.correctAnswer).length;
      const wrongCount = Math.max(0, answeredCount - correctCount);
      const remainingCount = Math.max(0, totalQ - answeredCount);
      const completionPct = totalQ > 0 ? Math.round((answeredCount / totalQ) * 100) : 0;
      const correctRatio = totalQ > 0 ? Math.min(1, correctCount / totalQ) : 0;
      const wrongRatio = totalQ > 0 ? Math.min(1 - correctRatio, wrongCount / totalQ) : 0;
      const answeredRatio = totalQ > 0 ? Math.min(1, answeredCount / totalQ) : 0;
      const headRatio = totalQ > 0 ? Math.min(1, (epQuizSession.idx + 1) / totalQ) : 0;

      const isExam = epQuizSession.mode === "exam";
      const timerSec = isExam ? epQuizSession.remainingSec : epQuizSession.elapsedSec;
      const timerCls = isExam && !epQuizSession.submitted
        ? timerSec <= 60 ? "is-critical" : timerSec <= 300 ? "is-warn" : ""
        : "";

      const lessons = EXAM_PREP_LESSONS[epQuizSession.subjectId] || [];
      const lNum = resolveMcqLessonNum(q, lessons);
      const matchedLesson = lNum > 0 ? lessons.find((l) => l.num === lNum) : null;
      const topicLabel = matchedLesson ? matchedLesson.title : (q.source || q.deckTag || "Ngân hàng câu hỏi");

      const prevChipHtml = it.prevAttempt
        ? `<span class="ep-session-prev-chip ${it.prevAttempt.lastCorrect ? "is-ok" : "is-bad"}">Lần trước chọn ${escapeHtml(it.prevAttempt.lastAnswer || "?")} (${it.prevAttempt.lastCorrect ? "đúng" : "sai"})</span>`
        : "";

      const stemRawHtml = renderRichHtmlWithMedia(q.question, epQuizSession.subjectId, q.imageFile);
      const stemHtml = stemRawHtml.replace(/(>[^<]*<|^[^<]*|[^>]*$)/g, (seg) =>
        seg.replace(/\b(KHÔNG|NGOẠI TRỪ|CHỌN CÂU SAI|TRỪ|SAI|ĐÚNG NHẤT)\b/g, '<strong class="ep-stem-kw">$1</strong>')
      );

      const eyeOffSvg = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`;
      const eyeSvg = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`;

      const optionsHtml = it.displayKeys
        .map((origKey, dispIdx) => {
          const dispLetter = letters[dispIdx] || origKey;
          const isChosen = it.chosenOrigKey === origKey;
          const isRight = origKey === q.correctAnswer;
          const isElim = Boolean(it.eliminated && it.eliminated[origKey]);
          let cls = "ep-quiz-opt";
          if (it.revealed) {
            if (isRight) cls += " is-correct";
            else if (isChosen) cls += " is-wrong";
          } else {
            if (isChosen) cls += " is-selected";
            if (isElim) cls += " is-eliminated";
          }
          return `
            <button type="button" class="${cls}" data-quiz-opt="${escapeHtml(origKey)}">
              <span class="ep-quiz-opt-key">${dispLetter}</span>
              <span class="ep-quiz-opt-text">${q.options[origKey]}</span>
              ${
                !it.revealed
                  ? `<span class="ep-opt-elim-icon ${isElim ? "is-active" : ""}" role="button" tabindex="-1" data-quiz-elim="${escapeHtml(origKey)}" title="${isElim ? "Khôi phục đáp án" : "Loại trừ đáp án (Chuột phải)"}" aria-label="${isElim ? "Khôi phục đáp án" : "Loại trừ đáp án"} ${dispLetter}">${isElim ? eyeSvg : eyeOffSvg}</span>`
                  : ""
              }
            </button>
          `;
        })
        .join("");

      const isWrongRevealed = it.revealed && it.chosenOrigKey && it.chosenOrigKey !== q.correctAnswer;
      const errorTagsHtml = isWrongRevealed
        ? `
          <div class="ep-error-tags-row">
            <span class="ep-error-tags-label">Nguyên nhân sai:</span>
            ${EP_ERROR_TAGS.map((tag) => `<button type="button" class="ep-error-tag-chip ${qp.errorTag === tag ? "active" : ""}" data-quiz-errtag="${escapeHtml(tag)}">${escapeHtml(tag)}</button>`).join("")}
          </div>
        `
        : "";

      const navFilter = epQuizSession.navFilter || "all";
      const navDotsHtml = epQuizSession.items
        .map((x, idx) => {
          const xQp = epProgress.qProgress[x.q.id] || {};
          if (navFilter === "unanswered" && x.chosenOrigKey) return "";
          if (navFilter === "flagged" && !xQp.flagged) return "";
          let cls = "ep-quiz-nav-dot";
          if (idx === epQuizSession.idx) cls += " is-current";
          if (x.revealed) cls += x.chosenOrigKey === x.q.correctAnswer ? " is-ok" : x.chosenOrigKey ? " is-bad" : "";
          else if (x.chosenOrigKey) cls += " is-answered";
          if (xQp.flagged) cls += " has-flag";
          return `<button type="button" class="${cls}" data-quiz-jump="${idx}" aria-label="Câu ${idx + 1}">${idx + 1}</button>`;
        })
        .join("") || `<div class="ep-nav-empty">Không có câu nào khớp bộ lọc</div>`;

      const isLast = epQuizSession.idx + 1 >= totalQ;
      const primaryNextHtml = isLast
        ? isExam && !epQuizSession.submitted
          ? `<button type="button" class="btn btn-sm btn-primary" id="btn-ep-quiz-submit">Nộp bài →</button>`
          : `<button type="button" class="btn btn-sm btn-primary" id="btn-ep-quiz-finish">Hoàn thành →</button>`
        : `<button type="button" class="btn btn-sm btn-primary" id="btn-ep-quiz-next">Câu tiếp theo →</button>`;

      const showPracticeSegments = !isExam || epQuizSession.submitted;
      const accuracyChipHtml = !isExam && answeredCount > 0
        ? `<span class="ep-prog-acc num-tabular"><span class="ep-prog-acc-dot" aria-hidden="true"></span>${correctCount} đúng · ${wrongCount} sai</span>`
        : "";
      const remainingLabel = remainingCount === 0 ? "Đã xong" : `Còn ${remainingCount} câu`;

      root.innerHTML = `
        <div class="ep-session-shell" role="dialog" aria-modal="true" aria-label="Phiên làm bài">
          <header class="ep-session-topbar">
            <div class="ep-session-top-left">
              <button type="button" class="ep-session-back-btn" id="btn-ep-quiz-exit">← Thoát</button>
              <span class="ep-session-mode-pill">${escapeHtml(epQuizSession.subjectTitle)} · ${modeLabel}</span>
            </div>

            <div class="ep-session-top-center">
              <div class="ep-session-prog-pill">
                <div class="ep-session-prog-meta num-tabular">
                  <span class="ep-prog-counter">
                    <strong>Câu ${epQuizSession.idx + 1}</strong><span class="ep-prog-total"> / ${totalQ}</span>${epQuizSession.submitted ? `<span class="ep-prog-score"> · ${correctCount}/${totalQ} (${((correctCount / totalQ) * 10).toFixed(1)}đ)</span>` : ""}
                  </span>
                  <span class="ep-prog-mid">
                    <span class="ep-prog-pct">${completionPct}%</span>
                    ${accuracyChipHtml}
                  </span>
                  <span class="ep-prog-rem ${remainingCount === 0 ? "is-done" : ""}">${remainingLabel}</span>
                </div>
                <div class="ep-session-progress-track" aria-hidden="true">
                  ${
                    showPracticeSegments
                      ? `<span class="ep-prog-seg is-correct" style="transform: scaleX(${correctRatio.toFixed(4)});"></span><span class="ep-prog-seg is-wrong" style="transform: translateX(${(correctRatio * 100).toFixed(3)}%) scaleX(${wrongRatio.toFixed(4)});"></span>`
                      : `<span class="ep-prog-seg is-exam" style="transform: scaleX(${answeredRatio.toFixed(4)});"></span>`
                  }
                  <span class="ep-prog-head-wrap" style="transform: translateX(${(headRatio * 100).toFixed(3)}%);"><span class="ep-prog-head"></span></span>
                </div>
              </div>
            </div>

            <div class="ep-session-top-right">
              <span class="ep-session-clock num-tabular ${timerCls}" id="ep-quiz-clock" title="${isExam ? "Thời gian còn lại" : "Thời gian đã làm"}">${formatMmSs(timerSec)}</span>
            </div>
          </header>

          <div class="ep-session-body">
            <div class="ep-session-grid">
              <div class="ep-session-main">
                <div class="ep-session-qwrap" id="ep-session-qwrap">
                  <article class="ep-session-qcard">
                    <div class="ep-session-qmeta">
                      <div class="ep-session-qmeta-left">
                        <span class="ep-session-qid num-tabular">#${escapeHtml(String(q.id).slice(-10))}</span>
                        <span class="ep-session-topic-pill">${escapeHtml(topicLabel)}</span>
                        ${prevChipHtml}
                      </div>
                      <div class="ep-session-qmeta-actions">
                        <button type="button" class="ep-session-tool-btn ${qp.flagged ? "is-flagged" : ""}" id="btn-ep-quiz-flag" title="Đánh dấu câu này (F)">${qp.flagged ? "★ Đã đánh dấu" : "☆ Đánh dấu"}</button>
                        <button type="button" class="ep-session-tool-btn ${epQuizSession.showNoteBox || qp.note ? "is-noted" : ""}" id="btn-ep-quiz-note" title="Ghi chú cá nhân (N)">📝 Ghi chú</button>
                      </div>
                    </div>

                    <div class="ep-quiz-q">${stemHtml}</div>
                    <div class="ep-quiz-options">${optionsHtml}</div>

                    ${
                      it.revealed
                        ? `
                      <div class="ep-quiz-explain">
                        ${q.explanation ? `<div class="ep-quiz-explain-body"><strong>💡 Giải thích chi tiết:</strong><div>${q.explanation}</div></div>` : `<div class="ep-quiz-explain-body"><strong>Đáp án đúng: ${escapeHtml(q.correctAnswer)}</strong></div>`}
                        ${q.source ? `<div class="ep-anki-source" style="margin-top:0.5rem;">📚 Nguồn: ${escapeHtml(q.source)}</div>` : ""}
                        ${errorTagsHtml}
                      </div>
                    `
                        : ""
                    }

                    ${
                      epQuizSession.showNoteBox || qp.note || q.myNote
                        ? `
                      <div class="ep-anki-note-edit" style="margin-top:0.9rem;">
                        <label class="ep-ws-card-title" for="ep-quiz-mynote">GHI CHÚ CÁ NHÂN</label>
                        <textarea id="ep-quiz-mynote" class="input-control" rows="2" placeholder="Ghi chú riêng cho câu này...">${escapeHtml(qp.note !== undefined ? qp.note : q.myNote || "")}</textarea>
                      </div>
                    `
                        : ""
                    }
                  </article>
                </div>

                <div class="ep-session-bottombar">
                  <button type="button" class="btn btn-sm" id="btn-ep-quiz-prev" ${epQuizSession.idx === 0 ? "disabled" : ""}>← Câu trước</button>
                  <span class="ep-session-shortcuts">1–4 / A–D chọn · Space / Enter tiếp · ←/→ chuyển · F đánh dấu · N ghi chú</span>
                  ${primaryNextHtml}
                </div>
              </div>

              <aside class="ep-session-rail" aria-label="Danh sách câu hỏi">
                <div class="ep-session-rail-head">
                  <div>
                    <div class="ep-ws-card-title">BẢNG CÂU HỎI</div>
                    <div class="ep-session-rail-sub num-tabular">${answeredCount}/${totalQ} đã chọn</div>
                  </div>
                </div>

                <div class="ep-rail-filters" role="tablist" aria-label="Lọc câu hỏi">
                  ${[
                    { id: "all", label: "Tất cả" },
                    { id: "unanswered", label: "Chưa làm" },
                    { id: "flagged", label: "Đánh dấu" }
                  ]
                    .map((f) => `<button type="button" class="ep-rail-filter-btn ${navFilter === f.id ? "active" : ""}" data-quiz-nav-filter="${f.id}">${f.label}</button>`)
                    .join("")}
                </div>

                <div class="ep-quiz-nav-grid">${navDotsHtml}</div>

                <div class="ep-session-rail-foot">
                  ${
                    isExam && !epQuizSession.submitted
                      ? `<button type="button" class="btn btn-primary ep-rail-cta" id="btn-ep-quiz-submit">Nộp bài (${answeredCount}/${totalQ})</button>`
                      : `<button type="button" class="btn btn-primary ep-rail-cta" id="btn-ep-quiz-finish">Hoàn thành &amp; Xem thống kê</button>`
                  }
                </div>
              </aside>
            </div>
          </div>
          ${
            epZoomedImageSrc
              ? `<div class="ep-img-lightbox" id="ep-img-lightbox" role="dialog" aria-modal="true" aria-label="Phóng to hình ảnh">
                   <img src="${escapeHtml(epZoomedImageSrc)}" alt="Hình minh họa phóng to" />
                 </div>`
              : ""
          }
        </div>
      `;

      if (epQuizSession.lastAnimDir !== 0 && !prefersReducedMotion()) {
        const qWrap = document.getElementById("ep-session-qwrap");
        const dir = epQuizSession.lastAnimDir;
        epQuizSession.lastAnimDir = 0;
        if (qWrap && typeof qWrap.animate === "function") {
          qWrap.animate(
            [
              { opacity: 0, transform: `translate3d(${dir * 12}px, 0, 0)` },
              { opacity: 1, transform: "translate3d(0, 0, 0)" }
            ],
            { duration: 175, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
          );
        }
      }
      return;
    }

    root.innerHTML = "";
  }

  function renderExamPrepWrongReviewView(subject, lessons) {
    const bank = ExamPrepBank.getSubjectData(subject.id);
    const mcqs = bank.mcqs || [];
    const today = getTodayISO();
    const dailyLimit = examPrepOptions.dailyNewLimit || 20;

    let reviewDue = 0;
    let newDue = 0;
    let unseenCount = 0;
    let learningCount = 0;
    let reviewingCount = 0;
    let masteredCount = 0;

    mcqs.forEach((q) => {
      const p = epProgress.qProgress[q.id];
      if (!p || !p.attempts) {
        unseenCount++;
        return;
      }
      if (!p.lastCorrect || p.flagged) {
        const iv = p.srs ? p.srs.intervalDays || 0 : 0;
        if (iv === 0) newDue++;
        else if (!p.srs.dueDate || p.srs.dueDate <= today) reviewDue++;
      }
      const iv = p.srs ? p.srs.intervalDays || 0 : 0;
      if (iv === 0) learningCount++;
      else if (iv < 14) reviewingCount++;
      else masteredCount++;
    });

    newDue = Math.min(newDue, dailyLimit);
    const totalDue = reviewDue + newDue;
    const totalCards = mcqs.length;
    const doneRatio = totalCards > 0 ? Math.min(1, (totalCards - totalDue) / totalCards) : 0;
    const circumference = 276.46;
    const offset = totalDue === 0 ? circumference : circumference * (1 - doneRatio);

    const getShortLessonLabel = (l) => {
      if (/^phụ lục/i.test(l.title)) return "Phụ lục";
      const m = /^(Bài\s*\d+)/i.exec(l.title);
      return m ? m[1] : l.title;
    };

    return `
      <div class="ep-sr-wrap">
        <section class="ep-ws-card ep-sr-hero">
          <div class="ep-sr-ring-wrap">
            <svg viewBox="0 0 100 100" aria-hidden="true">
              <circle class="ep-sr-ring-track" cx="50" cy="50" r="44"></circle>
              <circle class="ep-sr-ring-fill" cx="50" cy="50" r="44" stroke-dasharray="${circumference}" stroke-dashoffset="${offset.toFixed(1)}"></circle>
            </svg>
            <div class="ep-sr-ring-center">
              <strong>${totalDue}</strong>
              <span>còn lại</span>
            </div>
          </div>
          <div class="ep-sr-hero-body">
            <div class="ep-ws-card-title">HÔM NAY</div>
            <p class="ep-sr-headline num-tabular">Hôm nay cần ôn ${totalDue} câu.</p>
            <div class="ep-sr-pills">
              <span class="ep-sr-pill is-blue">${reviewDue} đến hạn ôn lại</span>
              <span class="ep-sr-pill is-amber">${newDue} câu mới · tối đa ${dailyLimit}/ngày</span>
            </div>
            <button type="button" class="btn ep-start-btn" id="btn-ep-start-sr" ${totalDue === 0 ? "disabled" : ""}>Bắt đầu ôn · ${totalDue} câu →</button>
          </div>
        </section>

        <div class="ep-sr-mid-grid">
          <section class="ep-ws-card">
            <h3 class="ep-ws-card-title">LỊCH ÔN 14 NGÀY TỚI</h3>
            <div class="ep-empty-box" style="margin-top: 0.85rem; padding: 2.2rem 1rem;">
              Chưa có câu nào được hẹn ôn. Ôn xong lượt đầu, lịch các ngày tới sẽ hiện ở đây.
            </div>
          </section>

          <section class="ep-ws-card">
            <h3 class="ep-ws-card-title">MỨC ĐỘ NHỚ · 0 CÂU</h3>
            <div class="ep-sr-legend">
              <span><i style="background:#f59e0b"></i> Chưa ôn <strong>0</strong></span>
              <span><i style="background:#f87171"></i> Đang học lại <strong>0</strong></span>
              <span><i style="background:#38bdf8"></i> Đang nhớ <strong>0</strong></span>
              <span><i style="background:#4ade80"></i> Nhớ chắc <strong>0</strong></span>
            </div>
            ${
              lessons.length > 0
                ? `<div class="ep-sr-mem-list">
                    ${lessons
                      .map(
                        (l) => `
                      <div class="ep-sr-mem-row" title="${escapeHtml(l.title)} · Chưa ôn: 0, Học lại: 0, Đang nhớ: 0, Nhớ chắc: 0">
                        <span>${escapeHtml(getShortLessonLabel(l))}</span>
                        <div class="ep-sr-mem-bar"></div>
                        <span class="num-tabular" style="text-align:right;color:var(--text-muted);">0</span>
                      </div>
                    `
                      )
                      .join("")}
                  </div>`
                : `<div class="ep-empty-box">Chưa có danh sách bài học cho môn này.</div>`
            }
          </section>
        </div>

        <section class="ep-ws-card">
          <h3 class="ep-ws-card-title">CÁCH HOẠT ĐỘNG</h3>
          <div class="ep-sr-how-grid">
            <div class="ep-sr-how-item">
              <span class="ep-sr-how-icon" style="color:var(--amber-accent);">⚠</span>
              <div>
                <strong>Sai hoặc đánh dấu là vào hàng</strong>
                <p>Câu bạn làm sai hay đánh dấu ở bất kỳ đâu sẽ vào đây. Mỗi ngày mở thêm một số câu mới để hàng ôn không dồn quá tải.</p>
              </div>
            </div>
            <div class="ep-sr-how-item">
              <span class="ep-sr-how-icon" style="color:#818cf8;">☑</span>
              <div>
                <strong>Làm lại rồi tự chấm</strong>
                <p>Chọn sai thì tính là Quên. Chọn đúng thì bấm mức bạn nhớ: Nhớ một phần, Nhớ có cố gắng hay Rất dễ nhớ. Mỗi nút ghi sẵn bao lâu nữa câu quay lại.</p>
              </div>
            </div>
            <div class="ep-sr-how-item">
              <span class="ep-sr-how-icon" style="color:var(--brand-primary);">〰</span>
              <div>
                <strong>Nhớ càng chắc, lần sau càng xa</strong>
                <p>Khoảng ôn giãn dần, ví dụ 1 ngày, 4 ngày, 2 tuần, 1 tháng, để bạn ôn đúng lúc sắp quên. Làm sai câu đó ở Luyện tập hay Thi thử thì nó đến hạn lại ngay. Môn có ngày thi thì không câu nào hẹn sau ngày thi.</p>
              </div>
            </div>
          </div>
        </section>

        <div class="ep-sr-stepper-bar">
          <strong>Câu mới mỗi ngày</strong>
          <div class="ep-sr-stepper">
            <button type="button" data-ep-daily-step="-5" aria-label="Giảm giới hạn mỗi ngày">−</button>
            <span id="ep-daily-limit-val">${dailyLimit}</span>
            <button type="button" data-ep-daily-step="5" aria-label="Tăng giới hạn mỗi ngày">+</button>
          </div>
          <span>Câu đến hạn ôn lại luôn được ôn hết, không tính vào giới hạn này.</span>
        </div>
      </div>
    `;
  }

  function renderExamPrepStatsView(subject, lessons) {
    const subTabs = [
      { id: "overview", label: "Tổng quan" },
      { id: "weak", label: "Chỗ yếu" },
      { id: "by_exam", label: "Theo đề" },
      { id: "history", label: "Lịch sử" }
    ];
    const totalQ = Number(subject.questions) || 0;
    const circumference = 276.46;

    let bodyHtml = "";
    if (examPrepStatsSubTab === "overview") {
      bodyHtml = `
        <p class="ep-stats-caption">Tính theo lần làm gần nhất của mỗi câu. Thi thử được ghi điểm sau khi nộp bài, luyện tập được ghi ngay khi chọn đáp án.</p>
        <div class="ep-stats-hero-grid">
          <section class="ep-ws-card ep-stats-ring-card">
            <div class="ep-sr-ring-wrap">
              <svg viewBox="0 0 100 100" aria-hidden="true">
                <circle class="ep-sr-ring-track" cx="50" cy="50" r="44"></circle>
                <circle class="ep-sr-ring-fill" cx="50" cy="50" r="44" stroke-dasharray="${circumference}" stroke-dashoffset="${circumference}"></circle>
              </svg>
              <div class="ep-sr-ring-center"><strong>0%</strong></div>
            </div>
            <div>
              <div class="num-tabular" style="font-size:1.85rem;color:var(--text-primary);">0 <span style="font-size:1rem;color:var(--text-muted);font-weight:600;">/ ${totalQ}</span></div>
              <div style="font-size:0.84rem;color:var(--text-secondary);">câu đã làm</div>
              <div class="num-tabular" style="font-size:0.8rem;color:var(--text-muted);margin-top:0.2rem;font-weight:500;">còn ${totalQ} câu chưa làm</div>
            </div>
          </section>

          <div style="display:flex;flex-direction:column;gap:0.85rem;">
            <div class="ep-stats-mini-grid">
              <div class="ep-stats-mini-card">
                <div class="ep-stats-mini-val" style="color:var(--brand-primary);">0%</div>
                <div class="ep-ws-kpi-label">đúng ở lần gần nhất</div>
              </div>
              <div class="ep-stats-mini-card">
                <div class="ep-stats-mini-val" style="color:var(--rose-accent);">0</div>
                <div class="ep-ws-kpi-label">câu đang sai</div>
              </div>
              <div class="ep-stats-mini-card">
                <div class="ep-stats-mini-val">—</div>
                <div class="ep-ws-kpi-label">điểm TB 5 lần thi gần nhất</div>
              </div>
            </div>

            <section class="ep-ws-card" style="padding:0.95rem 1.1rem;">
              <h3 class="ep-ws-card-title">BÀI CẦN ÔN NHẤT</h3>
              <div style="font-size:0.82rem;color:var(--text-muted);margin-top:0.45rem;">Chưa có dữ liệu làm bài. Bấm một bài sau khi làm để luyện ngay các câu chưa đúng.</div>
            </section>
          </div>
        </div>

        <div class="ep-sr-mid-grid">
          <section class="ep-ws-card">
            <h3 class="ep-ws-card-title">ĐỘ CHÍNH XÁC MỖI LƯỢT CHỌN</h3>
            <div class="ep-stats-3col">
              <div class="ep-stats-subbox"><strong class="num-tabular">-</strong><div class="ep-ws-kpi-label">Hôm nay · đúng 0/0 lượt</div></div>
              <div class="ep-stats-subbox"><strong class="num-tabular">-</strong><div class="ep-ws-kpi-label">7 ngày qua · đúng 0/0 lượt</div></div>
              <div class="ep-stats-subbox"><strong class="num-tabular">-</strong><div class="ep-ws-kpi-label">Từ trước đến nay · 0/0 lượt</div></div>
            </div>
            <div class="ep-lesson-footnote" style="margin-top:0.6rem;">Tính mọi lượt chọn, kể cả làm lại. Theo từng bài: xem mục Chỗ yếu.</div>
          </section>

          <section class="ep-ws-card">
            <h3 class="ep-ws-card-title">THỜI GIAN MỖI CÂU</h3>
            <div class="ep-stats-3col">
              <div class="ep-stats-subbox"><strong class="num-tabular">0 giây</strong><div class="ep-ws-kpi-label">Trung bình · 0 lượt</div></div>
              <div class="ep-stats-subbox"><strong class="num-tabular">0 giây</strong><div class="ep-ws-kpi-label">Khi làm đúng · 0 lượt</div></div>
              <div class="ep-stats-subbox"><strong class="num-tabular">0 giây</strong><div class="ep-ws-kpi-label">Khi làm sai · 0 lượt</div></div>
            </div>
            <div class="ep-lesson-footnote" style="margin-top:0.6rem;">Từ lúc câu hiện ra đến khi chọn đáp án.</div>
          </section>
        </div>
      `;
    } else if (examPrepStatsSubTab === "weak") {
      const metrics = [
        { id: "wrong", label: "Câu đang sai", desc: "Số câu mà lần làm gần nhất bạn trả lời sai." },
        { id: "accuracy", label: "Tỷ lệ đúng", desc: "Tỷ lệ câu trả lời đúng theo từng bài." },
        { id: "turn_acc", label: "Chính xác mỗi lượt", desc: "Tỷ lệ chọn đúng tính trên mọi lượt làm." },
        { id: "time", label: "Thời gian mỗi câu", desc: "Thời gian trung bình mỗi câu theo bài." }
      ];
      const activeMetric = metrics.find((m) => m.id === examPrepWeakMetric) || metrics[0];
      bodyHtml = `
        <section class="ep-ws-card">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.65rem;">
            <h3 class="ep-ws-card-title">THEO BÀI</h3>
            <div class="ep-filter-pills">
              ${metrics.map((m) => `<button type="button" class="ep-filter-pill ${examPrepWeakMetric === m.id ? "active" : ""}" data-ep-weak-metric="${m.id}">${m.label}</button>`).join("")}
            </div>
          </div>
          <p class="ep-stats-caption" style="margin-top:0.45rem;">${activeMetric.desc}</p>
          ${
            lessons.length > 0
              ? `<div class="ep-lesson-list" style="margin-top:0.65rem;">
                  ${lessons
                    .map(
                      (l) => `
                    <div class="ep-lesson-row">
                      <div class="ep-lesson-row-title">${escapeHtml(l.title)}</div>
                      <div class="ep-lesson-row-bar"><span style="width:0%"></span></div>
                      <div class="ep-lesson-row-num num-tabular">0</div>
                      <div class="ep-lesson-row-pct num-tabular">${examPrepWeakMetric === "time" ? "0s" : "0%"}</div>
                    </div>
                  `
                    )
                    .join("")}
                </div>`
              : `<div class="ep-empty-box" style="margin-top:0.75rem;">Chưa có danh sách bài học cho môn này.</div>`
          }
        </section>

        <div class="ep-sr-mid-grid">
          <section class="ep-ws-card">
            <h3 class="ep-ws-card-title">CÂU SAI NHIỀU LẦN NHẤT</h3>
            <div class="ep-empty-box" style="margin:0.75rem 0;">Chưa có câu nào sai nhiều lần.</div>
            <button type="button" class="btn btn-primary btn-sm" disabled>Luyện 10 câu này</button>
          </section>
          <section class="ep-ws-card">
            <h3 class="ep-ws-card-title">CÂU TỐN THỜI GIAN NHẤT</h3>
            <div class="ep-empty-box" style="margin:0.75rem 0;">Chưa có dữ liệu thời gian trả lời câu hỏi.</div>
            <button type="button" class="btn btn-primary btn-sm" disabled>Luyện 10 câu này</button>
          </section>
        </div>
      `;
    } else if (examPrepStatsSubTab === "by_exam") {
      bodyHtml = `
        <section class="ep-ws-card">
          <h3 class="ep-ws-card-title">ĐIỂM CÁC LẦN THI THỬ</h3>
          <div class="ep-empty-box" style="margin-top:0.75rem;padding:2.2rem 1rem;">Chưa có lượt thi thử nào để vẽ biểu đồ điểm (thang 0–10).</div>
        </section>
        <section class="ep-ws-card">
          <h3 class="ep-ws-card-title">THEO ĐỀ</h3>
          <div class="ep-table-wrap" style="margin-top:0.65rem;">
            <table class="ep-table">
              <thead><tr><th>ĐỀ</th><th>SỐ CÂU</th><th>ĐÃ LÀM</th><th>ĐÚNG</th><th></th></tr></thead>
              <tbody><tr><td colspan="5" style="text-align:center;color:var(--text-muted);padding:1.4rem;">Chưa có đề nào cho môn này.</td></tr></tbody>
            </table>
          </div>
        </section>
      `;
    } else {
      bodyHtml = `
        <section class="ep-ws-card">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.65rem;">
            <div class="ep-filter-pills">
              ${[
                { id: "all", label: "Tất cả (0)" },
                { id: "exam", label: "Thi thử (0)" },
                { id: "practice", label: "Luyện tập (0)" }
              ]
                .map((f) => `<button type="button" class="ep-filter-pill ${examPrepHistoryFilter === f.id ? "active" : ""}" data-ep-hist-filter="${f.id}">${f.label}</button>`)
                .join("")}
            </div>
            <button type="button" class="btn btn-sm" data-ep-quick="import-session">Nhập phiên được chia sẻ</button>
          </div>
          <div class="ep-table-wrap" style="margin-top:0.85rem;">
            <table class="ep-table">
              <thead><tr><th>THỜI GIAN</th><th>LOẠI</th><th>KẾT QUẢ</th><th>LÀM TRONG</th><th></th></tr></thead>
              <tbody><tr><td colspan="5" style="text-align:center;color:var(--text-muted);padding:1.6rem;">Chưa có lịch sử làm bài nào.</td></tr></tbody>
            </table>
          </div>
        </section>
      `;
    }

    return `
      <div class="ep-stats-wrap">
        <div class="ep-stats-subnav" role="tablist" aria-label="Mục thống kê">
          <span class="ep-stats-indicator" aria-hidden="true"></span>
          ${subTabs.map((t) => `<button type="button" class="ep-stats-subtab ${examPrepStatsSubTab === t.id ? "active" : ""}" data-ep-stats-tab="${t.id}">${t.label}</button>`).join("")}
        </div>
        ${bodyHtml}
        ${renderEpBackupCenterHtml(subject)}
      </div>
    `;
  }

  function formatEpRelativeTime(isoStr) {
    if (!isoStr) return "";
    const t = Date.parse(isoStr);
    if (!Number.isFinite(t)) return "";
    const diffMs = Math.max(0, Date.now() - t);
    const mins = Math.floor(diffMs / 60000);
    if (mins < 1) return "Vừa xong";
    if (mins < 60) return `${mins} phút trước`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours} giờ trước`;
    const days = Math.floor(hours / 24);
    return `${days} ngày trước`;
  }

  function renderEpBackupCenterHtml(subject) {
    const lastBackupRel = formatEpRelativeTime(epSyncMeta.lastBackupAt);
    const daysSinceBackup = epSyncMeta.lastBackupAt
      ? (Date.now() - Date.parse(epSyncMeta.lastBackupAt)) / 86400000
      : Infinity;
    const hasAnyData = epBankCache.size > 0 || (epProgress.sessions || []).length > 0 || Object.keys(epProgress.qProgress || {}).length > 0;
    const needsBackupWarn = hasAnyData && (!epSyncMeta.lastBackupAt || daysSinceBackup >= 3 || (epSyncMeta.sessionsSinceBackup || 0) >= 5);

    const hasGist = Boolean(syncCfg.token && syncCfg.gistId);
    const lastGistRel = formatEpRelativeTime(epSyncMeta.lastSyncedAt);
    const gistStatusText = hasGist
      ? epSyncMeta.pendingPush
        ? "Đang có thay đổi Tab 9 chờ đẩy lên Gist"
        : lastGistRel
        ? `Đã đồng bộ Gist Tab 9 · ${lastGistRel}`
        : `Đã kết nối Gist (${EP_GIST_FILENAME})`
      : "Chưa kết nối GitHub Gist (cài đặt tại mục Đồng bộ Cloud)";

    const p = epPendingJsonPreview;
    const previewHtml = p
      ? `
        <div class="ep-backup-preview">
          <div class="ep-backup-preview-head">
            <div>
              <div class="ep-backup-preview-title">📄 Xem trước file: <strong>${escapeHtml(p.filename)}</strong></div>
              <div class="ep-backup-preview-meta num-tabular">
                ${escapeHtml(p.stats.scopeLabel)} · Thiết bị: ${escapeHtml(p.stats.deviceName)} · Xuất lúc: ${p.stats.exportedAt ? new Date(p.stats.exportedAt).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" }) : "—"} (v${escapeHtml(p.stats.appVersion)})
              </div>
            </div>
            <button type="button" class="btn btn-sm" id="btn-ep-json-cancel">Hủy</button>
          </div>
          <div class="ep-backup-diff-grid num-tabular">
            <div class="ep-backup-diff-item"><strong>${p.stats.subjectCount}</strong><span>Môn có đề</span></div>
            <div class="ep-backup-diff-item"><strong>${p.stats.mcqCount + p.stats.cardCount}</strong><span>Câu hỏi &amp; thẻ (${p.stats.mediaCount} ảnh)</span></div>
            <div class="ep-backup-diff-item"><strong>${p.stats.sessionCount}</strong><span>Phiên làm bài</span></div>
            <div class="ep-backup-diff-item"><strong>${p.stats.attemptedCount}</strong><span>Câu đã làm</span></div>
            <div class="ep-backup-diff-item"><strong>${p.stats.flaggedCount}</strong><span>Đánh dấu</span></div>
            <div class="ep-backup-diff-item"><strong>${p.stats.noteCount}</strong><span>Ghi chú</span></div>
          </div>
          <div class="ep-backup-preview-actions">
            <button type="button" class="btn btn-primary btn-sm" id="btn-ep-json-apply-merge">Gộp thông minh (Khuyên dùng)</button>
            <button type="button" class="btn btn-sm ep-btn-danger-outline" id="btn-ep-json-apply-replace">Ghi đè toàn bộ</button>
          </div>
        </div>
      `
      : "";

    const undoHtml = epUndoSnapshot
      ? `
        <div class="ep-backup-undo-bar">
          <span>Đã nhập dữ liệu từ file JSON. Nếu cần quay lại trạng thái ngay trước khi nhập:</span>
          <button type="button" class="btn btn-sm" id="btn-ep-json-undo">↶ Hoàn tác lần nhập vừa rồi</button>
        </div>
      `
      : "";

    return `
      <section class="ep-ws-card ep-backup-center" id="ep-backup-center">
        <div class="ep-backup-head">
          <div>
            <h3 class="ep-ws-card-title">SAO LƯU &amp; ĐỒNG BỘ DỮ LIỆU (TAB 9)</h3>
            <p class="ep-stats-caption" style="margin-top:0.25rem;">Đồng bộ bộ câu hỏi, ảnh, tiến độ &amp; lịch ôn SRS giữa Laptop, iPad và Điện thoại.</p>
          </div>
          <span class="ep-backup-status-pill ${needsBackupWarn ? "is-warn" : "is-ok"} num-tabular">
            ${lastBackupRel ? `Sao lưu JSON: ${lastBackupRel}` : "Chưa sao lưu JSON"}
            ${epSyncMeta.sessionsSinceBackup > 0 ? ` · ${epSyncMeta.sessionsSinceBackup} phiên mới` : ""}
          </span>
        </div>

        <div class="ep-backup-gist-strip">
          <div class="ep-backup-gist-info">
            <span class="ep-backup-gist-dot ${hasGist ? (epSyncMeta.pendingPush ? "is-pending" : "is-ok") : ""}" aria-hidden="true"></span>
            <span class="num-tabular">${escapeHtml(gistStatusText)}</span>
          </div>
          ${
            hasGist
              ? `<div class="ep-backup-gist-btns">
                   <button type="button" class="btn btn-sm" id="btn-ep-gist-push">↑ Đẩy Tab 9 lên Cloud</button>
                   <button type="button" class="btn btn-sm" id="btn-ep-gist-pull">↓ Tải Tab 9 từ Cloud</button>
                 </div>`
              : ""
          }
        </div>

        <div class="ep-backup-actions-grid">
          <div class="ep-backup-action-box">
            <div class="ep-backup-box-title">Xuất sao lưu (.json)</div>
            <div class="ep-backup-box-sub">Lưu hoặc copy toàn bộ bộ đề, ảnh, câu sai, đánh dấu, ghi chú và lịch sử làm bài.</div>
            <div class="ep-backup-btn-row">
              <button type="button" class="btn btn-sm btn-primary" id="btn-ep-export-all-json">↓ Xuất toàn bộ Tab 9</button>
              <button type="button" class="btn btn-sm" id="btn-ep-export-subj-json">↓ Chỉ xuất môn ${escapeHtml(subject.title)}</button>
              <button type="button" class="btn btn-sm" id="btn-ep-copy-all-json">📋 Copy mã JSON</button>
            </div>
          </div>

          <div class="ep-backup-action-box ep-json-dropzone" id="ep-json-dropzone">
            <div class="ep-backup-box-title">Nhập file hoặc dán mã JSON</div>
            <div class="ep-backup-box-sub">Chọn/kéo thả file .json hoặc dán trực tiếp mã JSON để xem trước và Gộp / Ghi đè.</div>
            <div class="ep-backup-btn-row">
              <label class="btn btn-sm ep-json-file-label" for="ep-json-import-input">↑ Chọn file .json</label>
              <input type="file" id="ep-json-import-input" accept=".json,application/json" style="display:none;" />
            </div>
            <div class="ep-json-paste-row">
              <textarea id="ep-json-paste-input" class="ep-json-paste-input" rows="2" placeholder="Hoặc dán mã JSON vào đây..."></textarea>
              <button type="button" class="btn btn-sm" id="btn-ep-json-paste-preview">Xem trước mã</button>
            </div>
          </div>
        </div>

        ${previewHtml}
        ${undoHtml}
      </section>
    `;
  }

  function renderExamPrepSubjectDetail(subject) {
    const lessons = EXAM_PREP_LESSONS[subject.id] || [];
    const glands = EXAM_PREP_GLANDS[subject.id] || [];
    const live = getSubjectLiveSummary(subject);
    const totalQuestions = subject.isOsce ? subject.cases || 0 : live.totalMcq || subject.questions || 0;
    const totalExams = subject.exams || 0;
    const unitLabel = subject.isOsce ? "ca" : "câu";

    const subtitleText = subject.isOsce
      ? `${examPrepYear} · 0 ca · 0 trạm`
      : `${examPrepYear} · ${totalQuestions} câu · ${totalExams} đề · ${live.totalCards} thẻ Anki`;

    const schedDetail = resolveSubjectSchedule(subject);
    const cdDetail = !subject.completed ? schedDetail.countdown : null;
    const isDetailDone = schedDetail.isCompleted;
    const dateBtnLabel = schedDetail.examDateLabel || "Chưa có lịch · Đặt ngày";
    const dateBtnHtml = `<button type="button" class="ep-ws-date-edit-btn" data-ep-edit-date="${escapeHtml(subject.id)}" title="Bấm để sửa ngày giờ thi riêng cho Tab 9">${escapeHtml(dateBtnLabel)}</button>`;
    const datePopoverHtml =
      examPrepEditingDateSubjectId === subject.id
        ? `<div class="ep-ws-date-popover" role="dialog" aria-label="Chỉnh ngày giờ thi">
             <div class="ep-ws-date-popover-row">
               <input type="date" id="ep-custom-date-input" class="input-control mono" value="${escapeHtml(schedDetail.date || "")}" aria-label="Ngày thi" />
               <input type="time" id="ep-custom-time-input" class="input-control mono" value="${escapeHtml(schedDetail.time || "07:30")}" aria-label="Giờ thi" />
             </div>
             <div class="ep-ws-date-popover-actions">
               ${schedDetail.isCustom ? `<button type="button" class="btn btn-ghost btn-sm" id="btn-ep-reset-date">Theo Lịch</button>` : ""}
               <button type="button" class="btn btn-ghost btn-sm" id="btn-ep-cancel-date">Hủy</button>
               <button type="button" class="btn btn-primary btn-sm" id="btn-ep-save-date">Lưu</button>
             </div>
           </div>`
        : "";
    const countdownPillHtml = `
      <div class="ep-ws-countdown-wrap">
        ${
          isDetailDone
            ? `<div class="ep-ws-countdown is-done"><span>✓ Đã thi xong</span><span class="ep-ws-cd-sep">·</span>${dateBtnHtml}</div>`
            : cdDetail
              ? `<div class="ep-ws-countdown" data-ep-countdown="${escapeHtml(schedDetail.examDateTime)}"><span>🕒 Thi sau <strong class="ep-cd-text">${escapeHtml(cdDetail.label)}</strong></span><span class="ep-ws-cd-sep">·</span>${dateBtnHtml}</div>`
              : `<div class="ep-ws-countdown"><span>🕒</span>${dateBtnHtml}</div>`
        }
        ${datePopoverHtml}
      </div>
    `;

    const modeTabs = [
      { id: "practice", icon: "◫", label: "Luyện tập" },
      { id: "anki", icon: "❏", label: "Anki", badge: live.totalCards > 0 ? live.dueCardsCount : undefined },
      { id: "wrong", icon: "↺", label: "Ôn tập câu sai", badge: live.dueWrongCount },
      { id: "exam", icon: "⏱", label: "Thi thử" },
      { id: "stats", icon: "📊", label: "Thống kê" }
    ];

    const modeDescMap = {
      practice: "Luyện tập: chọn xong là hiện đáp án, giải thích và nguồn slide ngay. Đổi chế độ ở thanh tab phía trên.",
      anki: "Anki: ôn thẻ ghi nhớ theo thuật toán lặp lại ngắt quãng.",
      wrong: "Ôn tập câu sai: tập trung các câu làm sai hoặc đã đánh dấu gần đây.",
      exam: "Thi thử: làm hết rồi nộp bài, đáp án hiện một lần lúc chấm điểm. Đổi chế độ ở thanh tab phía trên.",
      stats: "Thống kê: theo dõi tỷ lệ đúng, tốc độ làm bài và tiến độ từng chuyên đề."
    };

    const modeTabsHtml = modeTabs
      .map(
        (m) => `
      <button type="button" class="ep-mode-tab ${examPrepMode === m.id ? "active" : ""}" data-ep-mode="${m.id}">
        <span aria-hidden="true">${m.icon}</span>
        <span>${m.label}</span>
        ${typeof m.badge === "number" ? `<span class="ep-mode-badge mono">${m.badge}</span>` : ""}
      </button>
    `
      )
      .join("");

    const filteredLessons = examPrepSearch.trim()
      ? lessons.filter((l) => l.title.toLowerCase().includes(examPrepSearch.trim().toLowerCase()))
      : lessons;

    const getShortLessonLabel = (l) => {
      if (/^phụ lục/i.test(l.title)) return "Phụ lục";
      const m = /^(Bài\s*\d+)/i.exec(l.title);
      return m ? m[1] : l.title;
    };

    const bankMcqs = ExamPrepBank.getSubjectData(subject.id).mcqs || [];
    const unassignedCount = bankMcqs.filter((q) => !q.skipLessonMatch && resolveMcqLessonNum(q, lessons) === 0).length;
    const lessonStatsMap = new Map(lessons.map((l) => [l.num, getLessonLiveStats(subject, l)]));
    const selectedLessonsTotal = lessons
      .filter((l) => examPrepSelectedLessons.has(l.num))
      .reduce((sum, l) => sum + ((lessonStatsMap.get(l.num) || {}).total || 0), 0);

    const assignBarHtml =
      unassignedCount > 0 && lessons.length > 0
        ? `
        <div class="ep-assign-bar">
          <span class="ep-assign-label">Có <strong class="mono">${unassignedCount}</strong> câu chưa gán bài → Gán vào:</span>
          <select id="ep-assign-lesson-select" class="select-control" aria-label="Chọn bài để gán câu hỏi">
            ${lessons.map((l) => `<option value="${l.num}" ${l.num === 13 ? "selected" : ""}>${escapeHtml(l.title)}</option>`).join("")}
          </select>
          <button type="button" class="btn btn-sm btn-primary" id="btn-ep-assign-lesson">Gán ngay</button>
        </div>
      `
        : "";

    const allDecksMap = new Map();
    bankMcqs.forEach((q) => {
      const deckName = q.deckTag || q.source || "Bộ câu hỏi khác";
      const grp = q.examGroup || (/pretest/i.test(deckName) ? "pretest" : /slide/i.test(deckName) ? "slide" : /đề thi|cuối kỳ|giữa kỳ/i.test(deckName) ? "past" : "other");
      const mapKey = `${grp}::${deckName}`;
      if (!allDecksMap.has(mapKey)) {
        allDecksMap.set(mapKey, { key: mapKey, name: deckName, group: grp, lessonNum: q.lessonNum || 0, total: 0, done: 0, correct: 0 });
      }
      const d = allDecksMap.get(mapKey);
      d.total++;
      const qp = epProgress.qProgress[q.id];
      if (qp && qp.attempts > 0) {
        d.done++;
        if (qp.lastCorrect) d.correct++;
      }
    });
    const allDecksList = Array.from(allDecksMap.values()).map((d) => ({
      ...d,
      status: d.done === 0 ? "todo" : d.done >= d.total ? "done" : "doing"
    }));
    const searchQ = (examPrepSearch || "").trim().toLowerCase();
    const visibleDecks = allDecksList.filter((d) => {
      if (examPrepFilter !== "all" && d.status !== examPrepFilter) return false;
      if (searchQ && !d.name.toLowerCase().includes(searchQ)) return false;
      return true;
    });
    const filterCounts = {
      all: allDecksList.length,
      todo: allDecksList.filter((d) => d.status === "todo").length,
      doing: allDecksList.filter((d) => d.status === "doing").length,
      done: allDecksList.filter((d) => d.status === "done").length
    };
    const selectedDecksTotal = allDecksList
      .filter((d) => examPrepSelectedDecks.has(d.name))
      .reduce((acc, d) => acc + d.total, 0);

    const step2Html =
      examPrepSource === "by_lesson"
        ? `
        <div class="ep-step-head" style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;flex-wrap:wrap;">
          <div class="ep-step-title-wrap">
            <span class="ep-step-num">2</span>
            <span class="ep-step-title">BÀI</span>
          </div>
          <div style="display:inline-flex;align-items:center;gap:0.65rem;">
            <span class="ep-selection-info num-tabular">${examPrepSelectedLessons.size}/${lessons.length} bài · ${selectedLessonsTotal} câu</span>
            ${lessons.length > 0 ? `<button type="button" class="ep-select-all-link" id="btn-ep-select-all-lessons">${examPrepSelectedLessons.size === lessons.length ? "Bỏ chọn" : "Chọn tất cả"}</button>` : ""}
          </div>
        </div>
        ${assignBarHtml}
        ${
          filteredLessons.length > 0
            ? `<div class="ep-lesson-tiles">
                ${filteredLessons
                  .map((l) => {
                    const checked = examPrepSelectedLessons.has(l.num);
                    const lStats = lessonStatsMap.get(l.num) || { total: 0, done: 0, pct: 0 };
                    return `
                    <label class="ep-lesson-tile ${checked ? "selected" : ""}" title="${escapeHtml(l.title)}">
                      <input type="checkbox" data-ep-lesson-pick="${l.num}" ${checked ? "checked" : ""} />
                      <div class="ep-lesson-tile-top">
                        <span class="ep-lesson-tile-name">${escapeHtml(getShortLessonLabel(l))}</span>
                        <span class="ep-lesson-tile-dot" aria-hidden="true"></span>
                      </div>
                      <div class="ep-lesson-tile-count num-tabular">${lStats.total} câu</div>
                    </label>
                  `;
                  })
                  .join("")}
              </div>`
            : `<div class="ep-empty-box">Chưa có bài học nào cho môn này.</div>`
        }
      `
        : `
        <div class="ep-step-head">
          <div class="ep-step-title-wrap">
            <span class="ep-step-num">2</span>
            <span class="ep-step-title">ĐỀ</span>
          </div>
        </div>
        <div class="ep-search-row">
          <span class="ep-selection-info num-tabular">${examPrepSelectedDecks.size > 0 ? `Đã chọn ${examPrepSelectedDecks.size} đề · ${selectedDecksTotal} câu` : `Chưa chọn đề nào (${allDecksList.length} đề khả dụng)`}</span>
          <div class="ep-search-box">
            <span aria-hidden="true">🔍</span>
            <input type="search" id="ep-ws-search" value="${escapeHtml(examPrepSearch)}" placeholder="Tìm đề..." aria-label="Tìm đề" />
          </div>
        </div>
        <div class="ep-filter-row">
          <div class="ep-filter-pills">
            ${[
              { id: "all", label: "Tất cả", count: filterCounts.all },
              { id: "todo", label: "Chưa làm", count: filterCounts.todo },
              { id: "doing", label: "Đang làm dở", count: filterCounts.doing },
              { id: "done", label: "Đã làm hết", count: filterCounts.done }
            ]
              .map(
                (f) =>
                  `<button type="button" class="ep-filter-pill ${examPrepFilter === f.id ? "active" : ""}" data-ep-filter="${f.id}">${f.label} <span class="mono">${f.count}</span></button>`
              )
              .join("")}
          </div>
          <button type="button" class="ep-select-all-link" id="btn-ep-select-all">${visibleDecks.length > 0 && visibleDecks.every((d) => examPrepSelectedDecks.has(d.name)) ? "Bỏ chọn tất cả" : "Chọn tất cả đề đang hiện"}</button>
        </div>
        <div class="ep-exam-groups">
          ${[
            { id: "past", label: "Đề thi các năm" },
            { id: "pretest", label: "Pretest" },
            { id: "slide", label: "Bài tập slide" },
            { id: "other", label: "Đề và bộ câu hỏi khác" }
          ]
            .map((g) => {
              const groupDecks = visibleDecks.filter((d) => d.group === g.id);
              const isOpen = Boolean(examPrepOpenGroups[g.id]);
              const missingPretestLessons =
                g.id === "pretest" && subject.id === "y3-co-xuong-khop" && lessons.length > 0
                  ? lessons.filter((l) => !groupDecks.some((d) => d.lessonNum === l.num) && (!searchQ || l.title.toLowerCase().includes(searchQ)))
                  : [];
              const decksBodyHtml =
                groupDecks.length > 0 || missingPretestLessons.length > 0
                  ? `<div class="ep-exam-deck-list">
                      ${groupDecks
                        .map((d) => {
                          const checked = examPrepSelectedDecks.has(d.name);
                          return `
                          <label class="ep-exam-deck-row ${checked ? "selected" : ""}">
                            <input type="checkbox" data-ep-deck-pick="${escapeHtml(d.name)}" ${checked ? "checked" : ""} />
                            <span class="ep-exam-deck-name">${escapeHtml(d.name)}</span>
                            <span class="ep-exam-deck-meta num-tabular">${d.done}/${d.total} câu</span>
                          </label>
                        `;
                        })
                        .join("")}
                      ${missingPretestLessons
                        .map(
                          (l) => `
                        <div class="ep-exam-deck-row is-empty">
                          <span class="ep-exam-deck-name">${escapeHtml(l.title)}</span>
                          <span class="ep-exam-deck-meta">Chưa có pretest</span>
                        </div>
                      `
                        )
                        .join("")}
                    </div>`
                  : `Chưa có đề nào trong mục này.`;
              const allGroupSelected = groupDecks.length > 0 && groupDecks.every((d) => examPrepSelectedDecks.has(d.name));
              const someGroupSelected = groupDecks.some((d) => examPrepSelectedDecks.has(d.name));
              return `
              <div class="ep-exam-group ${isOpen ? "open" : ""}">
                <div class="ep-exam-group-head" data-ep-group="${g.id}" role="button" tabindex="0" aria-expanded="${isOpen ? "true" : "false"}">
                  <span class="ep-exam-group-left">
                    <button
                      type="button"
                      class="ep-exam-group-check ${allGroupSelected ? "is-checked" : someGroupSelected ? "is-indeterminate" : ""}"
                      data-ep-group-check="${g.id}"
                      ${groupDecks.length === 0 ? "disabled" : ""}
                      aria-label="Chọn tất cả đề trong mục ${g.label}"
                      title="${groupDecks.length === 0 ? "Chưa có đề trong mục này" : allGroupSelected ? "Bỏ chọn tất cả đề trong mục này" : "Chọn tất cả đề trong mục này"}"
                    ></button>
                    <strong>${g.label}</strong>
                    <span class="ep-exam-group-count mono">${groupDecks.length} đề</span>
                  </span>
                  <span class="ep-exam-group-chev" aria-hidden="true"></span>
                </div>
                ${isOpen ? `<div class="ep-exam-group-body">${decksBodyHtml}</div>` : ""}
              </div>
            `;
            })
            .join("")}
        </div>
      `;

    const glandsCardHtml =
      glands.length > 0
        ? `
        <section class="ep-ws-card">
          <div class="ep-ws-card-head">
            <h3 class="ep-ws-card-title">BẢN ĐỒ TUYẾN</h3>
          </div>
          <div class="ep-gland-layout">
            <div class="ep-gland-diagram">${renderEndocrineMapSvg(examPrepSelectedGland)}</div>
            <div class="ep-gland-list">
              ${glands
                .map((g) => {
                  const active = examPrepSelectedGland === g.id;
                  return `
                  <button type="button" class="ep-gland-row ${active ? "active" : ""}" data-ep-gland="${g.id}">
                    <div class="ep-gland-row-info">
                      <div class="ep-gland-row-name">${escapeHtml(g.name)}</div>
                      <div class="ep-gland-row-sub">${escapeHtml(g.lessonLabel)} · 0/0 câu</div>
                    </div>
                    <span class="ep-gland-row-pct mono" style="color: ${g.color};">0%</span>
                  </button>
                `;
                })
                .join("")}
            </div>
          </div>
          <p class="ep-gland-note">Bấm một tuyến để luyện các bài của tuyến đó, câu đang sai lên trước.</p>
        </section>
      `
        : "";

    const lessonsProgressHtml =
      lessons.length > 0
        ? lessons
            .map((l) => {
              const lStats = lessonStatsMap.get(l.num) || { total: 0, done: 0, pct: 0 };
              const barPct = lStats.total > 0 ? Math.round((lStats.done / lStats.total) * 100) : 0;
              return `
          <div class="ep-lesson-row">
            <div class="ep-lesson-row-title">${escapeHtml(l.title)}</div>
            <div class="ep-lesson-row-bar"><span style="width: ${barPct}%"></span></div>
            <div class="ep-lesson-row-num mono"><strong>${lStats.done}</strong>/${lStats.total}</div>
            <div class="ep-lesson-row-pct mono">${lStats.pct}%</div>
          </div>
        `;
            })
            .join("")
        : `<div class="ep-empty-box" style="margin-top: 0.75rem;">Chưa có danh sách bài học cho môn này.</div>`;

    const selStats = computeExamPrepSelectionStats(subject);

    return `
      <div class="ep-workspace" data-theme="${escapeHtml(subject.theme || "amber")}">
        <div class="ep-ws-header">
          <div class="ep-ws-header-left">
            <button type="button" class="ep-ws-back-btn" id="btn-ep-back" aria-label="Quay lại danh sách môn">‹</button>
            <div class="ep-ws-subject-icon">${getExamPrepIconSvg(subject.icon)}</div>
            <div>
              <h1 class="ep-ws-title">${escapeHtml(subject.title)}</h1>
              <div class="ep-ws-subtitle">${escapeHtml(subtitleText)}</div>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:0.55rem;flex-wrap:wrap;">
            ${examPrepMode === "anki" ? `<button type="button" class="btn btn-sm" id="btn-ep-header-import" title="Nhập file .tsv hoặc .zip từ Notion-to-Anki">📥 Nhập .tsv / .zip</button>` : ""}
            ${countdownPillHtml}
          </div>
        </div>

        <div class="ep-ws-kpis">
          <div class="ep-ws-kpi">
            <div class="ep-ws-kpi-val mono">${live.totalMcq}</div>
            <div class="ep-ws-kpi-label">Tổng số ${unitLabel}</div>
          </div>
          <div class="ep-ws-kpi">
            <div class="ep-ws-kpi-val mono">${live.doneMcq}</div>
            <div class="ep-ws-kpi-label">Đã làm</div>
          </div>
          <div class="ep-ws-kpi is-emerald">
            <div class="ep-ws-kpi-val mono">${live.correctMcq} <small>${live.avgAcc}%</small></div>
            <div class="ep-ws-kpi-label">Đúng (lần gần nhất)</div>
          </div>
          <div class="ep-ws-kpi is-rose is-actionable" role="button" tabindex="0" data-ep-mode="wrong" aria-label="Ôn tập câu đang sai">
            <div class="ep-ws-kpi-val mono">${live.wrongMcq}</div>
            <div class="ep-ws-kpi-foot">
              <div class="ep-ws-kpi-label">Đang sai</div>
              <span class="ep-ws-kpi-chev" aria-hidden="true">›</span>
            </div>
          </div>
          <div class="ep-ws-kpi is-amber is-actionable" role="button" tabindex="0" data-ep-quick="flagged" aria-label="Ôn tập câu đã đánh dấu">
            <div class="ep-ws-kpi-val mono">${live.flaggedMcq}</div>
            <div class="ep-ws-kpi-foot">
              <div class="ep-ws-kpi-label">Đã đánh dấu</div>
              <span class="ep-ws-kpi-chev" aria-hidden="true">›</span>
            </div>
          </div>
          <div class="ep-ws-kpi is-blue">
            <div class="ep-ws-kpi-val mono">${live.notedMcq}</div>
            <div class="ep-ws-kpi-label">Có ghi chú</div>
          </div>
        </div>

        <div class="ep-mode-bar" role="tablist" aria-label="Chế độ ôn tập">
          <span class="ep-mode-indicator" aria-hidden="true"></span>
          ${modeTabsHtml}
        </div>

        ${
          examPrepMode === "wrong"
            ? renderExamPrepWrongReviewView(subject, lessons)
            : examPrepMode === "stats"
              ? renderExamPrepStatsView(subject, lessons)
              : examPrepMode === "anki"
                ? renderExamPrepAnkiView(subject)
                : `

        ${
          examPrepMode === "practice"
            ? `
          <div class="ep-practice-extras is-entering">
            <section class="ep-ws-card">
              <div class="ep-roadmap-head">
                <h2 class="ep-ws-card-title">LỘ TRÌNH TỚI NGÀY THI</h2>
                <span class="ep-roadmap-days-left num-tabular">${isDetailDone ? "✓ Đã thi xong" : cdDetail ? `Còn ${escapeHtml(cdDetail.label)}` : "Chưa có lịch thi"}</span>
              </div>
              <div class="ep-roadmap-grid">
                <div class="ep-roadmap-box">
                  <div class="ep-roadmap-val">0</div>
                  <div class="ep-roadmap-label">câu mới hôm nay</div>
                </div>
                <div class="ep-roadmap-box">
                  <div class="ep-roadmap-val">0</div>
                  <div class="ep-roadmap-label">câu đến hạn ôn</div>
                </div>
                <div class="ep-roadmap-box">
                  <div class="ep-roadmap-val">0</div>
                  <div class="ep-roadmap-label">câu chưa làm</div>
                </div>
              </div>
              <div class="ep-roadmap-foot">
                <div class="ep-roadmap-track-wrap">
                  <div class="ep-roadmap-bars" aria-hidden="true">
                    ${Array.from({ length: 24 }, (_, idx) => `<span class="ep-roadmap-bar ${idx === 0 ? "is-today" : idx >= 22 ? "is-review" : ""}"></span>`).join("")}
                  </div>
                  <div class="ep-roadmap-captions">
                    <span>Hôm nay</span>
                    <span>2 ngày cuối chỉ ôn lại</span>
                  </div>
                </div>
                <button type="button" class="btn ep-roadmap-cta" data-ep-quick="today-roadmap">Làm 0 câu đầu của hôm nay</button>
              </div>
            </section>

            <div>
              <h3 class="ep-quick-heading">LUYỆN NHANH MỘT CHẠM</h3>
              <div class="ep-quick-cards">
                <button type="button" class="ep-quick-card" data-ep-quick="wrong">
                  <span class="ep-quick-card-icon is-rose" aria-hidden="true">✕</span>
                  <span class="ep-quick-card-body">
                    <strong>Sửa câu đang sai</strong>
                    <small class="num-tabular">0 trong 0 câu đang sai</small>
                  </span>
                  <span class="ep-quick-card-chev" aria-hidden="true">›</span>
                </button>
                <button type="button" class="ep-quick-card" data-ep-quick="weakest">
                  <span class="ep-quick-card-icon is-amber" aria-hidden="true">⚠</span>
                  <span class="ep-quick-card-body">
                    <strong>Bài yếu nhất: —</strong>
                    <small class="num-tabular">Chưa có dữ liệu làm bài</small>
                  </span>
                  <span class="ep-quick-card-chev" aria-hidden="true">›</span>
                </button>
                <button type="button" class="ep-quick-card" data-ep-quick="unseen">
                  <span class="ep-quick-card-icon is-blue" aria-hidden="true">✦</span>
                  <span class="ep-quick-card-body">
                    <strong>Câu chưa làm</strong>
                    <small class="num-tabular">0 trong 0 câu chưa làm</small>
                  </span>
                  <span class="ep-quick-card-chev" aria-hidden="true">›</span>
                </button>
              </div>
            </div>
          </div>
        `
            : ""
        }

        <div class="ep-ws-grid">
          <div class="ep-ws-col-left">
            <section class="ep-ws-card">
              <div class="ep-ws-card-head">
                <div>
                  <h2 class="ep-ws-card-title">TẠO BÀI LÀM</h2>
                  <p class="ep-ws-card-desc">${escapeHtml(modeDescMap[examPrepMode] || modeDescMap.exam)}</p>
                </div>
                <button type="button" class="btn btn-sm" id="btn-ep-collapse-builder">${examPrepBuilderCollapsed ? "⇄ Mở rộng" : "⇄ Thu gọn"}</button>
              </div>

              ${
                examPrepBuilderCollapsed
                  ? ""
                  : `
                <div class="ep-step-block">
                  <div class="ep-step-head">
                    <div class="ep-step-title-wrap">
                      <span class="ep-step-num">1</span>
                      <span class="ep-step-title">LẤY CÂU HỎI TỪ</span>
                    </div>
                  </div>
                  <div class="ep-source-grid">
                    <button type="button" class="ep-source-card ${examPrepSource === "by_lesson" ? "active" : ""}" data-ep-source="by_lesson">
                      <span class="ep-source-icon" aria-hidden="true">◫</span>
                      <span>
                        <strong>Theo bài</strong>
                        <small>Chọn bài, trộn đều câu</small>
                      </span>
                    </button>
                    <button type="button" class="ep-source-card ${examPrepSource === "by_exam" ? "active" : ""}" data-ep-source="by_exam">
                      <span class="ep-source-icon" aria-hidden="true">📄</span>
                      <span>
                        <strong>Theo đề</strong>
                        <small>Làm lại đề đã có</small>
                      </span>
                    </button>
                    <button type="button" class="ep-source-card full ${examPrepSource === "like_real" ? "active" : ""}" data-ep-source="like_real">
                      <span class="ep-source-icon" aria-hidden="true">🎓</span>
                      <span>
                        <strong>Như đề thật</strong>
                        <small>Cùng số câu, cùng tỷ trọng từng bài như đề các khóa trước</small>
                      </span>
                    </button>
                  </div>

                  <div class="ep-or-divider"><span>Hoặc ôn lại</span></div>

                  <div class="ep-quick-review-grid">
                    <button type="button" class="ep-quick-pill is-rose" data-ep-quick="wrong"><span>⊗ Đang sai</span><strong class="num-tabular">0</strong></button>
                    <button type="button" class="ep-quick-pill is-amber" data-ep-quick="flagged"><span>⚑ Đánh dấu</span><strong class="num-tabular">0</strong></button>
                    <button type="button" class="ep-quick-pill is-blue" data-ep-quick="notes"><span>💬 Có ghi chú</span><strong class="num-tabular">0</strong></button>
                    <button type="button" class="ep-quick-pill" data-ep-quick="unseen"><span>🕒 Chưa làm</span><strong class="num-tabular">0</strong></button>
                  </div>
                </div>

                <div class="ep-step-block">${step2Html}</div>

                <div class="ep-step-block">
                  <div class="ep-step-head">
                    <div class="ep-step-title-wrap">
                      <span class="ep-step-num">3</span>
                      <span class="ep-step-title">SỐ CÂU</span>
                    </div>
                  </div>
                  ${(() => {
                    const maxQ = selStats.maxAvailable;
                    const curQ = maxQ === 0 ? 0 : examPrepQuestionLimit > 0 ? Math.min(examPrepQuestionLimit, maxQ) : maxQ;
                    const isMax = maxQ > 0 && curQ === maxQ;
                    const countSub =
                      maxQ === 0
                        ? "Chưa có câu phù hợp, hãy đổi phạm vi bên trên"
                        : isMax
                          ? `Tất cả ${maxQ} ${unitLabel} khả dụng`
                          : `Giới hạn ${curQ} / ${maxQ} ${unitLabel} khả dụng`;
                    return `
                  <div class="ep-count-box">
                    <div class="ep-count-big num-tabular" id="ep-count-big-val">${curQ} <small>${unitLabel}</small></div>
                    <div class="ep-count-sub num-tabular" id="ep-count-sub-val">${countSub}</div>
                    <div class="ep-count-slider-row">
                      <button type="button" class="ep-count-step-btn" id="btn-ep-count-minus" ${maxQ === 0 || curQ <= 1 ? "disabled" : ""} aria-label="Giảm số câu">−</button>
                      <input type="range" id="ep-count-range" min="${maxQ > 0 ? 1 : 0}" max="${maxQ}" value="${curQ}" ${maxQ === 0 ? "disabled" : ""} class="ep-count-range" aria-label="Số câu" />
                      <button type="button" class="ep-count-step-btn" id="btn-ep-count-plus" ${maxQ === 0 || curQ >= maxQ ? "disabled" : ""} aria-label="Tăng số câu">+</button>
                    </div>
                    <button type="button" class="ep-max-pill ${isMax ? "active" : ""}" id="btn-ep-count-max" ${maxQ === 0 ? "disabled" : ""}>Max (${maxQ})</button>
                  </div>`;
                  })()}
                </div>

                <div class="ep-step-block">
                  <div class="ep-step-head">
                    <div class="ep-step-title-wrap">
                      <span class="ep-step-num">4</span>
                      <span class="ep-step-title">TÙY CHỌN</span>
                    </div>
                  </div>
                  <div class="ep-options-card">
                    ${
                      examPrepMode === "practice"
                        ? ""
                        : `
                      <div class="ep-option-row">
                        <div>
                          <strong>Thời gian làm bài</strong>
                          <small>Để 0 nếu không giới hạn</small>
                        </div>
                        <div class="ep-time-input-wrap">
                          <input type="number" id="ep-opt-time" min="0" max="300" value="${examPrepOptions.timeLimit}" class="input-control num-tabular ep-time-input" aria-label="Thời gian làm bài (phút)" />
                          <span>phút</span>
                        </div>
                      </div>
                    `
                    }
                    <label class="ep-option-row ep-option-toggle">
                      <div>
                        <strong>Xáo trộn thứ tự câu</strong>
                        <small>Câu hỏi ra theo thứ tự khác mỗi lần</small>
                      </div>
                      <input type="checkbox" id="ep-opt-shuffle-q" class="switch-input" ${examPrepOptions.shuffleQ ? "checked" : ""} />
                    </label>
                    <label class="ep-option-row ep-option-toggle">
                      <div>
                        <strong>Xáo trộn đáp án</strong>
                        <small>Trừ câu kiểu "A và B đúng"</small>
                      </div>
                      <input type="checkbox" id="ep-opt-shuffle-a" class="switch-input" ${examPrepOptions.shuffleA ? "checked" : ""} />
                    </label>
                    <label class="ep-option-row ep-option-toggle">
                      <div>
                        <strong>Ưu tiên câu cần ôn</strong>
                        <small>Câu sai, đánh dấu, chưa làm lên trước</small>
                      </div>
                      <input type="checkbox" id="ep-opt-prioritize" class="switch-input" ${examPrepOptions.prioritizeReview ? "checked" : ""} />
                    </label>
                  </div>

                  ${
                    examPrepOptions.prioritizeReview
                      ? `
                    <div class="ep-priority-panel">
                      ${EXAM_PREP_RULE_CONFIG.priorityRules
                        .map((rule) => {
                          const matchCount =
                            rule.key === "flaggedRule"
                              ? selStats.flaggedMatch
                              : rule.key === "wrongRule"
                                ? selStats.wrongMatch
                                : selStats.unseenMatch;
                          const takeCount =
                            rule.key === "flaggedRule"
                              ? selStats.flaggedTake
                              : rule.key === "wrongRule"
                                ? selStats.wrongTake
                                : selStats.unseenTake;
                          const curVal = examPrepOptions[rule.key];
                          return `
                          <div class="ep-priority-row">
                            <div class="ep-priority-left">
                              <span class="ep-priority-num ${rule.cls}">${rule.num}</span>
                              <div>
                                <strong>${escapeHtml(rule.title)}</strong>
                                <small class="num-tabular">${matchCount} câu phù hợp · bài này lấy ${takeCount}</small>
                              </div>
                            </div>
                            <select class="select-control ep-priority-select" data-ep-rule-select="${rule.key}" aria-label="Ưu tiên ${escapeHtml(rule.title.toLowerCase())}">
                              ${rule.options.map((opt) => `<option value="${opt.value}" ${curVal === opt.value ? "selected" : ""}>${escapeHtml(opt.label)}</option>`).join("")}
                            </select>
                          </div>
                        `;
                        })
                        .join("")}
                      <label class="ep-option-row ep-option-toggle" style="border-radius:12px;border:1px solid var(--glass-border);background:var(--bg-surface-subtle);">
                        <div>
                          <strong>Chỉ lấy câu ưu tiên</strong>
                          <small>Không đủ thì bù câu khác cho đủ số câu</small>
                        </div>
                        <input type="checkbox" id="ep-opt-only-priority" class="switch-input" ${examPrepOptions.onlyPriority ? "checked" : ""} />
                      </label>
                    </div>
                  `
                      : ""
                  }
                </div>

                <div class="ep-start-bar">
                  <div class="ep-start-info">
                    <strong class="num-tabular">${selStats.selectedCount}</strong>
                    <div>
                      <div class="ep-start-title">câu sẽ được chọn</div>
                      <div class="ep-start-sub">${examPrepMode === "practice" ? "Luyện tập · hiện đáp án ngay sau mỗi câu" : `${examPrepMode === "exam" ? "Thi thử" : "Ôn tập"} · ${examPrepOptions.timeLimit > 0 ? `${examPrepOptions.timeLimit} phút` : "Không giới hạn"}`}</div>
                    </div>
                  </div>
                  <button type="button" class="btn btn-primary ep-start-btn" id="btn-ep-start-quiz" ${selStats.selectedCount === 0 ? "disabled" : ""}>${examPrepMode === "practice" ? "Bắt đầu luyện →" : "Bắt đầu thi →"}</button>
                </div>
                ${
                  selStats.selectedCount === 0
                    ? `<div class="ep-start-hint">Không có câu nào khớp lựa chọn. Hãy chọn thêm bài hoặc đề.</div>`
                    : ""
                }
              `
              }
            </section>
          </div>

          <div class="ep-ws-col-right">
            ${glandsCardHtml}
            <section class="ep-ws-card">
              <div class="ep-ws-card-head">
                <h3 class="ep-ws-card-title">TIẾN ĐỘ THEO BÀI</h3>
              </div>
              <div class="ep-lesson-summary-grid">
                <div class="ep-lesson-sum-box">
                  <div class="ep-lesson-sum-val mono">0<small>/0</small></div>
                  <div class="ep-lesson-sum-label">Câu đã làm</div>
                </div>
                <div class="ep-lesson-sum-box is-emerald">
                  <div class="ep-lesson-sum-val mono">0%</div>
                  <div class="ep-lesson-sum-label">Tỷ lệ đúng</div>
                </div>
                <div class="ep-lesson-sum-box">
                  <div class="ep-lesson-sum-val mono">0<small>/${lessons.length}</small></div>
                  <div class="ep-lesson-sum-label">Bài đã học</div>
                </div>
              </div>
              <div class="ep-lesson-list">${lessonsProgressHtml}</div>
              <div class="ep-lesson-legend">
                <span><i class="dot-ok"></i> Đúng</span>
                <span><i class="dot-err"></i> Sai</span>
                <span><i class="dot-idle"></i> Chưa làm</span>
              </div>
              <div class="ep-lesson-footnote">% là tỷ lệ đúng trên số câu đã làm, tính theo lần làm gần nhất.</div>
            </section>
          </div>
        </div>
        `
        }
      </div>
    `;
  }

  function renderExamPrep() {
    const root = document.getElementById("exam-prep-root");
    if (!root) return;

    const subjects = EXAM_PREP_CATALOG[examPrepYear] || [];
    if (examPrepActiveSubjectId) {
      const activeSub = subjects.find((s) => s.id === examPrepActiveSubjectId);
      if (activeSub) {
        root.innerHTML = renderExamPrepSubjectDetail(activeSub);
        if (typeof syncModeBarIndicator === "function") syncModeBarIndicator();
        if (typeof syncStatsSubIndicator === "function") syncStatsSubIndicator();
        ExamCountdownEngine.tick();
        return;
      }
      examPrepActiveSubjectId = null;
    }
    const isSubjectDone = (s) => resolveSubjectSchedule(s).isCompleted;
    const activeSubjects = subjects.filter((s) => !isSubjectDone(s));
    const completedSubjects = subjects.filter((s) => isSubjectDone(s));

    const yearPillsHtml = EXAM_PREP_YEARS.map((y) => {
      const count = (EXAM_PREP_CATALOG[y] || []).length;
      const isActive = y === examPrepYear;
      return `
        <button type="button" class="exam-prep-year-pill ${isActive ? "active" : ""}" data-ep-year="${y}">
          <span>${y}</span>
          ${count > 0 ? `<span class="exam-prep-year-count">${count}</span>` : ""}
        </button>
      `;
    }).join("");

    const summaryText = subjects.length
      ? `${activeSubjects.length} môn đang ôn · ${completedSubjects.length} đã thi`
      : "Chưa có môn học";

    const activeGridHtml = activeSubjects.length
      ? `<div class="exam-prep-grid">${activeSubjects.map(renderExamPrepCard).join("")}</div>`
      : `<div class="empty-state" style="padding: 2.6rem 1rem;">
           <div style="font-weight: 800; color: #f8fafc; font-size: 1.02rem; margin-bottom: 0.35rem;">Chưa có môn ôn tập cho ${escapeHtml(examPrepYear)}</div>
           <div style="font-size: 0.87rem; color: var(--text-muted);">Bạn có thể chọn <strong>Y3</strong> hoặc gửi thêm danh sách môn / bộ đề cho ${escapeHtml(examPrepYear)}.</div>
         </div>`;

    const completedSectionHtml = completedSubjects.length
      ? `
        <div class="exam-prep-divider-row">
          <button type="button" class="exam-prep-toggle-done" id="btn-ep-toggle-done">
            <span class="exam-prep-chevron ${examPrepShowCompleted ? "open" : ""}">›</span>
            <span>Đã thi xong</span>
          </button>
          <span style="font-size: 0.82rem; color: var(--text-muted); font-weight: 700;">${completedSubjects.length} môn</span>
        </div>
        ${examPrepShowCompleted ? `<div class="exam-prep-grid">${completedSubjects.map(renderExamPrepCard).join("")}</div>` : ""}
      `
      : "";

    root.innerHTML = `
      <div class="exam-prep-hero">
        <div>
          <span class="exam-prep-hero-kicker">🩺 Kho ôn tập &amp; luyện đề Y khoa</span>
          <h1 class="exam-prep-hero-title">Bạn đang học năm mấy?</h1>
          <p class="exam-prep-hero-sub">Chọn năm học, sau đó chọn môn để vào ôn.</p>
        </div>
      </div>

      <div class="exam-prep-shell">
        <div class="exam-prep-topbar">
          <div class="exam-prep-year-bar" role="tablist" aria-label="Chọn năm học">
            ${yearPillsHtml}
          </div>
          <div class="exam-prep-summary-chip">${summaryText}</div>
        </div>
        ${activeGridHtml}
        ${completedSectionHtml}
      </div>
    `;
    LiquidTabGroup.syncAll(false);
    ExamCountdownEngine.tick();
  }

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
    state: {
      activeAnim: null,
      activeFade: null,
      activeVT: null,
      activeTimer: null,
      activeRenderTimer: null,
      activeShell: null,
      prevOverflow: ""
    },
    abortActive() {
      const s = this.state;
      if (s.activeTimer) {
        clearTimeout(s.activeTimer);
        s.activeTimer = null;
      }
      if (s.activeRenderTimer) {
        clearTimeout(s.activeRenderTimer);
        s.activeRenderTimer = null;
      }
      if (s.activeAnim) {
        try { s.activeAnim.cancel(); } catch (_e) {}
        s.activeAnim = null;
      }
      if (s.activeFade) {
        try { s.activeFade.cancel(); } catch (_e) {}
        s.activeFade = null;
      }
      if (s.activeVT) {
        try { s.activeVT.skipTransition(); } catch (_e) {}
        s.activeVT = null;
      }
      if (s.activeShell) {
        s.activeShell.remove();
        s.activeShell = null;
      }
      document.body.classList.remove("is-morphing-page");
      if (document.body.style.overflow === "hidden") {
        document.body.style.overflow = s.prevOverflow || "";
      }
      document.querySelectorAll("[style*='ep-morph-shell']").forEach((el) => {
        el.style.viewTransitionName = "";
      });
      document.querySelectorAll("#exam-prep-root .exam-prep-card").forEach((c) => {
        c.classList.remove("is-morph-press", "is-morph-sibling-out");
      });
    },
    open(cardEl, subject, onRender) {
      this.abortActive();
      if (!cardEl || prefersReducedMotion() || typeof HTMLElement.prototype.animate !== "function") {
        onRender();
        const ws = document.querySelector("#exam-prep-root .ep-workspace");
        if (ws && prefersReducedMotion() && typeof ws.animate === "function") {
          ws.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120, easing: "ease-out" });
        } else if (ws) {
          DepthTabPanel.reveal(ws, 1);
        }
        return;
      }

      if (typeof document.startViewTransition === "function") {
        document.body.classList.add("is-morphing-page");
        document.documentElement.dataset.vtDir = "open";
        cardEl.style.viewTransitionName = "ep-morph-shell";
        const vt = document.startViewTransition(() => {
          cardEl.style.viewTransitionName = "";
          onRender();
          window.scrollTo(0, 0);
          const ws = document.querySelector("#exam-prep-root .ep-workspace");
          if (ws) {
            ws.style.viewTransitionName = "ep-morph-shell";
            ws.classList.add("ep-ws-reveal-stagger");
          }
        });
        this.state.activeVT = vt;
        const finishVtOpen = () => {
          if (this.state.activeVT === vt) this.state.activeVT = null;
          document.body.classList.remove("is-morphing-page");
          delete document.documentElement.dataset.vtDir;
          const ws = document.querySelector("#exam-prep-root .ep-workspace");
          if (ws) ws.style.viewTransitionName = "";
        };
        this.state.activeTimer = setTimeout(finishVtOpen, 480);
        vt.finished.finally(() => {
          if (this.state.activeTimer) {
            clearTimeout(this.state.activeTimer);
            this.state.activeTimer = null;
          }
          finishVtOpen();
        });
        return;
      }

      const rect = cardEl.getBoundingClientRect();
      const vw = Math.max(window.innerWidth, 1);
      const vh = Math.max(window.innerHeight, 1);
      cardEl.classList.add("is-morph-press");
      document.querySelectorAll("#exam-prep-root .exam-prep-card").forEach((c) => {
        if (c !== cardEl) c.classList.add("is-morph-sibling-out");
      });

      this.state.prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      document.body.classList.add("is-morphing-page");

      const shell = document.createElement("div");
      shell.className = "ep-flip-shell";
      shell.style.willChange = "transform, opacity";
      shell.innerHTML = `<div class="ep-flip-shell-head">${getExamPrepIconSvg(subject.icon)}<span>${escapeHtml(subject.title)}</span></div>`;
      const sx = rect.width / vw;
      const sy = rect.height / vh;
      const initTransform = `translate3d(${rect.left}px, ${rect.top}px, 0) scale(${sx}, ${sy})`;
      shell.style.transform = initTransform;
      document.body.appendChild(shell);
      this.state.activeShell = shell;
      void shell.offsetWidth;

      const cleanup = () => {
        if (this.state.activeShell === shell) this.state.activeShell = null;
        if (this.state.activeTimer) {
          clearTimeout(this.state.activeTimer);
          this.state.activeTimer = null;
        }
        shell.style.willChange = "auto";
        shell.remove();
        document.body.classList.remove("is-morphing-page");
        document.body.style.overflow = this.state.prevOverflow || "";
      };
      this.state.activeTimer = setTimeout(cleanup, 520);

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (this.state.activeShell !== shell) return;
          const anim = shell.animate(
            [
              { transform: initTransform, opacity: 0.96 },
              { transform: "translate3d(0, 0, 0) scale(1, 1)", opacity: 1 }
            ],
            { duration: 350, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" }
          );
          this.state.activeAnim = anim;
          this.state.activeRenderTimer = setTimeout(() => {
            this.state.activeRenderTimer = null;
            onRender();
            window.scrollTo(0, 0);
            const ws = document.querySelector("#exam-prep-root .ep-workspace");
            if (ws) ws.classList.add("ep-ws-reveal-stagger");
          }, 220);

          anim.onfinish = () => {
            const fade = shell.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 110, easing: "ease-out" });
            this.state.activeFade = fade;
            fade.onfinish = cleanup;
            fade.oncancel = cleanup;
          };
          anim.oncancel = cleanup;
        });
      });
    },
    close(subjectId, onRender) {
      this.abortActive();
      const ws = document.querySelector("#exam-prep-root .ep-workspace");
      if (!ws || prefersReducedMotion() || typeof HTMLElement.prototype.animate !== "function") {
        onRender();
        return;
      }

      if (typeof document.startViewTransition === "function") {
        document.body.classList.add("is-morphing-page");
        document.documentElement.dataset.vtDir = "close";
        ws.style.viewTransitionName = "ep-morph-shell";
        const vt = document.startViewTransition(() => {
          ws.style.viewTransitionName = "";
          onRender();
          const targetBtn = document.querySelector(`#exam-prep-root button[data-ep-open="${subjectId}"]`);
          const targetCard = targetBtn ? targetBtn.closest(".exam-prep-card") : null;
          if (targetCard) targetCard.style.viewTransitionName = "ep-morph-shell";
        });
        this.state.activeVT = vt;
        const finishVtClose = () => {
          if (this.state.activeVT === vt) this.state.activeVT = null;
          document.body.classList.remove("is-morphing-page");
          delete document.documentElement.dataset.vtDir;
          document.querySelectorAll("[style*='ep-morph-shell']").forEach((el) => {
            el.style.viewTransitionName = "";
          });
        };
        this.state.activeTimer = setTimeout(finishVtClose, 380);
        vt.finished.finally(() => {
          if (this.state.activeTimer) {
            clearTimeout(this.state.activeTimer);
            this.state.activeTimer = null;
          }
          finishVtClose();
        });
        return;
      }

      this.state.prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      document.body.classList.add("is-morphing-page");
      const fadeOut = ws.animate([{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(0.985)" }], {
        duration: 90,
        easing: "ease-in"
      });
      this.state.activeFade = fadeOut;
      fadeOut.onfinish = () => {
        onRender();
        const targetBtn = document.querySelector(`#exam-prep-root button[data-ep-open="${subjectId}"]`);
        const targetCard = targetBtn ? targetBtn.closest(".exam-prep-card") : null;
        if (!targetCard) {
          document.body.classList.remove("is-morphing-page");
          document.body.style.overflow = this.state.prevOverflow || "";
          return;
        }
        const rect = targetCard.getBoundingClientRect();
        const vw = Math.max(window.innerWidth, 1);
        const vh = Math.max(window.innerHeight, 1);
        const shell = document.createElement("div");
        shell.className = "ep-flip-shell";
        shell.style.willChange = "transform, opacity";
        shell.style.transform = "translate3d(0, 0, 0) scale(1, 1)";
        document.body.appendChild(shell);
        this.state.activeShell = shell;
        void shell.offsetWidth;

        const cleanup = () => {
          if (this.state.activeShell === shell) this.state.activeShell = null;
          if (this.state.activeTimer) {
            clearTimeout(this.state.activeTimer);
            this.state.activeTimer = null;
          }
          shell.style.willChange = "auto";
          shell.remove();
          document.body.classList.remove("is-morphing-page");
          document.body.style.overflow = this.state.prevOverflow || "";
        };
        this.state.activeTimer = setTimeout(cleanup, 340);

        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            if (this.state.activeShell !== shell) return;
            const anim = shell.animate(
              [
                { transform: "translate3d(0, 0, 0) scale(1, 1)", opacity: 0.92 },
                { transform: `translate3d(${rect.left}px, ${rect.top}px, 0) scale(${rect.width / vw}, ${rect.height / vh})`, opacity: 0 }
              ],
              { duration: 275, easing: "cubic-bezier(0.32, 0.72, 0, 1)" }
            );
            this.state.activeAnim = anim;
            anim.onfinish = cleanup;
            anim.oncancel = cleanup;
          });
        });
      };
    }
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

    const examPrepRoot = document.getElementById("exam-prep-root");
    if (examPrepRoot) {
      examPrepRoot.addEventListener("click", (e) => {
        const yearBtn = e.target.closest("button[data-ep-year]");
        if (yearBtn) {
          examPrepYear = yearBtn.getAttribute("data-ep-year") || "Y3";
          examPrepActiveSubjectId = null;
          renderExamPrep();
          const grid = examPrepRoot.querySelector(".exam-prep-grid");
          if (grid) DepthTabPanel.reveal(grid);
          return;
        }
        if (e.target.closest("#btn-ep-toggle-done")) {
          examPrepShowCompleted = !examPrepShowCompleted;
          renderExamPrep();
          return;
        }
        if (e.target.closest("#btn-ep-back")) {
          const prevId = examPrepActiveSubjectId;
          CardPageMorph.close(prevId, () => {
            examPrepActiveSubjectId = null;
            examPrepSelectedGland = null;
            examPrepSearch = "";
            renderExamPrep();
            window.scrollTo(0, 0);
          });
          return;
        }
        const editDateBtn = e.target.closest("[data-ep-edit-date]");
        if (editDateBtn) {
          const sid = editDateBtn.getAttribute("data-ep-edit-date");
          examPrepEditingDateSubjectId = examPrepEditingDateSubjectId === sid ? null : sid;
          renderExamPrep();
          return;
        }
        if (e.target.closest("#btn-ep-cancel-date")) {
          examPrepEditingDateSubjectId = null;
          renderExamPrep();
          return;
        }
        if (e.target.closest("#btn-ep-reset-date")) {
          if (examPrepActiveSubjectId && examPrepCustomDates[examPrepActiveSubjectId]) {
            delete examPrepCustomDates[examPrepActiveSubjectId];
            saveExamPrepCustomDates();
          }
          examPrepEditingDateSubjectId = null;
          renderExamPrep();
          showToast("Đã khôi phục ngày thi theo Tab 5. Lịch.");
          return;
        }
        if (e.target.closest("#btn-ep-save-date")) {
          const dVal = document.getElementById("ep-custom-date-input")?.value || "";
          const tVal = document.getElementById("ep-custom-time-input")?.value || "";
          if (!dVal || !/^\d{4}-\d{2}-\d{2}$/.test(dVal)) {
            showToast("Vui lòng chọn ngày thi hợp lệ.");
            return;
          }
          if (examPrepActiveSubjectId) {
            examPrepCustomDates[examPrepActiveSubjectId] = { date: dVal, time: tVal || "07:30" };
            saveExamPrepCustomDates();
          }
          examPrepEditingDateSubjectId = null;
          renderExamPrep();
          showToast("Đã cập nhật ngày giờ thi riêng cho Tab 9.");
          return;
        }
        const modeBtn = e.target.closest("[data-ep-mode]");
        if (modeBtn) {
          examPrepMode = modeBtn.getAttribute("data-ep-mode") || "exam";
          renderExamPrep();
          const viewEl = examPrepRoot.querySelector(".ep-sr-view, .ep-stats-view, .ep-ws-grid, .ep-ws-card");
          if (viewEl) DepthTabPanel.reveal(viewEl);
          return;
        }
        const srcBtn = e.target.closest("[data-ep-source]");
        if (srcBtn) {
          examPrepSource = srcBtn.getAttribute("data-ep-source") || "by_exam";
          renderExamPrep();
          return;
        }
        const filterBtn = e.target.closest("[data-ep-filter]");
        if (filterBtn) {
          examPrepFilter = filterBtn.getAttribute("data-ep-filter") || "all";
          renderExamPrep();
          return;
        }
        const groupBtn = e.target.closest("[data-ep-group]");
        if (groupBtn) {
          const gid = groupBtn.getAttribute("data-ep-group");
          if (gid) {
            examPrepOpenGroups[gid] = !examPrepOpenGroups[gid];
            renderExamPrep();
          }
          return;
        }
        const glandBtn = e.target.closest("[data-ep-gland]");
        if (glandBtn) {
          const glandId = glandBtn.getAttribute("data-ep-gland");
          const glands = EXAM_PREP_GLANDS[examPrepActiveSubjectId] || [];
          const found = glands.find((g) => g.id === glandId);
          if (found) {
            if (examPrepSelectedGland === glandId) {
              examPrepSelectedGland = null;
              examPrepSelectedLessons.clear();
            } else {
              examPrepSelectedGland = glandId;
              examPrepSource = "by_lesson";
              examPrepSelectedLessons.clear();
              found.lessons.forEach((n) => examPrepSelectedLessons.add(n));
            }
            renderExamPrep();
          }
          return;
        }
        if (e.target.closest("#btn-ep-collapse-builder")) {
          examPrepBuilderCollapsed = !examPrepBuilderCollapsed;
          renderExamPrep();
          return;
        }
        if (e.target.closest("#btn-ep-select-all-lessons")) {
          const lessons = EXAM_PREP_LESSONS[examPrepActiveSubjectId] || [];
          if (examPrepSelectedLessons.size === lessons.length) {
            examPrepSelectedLessons.clear();
          } else {
            lessons.forEach((l) => examPrepSelectedLessons.add(l.num));
          }
          renderExamPrep();
          return;
        }
        if (e.target.closest("#btn-ep-select-all")) {
          const deckInputs = Array.from(examPrepRoot.querySelectorAll("[data-ep-deck-pick]"));
          if (!deckInputs.length) {
            showToast("Chưa có đề nào để chọn.");
            return;
          }
          const names = deckInputs.map((el) => el.getAttribute("data-ep-deck-pick")).filter(Boolean);
          const allSelected = names.every((n) => examPrepSelectedDecks.has(n));
          if (allSelected) names.forEach((n) => examPrepSelectedDecks.delete(n));
          else names.forEach((n) => examPrepSelectedDecks.add(n));
          renderExamPrep();
          return;
        }
        const groupCheckBtn = e.target.closest("[data-ep-group-check]");
        if (groupCheckBtn) {
          e.stopPropagation();
          const gid = groupCheckBtn.getAttribute("data-ep-group-check");
          const subject = (EXAM_PREP_CATALOG[examPrepYear] || []).find((s) => s.id === examPrepActiveSubjectId);
          if (subject && gid) {
            const bank = ExamPrepBank.getSubjectData(subject.id);
            const groupDeckNames = new Set();
            (bank.mcqs || []).forEach((q) => {
              const deckName = q.deckTag || q.source || "Bộ câu hỏi khác";
              const grp = q.examGroup || (/pretest/i.test(deckName) ? "pretest" : /slide/i.test(deckName) ? "slide" : /đề thi|cuối kỳ|giữa kỳ/i.test(deckName) ? "past" : "other");
              if (grp === gid) groupDeckNames.add(deckName);
            });
            const allSelected = groupDeckNames.size > 0 && Array.from(groupDeckNames).every((n) => examPrepSelectedDecks.has(n));
            if (allSelected) groupDeckNames.forEach((n) => examPrepSelectedDecks.delete(n));
            else groupDeckNames.forEach((n) => examPrepSelectedDecks.add(n));
            renderExamPrep();
          }
          return;
        }
        if (e.target.closest("#btn-ep-count-minus") || e.target.closest("#btn-ep-count-plus") || e.target.closest("#btn-ep-count-max")) {
          const subject = (EXAM_PREP_CATALOG[examPrepYear] || []).find((s) => s.id === examPrepActiveSubjectId);
          if (subject) {
            const st = computeExamPrepSelectionStats(subject);
            const maxQ = st.maxAvailable;
            if (maxQ > 0) {
              const curQ = examPrepQuestionLimit > 0 ? Math.min(examPrepQuestionLimit, maxQ) : maxQ;
              if (e.target.closest("#btn-ep-count-max")) {
                examPrepQuestionLimit = 0;
              } else if (e.target.closest("#btn-ep-count-minus")) {
                const next = Math.max(1, curQ - 1);
                examPrepQuestionLimit = next >= maxQ ? 0 : next;
              } else {
                const next = Math.min(maxQ, curQ + 1);
                examPrepQuestionLimit = next >= maxQ ? 0 : next;
              }
              renderExamPrep();
            }
          }
          return;
        }
        if (e.target.closest("[data-ep-quick]")) {
          showToast("Chưa có câu hỏi nào trong mục này.");
          return;
        }
        const dailyStepBtn = e.target.closest("[data-ep-daily-step]");
        if (dailyStepBtn) {
          const delta = Number(dailyStepBtn.getAttribute("data-ep-daily-step")) || 0;
          examPrepOptions.dailyNewLimit = Math.max(0, Math.min(200, (examPrepOptions.dailyNewLimit || 20) + delta));
          saveExamPrepPrefs();
          renderExamPrep();
          return;
        }
        const statsTabBtn = e.target.closest("[data-ep-stats-tab]");
        if (statsTabBtn) {
          examPrepStatsSubTab = statsTabBtn.getAttribute("data-ep-stats-tab") || "overview";
          renderExamPrep();
          const statsBody = examPrepRoot.querySelector(".ep-stats-view > :last-child");
          if (statsBody) DepthTabPanel.reveal(statsBody);
          return;
        }
        const weakMetricBtn = e.target.closest("[data-ep-weak-metric]");
        if (weakMetricBtn) {
          examPrepWeakMetric = weakMetricBtn.getAttribute("data-ep-weak-metric") || "wrong";
          renderExamPrep();
          return;
        }
        const histFilterBtn = e.target.closest("[data-ep-hist-filter]");
        if (histFilterBtn) {
          examPrepHistoryFilter = histFilterBtn.getAttribute("data-ep-hist-filter") || "all";
          renderExamPrep();
          return;
        }
        if (e.target.closest("#btn-ep-assign-lesson")) {
          const sel = document.getElementById("ep-assign-lesson-select");
          const lessonNum = sel ? Number(sel.value) : 0;
          if (examPrepActiveSubjectId && lessonNum > 0) {
            assignUnassignedMcqsToLesson(examPrepActiveSubjectId, lessonNum, true).then((count) => {
              examPrepSelectedLessons.add(lessonNum);
              renderExamPrep();
              showToast(`Đã đưa ${count} câu vào Bài ${lessonNum}!`);
            });
          }
          return;
        }
        if (e.target.closest("#btn-ep-header-import") || e.target.closest("#btn-ep-open-import")) {
          if (examPrepActiveSubjectId) openEpImportModal(examPrepActiveSubjectId);
          return;
        }
        const ankiStartBtn = e.target.closest("[data-ep-anki-start]");
        if (ankiStartBtn) {
          const subject = (EXAM_PREP_CATALOG[examPrepYear] || []).find((s) => s.id === examPrepActiveSubjectId);
          if (subject) startAnkiSession(subject, ankiStartBtn.getAttribute("data-ep-anki-start") || "__all__", "due");
          return;
        }
        if (e.target.closest("#btn-ep-clear-cards")) {
          if (examPrepActiveSubjectId && confirm("Xóa toàn bộ thẻ Anki của môn này?")) {
            ExamPrepBank.clearSubject(examPrepActiveSubjectId, "cards").then(() => {
              renderExamPrep();
              showToast("Đã xóa thẻ Anki của môn này.");
            });
          }
          return;
        }
        if (e.target.closest("#btn-ep-start-sr")) {
          const subject = (EXAM_PREP_CATALOG[examPrepYear] || []).find((s) => s.id === examPrepActiveSubjectId);
          if (subject) {
            const bank = ExamPrepBank.getSubjectData(subject.id);
            const today = getTodayISO();
            const duePool = (bank.mcqs || []).filter((q) => {
              const p = epProgress.qProgress[q.id];
              return p && ((!p.lastCorrect && p.attempts > 0) || p.flagged) && (!p.srs || !p.srs.dueDate || p.srs.dueDate <= today);
            });
            startQuizSession(subject, "wrong", duePool);
          }
          return;
        }
        if (e.target.closest("#btn-ep-start-quiz")) {
          const subject = (EXAM_PREP_CATALOG[examPrepYear] || []).find((s) => s.id === examPrepActiveSubjectId);
          if (subject) {
            startQuizSession(subject, examPrepMode === "exam" ? "exam" : "practice", null);
          }
          return;
        }
        const openBtn = e.target.closest("button[data-ep-open]");
        const cardEl = e.target.closest(".exam-prep-card");
        if (e.target.closest("#btn-ep-gist-push")) {
          pushEpToGist(false, "all");
          return;
        }
        if (e.target.closest("#btn-ep-gist-pull")) {
          pullEpFromGist(null, false);
          return;
        }
        if (e.target.closest("#btn-ep-export-all-json") || e.target.closest("#btn-ep-export-subj-json")) {
          const isSubj = Boolean(e.target.closest("#btn-ep-export-subj-json"));
          const sid = isSubj ? examPrepActiveSubjectId : null;
          ExamPrepBank.loadAll().then(async () => {
            const payload = buildEpSyncPayload(sid);
            const rawJson = JSON.stringify(payload);
            const finalStr = await compressEpJsonString(rawJson);
            const blob = new Blob([finalStr], { type: "application/json" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            const dStr = new Date().toISOString().slice(0, 10);
            a.href = url;
            a.download = `mymedjourn-tab9-${sid || "all"}-${dStr}.json`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(url);
            epSyncMeta.lastBackupAt = new Date().toISOString();
            epSyncMeta.sessionsSinceBackup = 0;
            saveEpSyncMeta();
            renderExamPrep();
            showToast(isSubj ? "Đã xuất file JSON (nén gọn) cho môn này!" : "Đã xuất file sao lưu Tab 9 (.json nén gọn)!");
          });
          return;
        }
        if (e.target.closest("#btn-ep-copy-all-json")) {
          ExamPrepBank.loadAll().then(async () => {
            const text = await compressEpJsonString(JSON.stringify(buildEpSyncPayload(null)));
            try {
              await navigator.clipboard.writeText(text);
              epSyncMeta.lastBackupAt = new Date().toISOString();
              epSyncMeta.sessionsSinceBackup = 0;
              saveEpSyncMeta();
              renderExamPrep();
              showToast("Đã copy mã JSON (đã nén Gzip) vào bộ nhớ tạm!");
            } catch (_err) {
              showToast("Trình duyệt không cho phép copy tự động, hãy dùng nút Xuất file .json.");
            }
          });
          return;
        }
        if (e.target.closest("#btn-ep-json-paste-preview")) {
          const ta = document.getElementById("ep-json-paste-input");
          const rawText = ta ? ta.value.trim() : "";
          if (!rawText) {
            showToast("Hãy dán mã JSON vào ô trước khi xem trước.");
            return;
          }
          parseEpJsonFlexible(rawText)
            .then((parsed) => {
              const stats = summarizeEpBackup(parsed);
              if (!stats) {
                showToast("Mã JSON không hợp lệ hoặc không phải bản sao lưu Tab 9.");
                return;
              }
              epPendingJsonPreview = { raw: parsed, stats, filename: "Mã JSON dán trực tiếp" };
              renderExamPrep();
            })
            .catch(() => {
              showToast("Mã JSON sai cú pháp hoặc không giải nén được.");
            });
          return;
        }
        if (e.target.closest("#btn-ep-json-cancel")) {
          epPendingJsonPreview = null;
          renderExamPrep();
          return;
        }
        if (e.target.closest("#btn-ep-json-apply-merge") && epPendingJsonPreview) {
          const raw = epPendingJsonPreview.raw;
          epPendingJsonPreview = null;
          applyEpPayload(raw, "merge", { saveUndo: true }).then(() => {
            showToast("Đã gộp thông minh dữ liệu Tab 9 thành công!");
          });
          return;
        }
        if (e.target.closest("#btn-ep-json-apply-replace") && epPendingJsonPreview) {
          if (!window.confirm("Ghi đè dữ liệu hiện tại bằng file JSON này? (Bạn vẫn có thể bấm Hoàn tác ngay sau đó)")) {
            return;
          }
          const raw = epPendingJsonPreview.raw;
          epPendingJsonPreview = null;
          applyEpPayload(raw, "replace", { saveUndo: true }).then(() => {
            showToast("Đã ghi đè dữ liệu Tab 9 từ file JSON!");
          });
          return;
        }
        if (e.target.closest("#btn-ep-json-undo") && epUndoSnapshot && epUndoSnapshot.payload) {
          const snap = epUndoSnapshot.payload;
          epUndoSnapshot = null;
          applyEpPayload(snap, "replace", { saveUndo: false }).then(() => {
            showToast("Đã hoàn tác về trạng thái trước khi nhập!");
          });
          return;
        }

        const targetBtn = openBtn || (cardEl ? cardEl.querySelector("button[data-ep-open]") : null);
        if (targetBtn) {
          const id = targetBtn.getAttribute("data-ep-open");
          const subject = (EXAM_PREP_CATALOG[examPrepYear] || []).find((s) => s.id === id);
          if (subject) {
            const originCard = cardEl || targetBtn.closest(".exam-prep-card");
            CardPageMorph.open(originCard, subject, () => {
              examPrepActiveSubjectId = subject.id;
              examPrepSelectedGland = null;
              examPrepSelectedLessons.clear();
              examPrepSelectedDecks.clear();
              examPrepQuestionLimit = 0;
              examPrepSearch = "";
              examPrepBuilderCollapsed = false;
              renderExamPrep();
            });
          }
        }
      });

      const handleEpJsonFile = (file) => {
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          parseEpJsonFlexible(String(reader.result || ""))
            .then((parsed) => {
              const stats = summarizeEpBackup(parsed);
              if (!stats) {
                showToast("File JSON không hợp lệ hoặc không phải bản sao lưu Tab 9.");
                return;
              }
              epPendingJsonPreview = { raw: parsed, stats, filename: file.name };
              renderExamPrep();
            })
            .catch(() => {
              showToast("Không thể đọc file JSON (sai định dạng hoặc lỗi giải nén).");
            });
        };
        reader.readAsText(file, "utf-8");
      };

      examPrepRoot.addEventListener("input", (e) => {
        if (e.target.id === "ep-ws-search") {
          examPrepSearch = e.target.value || "";
          const pos = e.target.selectionStart || 0;
          renderExamPrep();
          const nextInp = document.getElementById("ep-ws-search");
          if (nextInp) {
            nextInp.focus();
            nextInp.setSelectionRange(pos, pos);
          }
        } else if (e.target.id === "ep-opt-time") {
          examPrepOptions.timeLimit = Math.max(0, Math.min(300, Number(e.target.value) || 0));
          saveExamPrepPrefs();
          const sub = examPrepRoot.querySelector(".ep-start-sub");
          if (sub) {
            sub.textContent = `${examPrepMode === "exam" ? "Thi thử" : "Luyện tập"} · ${examPrepOptions.timeLimit > 0 ? `${examPrepOptions.timeLimit} phút` : "Không giới hạn"}`;
          }
        } else if (e.target.id === "ep-count-range") {
          const maxQ = Number(e.target.max) || 0;
          const val = Math.max(1, Math.min(maxQ, Number(e.target.value) || 1));
          examPrepQuestionLimit = val >= maxQ ? 0 : val;
          const bigEl = document.getElementById("ep-count-big-val");
          if (bigEl) {
            const small = bigEl.querySelector("small");
            bigEl.innerHTML = `${val} <small>${small ? small.textContent : "câu"}</small>`;
          }
          const subEl = document.getElementById("ep-count-sub-val");
          if (subEl) {
            subEl.textContent = val >= maxQ ? `Tất cả ${maxQ} câu khả dụng` : `Giới hạn ${val} / ${maxQ} câu khả dụng`;
          }
          const startStrong = examPrepRoot.querySelector(".ep-start-info strong");
          if (startStrong) startStrong.textContent = String(val);
          const maxBtn = document.getElementById("btn-ep-count-max");
          if (maxBtn) maxBtn.classList.toggle("active", val >= maxQ);
          const minusBtn = document.getElementById("btn-ep-count-minus");
          if (minusBtn) minusBtn.disabled = val <= 1;
          const plusBtn = document.getElementById("btn-ep-count-plus");
          if (plusBtn) plusBtn.disabled = val >= maxQ;
        }
      });

      examPrepRoot.addEventListener("change", (e) => {
        if (e.target.id === "ep-count-range") {
          renderExamPrep();
        } else if (e.target.id === "ep-json-import-input") {
          const file = e.target.files && e.target.files[0];
          e.target.value = "";
          handleEpJsonFile(file);
        } else if (e.target.matches("[data-ep-lesson-pick]")) {
          const num = Number(e.target.getAttribute("data-ep-lesson-pick"));
          if (e.target.checked) examPrepSelectedLessons.add(num);
          else examPrepSelectedLessons.delete(num);
          renderExamPrep();
        } else if (e.target.matches("[data-ep-deck-pick]")) {
          const name = e.target.getAttribute("data-ep-deck-pick");
          if (name) {
            if (e.target.checked) examPrepSelectedDecks.add(name);
            else examPrepSelectedDecks.delete(name);
            renderExamPrep();
          }
        } else if (e.target.matches("[data-ep-rule-select]")) {
          const key = e.target.getAttribute("data-ep-rule-select");
          if (key) {
            examPrepOptions[key] = e.target.value;
            saveExamPrepPrefs();
            renderExamPrep();
          }
        } else if (e.target.id === "ep-opt-shuffle-q") {
          examPrepOptions.shuffleQ = e.target.checked;
          saveExamPrepPrefs();
        } else if (e.target.id === "ep-opt-shuffle-a") {
          examPrepOptions.shuffleA = e.target.checked;
          saveExamPrepPrefs();
        } else if (e.target.id === "ep-opt-prioritize") {
          examPrepOptions.prioritizeReview = e.target.checked;
          saveExamPrepPrefs();
          renderExamPrep();
        } else if (e.target.id === "ep-opt-only-priority") {
          examPrepOptions.onlyPriority = e.target.checked;
          saveExamPrepPrefs();
          renderExamPrep();
        }
      });

      examPrepRoot.addEventListener("dragover", (e) => {
        const dz = e.target.closest("#ep-json-dropzone");
        if (!dz) return;
        e.preventDefault();
        dz.classList.add("is-dragover");
      });
      examPrepRoot.addEventListener("dragleave", (e) => {
        const dz = e.target.closest("#ep-json-dropzone");
        if (dz && !dz.contains(e.relatedTarget)) dz.classList.remove("is-dragover");
      });
      examPrepRoot.addEventListener("drop", (e) => {
        const dz = e.target.closest("#ep-json-dropzone");
        if (!dz) return;
        e.preventDefault();
        dz.classList.remove("is-dragover");
        const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        if (file) handleEpJsonFile(file);
      });

      const setGlandHover = (el, glandId) => {
        const layout = el && el.closest(".ep-gland-layout");
        if (!layout) return;
        if (glandId) layout.setAttribute("data-hover-gland", glandId);
        else layout.removeAttribute("data-hover-gland");
      };

      examPrepRoot.addEventListener("pointerover", (e) => {
        const target = e.target.closest("[data-ep-gland]");
        if (target) setGlandHover(target, target.getAttribute("data-ep-gland"));
      });

      examPrepRoot.addEventListener("pointerout", (e) => {
        const target = e.target.closest("[data-ep-gland]");
        if (!target) return;
        const related = e.relatedTarget && e.relatedTarget.closest ? e.relatedTarget.closest("[data-ep-gland]") : null;
        if (related && related.getAttribute("data-ep-gland") === target.getAttribute("data-ep-gland")) return;
        if (!related) setGlandHover(target, null);
      });

      examPrepRoot.addEventListener("focusin", (e) => {
        const target = e.target.closest("[data-ep-gland]");
        if (target) setGlandHover(target, target.getAttribute("data-ep-gland"));
      });

      examPrepRoot.addEventListener("focusout", (e) => {
        const target = e.target.closest("[data-ep-gland]");
        if (!target) return;
        const related = e.relatedTarget && e.relatedTarget.closest ? e.relatedTarget.closest("[data-ep-gland]") : null;
        if (!related) setGlandHover(target, null);
      });

      examPrepRoot.addEventListener("keydown", (e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        const target = e.target.closest("[data-ep-gland], .ep-ws-kpi.is-actionable");
        if (!target) return;
        e.preventDefault();
        target.click();
      });
    }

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
      pendingConflictRemote = null;
      await pushToGist(false);
    });

    document.getElementById("btn-conflict-use-remote").addEventListener("click", () => {
      if (pendingConflictRemote) {
        applyRemotePayload(pendingConflictRemote);
        pendingConflictRemote = null;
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

  /* ==========================================================================
     Dynamic Atmosphere Engine (Live Weather, Location, Time-of-Day & Season)
     ========================================================================== */

  function initDynamicAtmosphere() {
    const PREFS_KEY = "mymedjourn_atm_prefs";
    const GEO_KEY = "mymedjourn_atm_geo";
    const WEATHER_KEY = "mymedjourn_atm_weather";
    const GEO_TTL = 6 * 60 * 60 * 1000;
    const WEATHER_TTL = 25 * 60 * 1000;
    const DEFAULT_GEO = { lat: 10.8231, lon: 106.6297, label: "TP. Hồ Chí Minh" };

    const toggleBtn = document.getElementById("btn-atm-toggle");
    const pillIcon = document.getElementById("atm-pill-icon");
    const pillMeta = document.getElementById("atm-pill-meta");
    const popover = document.getElementById("atm-popover");
    const popoverTitle = document.getElementById("atm-popover-title");
    const refreshBtn = document.getElementById("btn-atm-refresh");
    const liveStrip = document.getElementById("atm-live-strip");
    const liveLoc = document.getElementById("atm-live-loc");
    const liveSeason = document.getElementById("atm-live-season");
    const liveMeta = document.getElementById("atm-live-meta");
    const manualPanel = document.getElementById("atm-manual-panel");
    const particlesToggle = document.getElementById("atm-particles-toggle");
    const modeTabs = Array.from(document.querySelectorAll(".atm-mode-tab"));
    const seasonChips = Array.from(document.querySelectorAll("[data-atm-season]"));
    const weatherChips = Array.from(document.querySelectorAll("[data-atm-weather]"));
    const canvas = document.getElementById("atm-canvas");
    const ctx = canvas ? canvas.getContext("2d", { alpha: true }) : null;
    const reducedMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

    const SEASON_LABELS = {
      spring: "Xuân",
      summer: "Hạ",
      autumn: "Thu",
      winter: "Đông"
    };

    const SEASON_TINTS = {
      spring: { g1: "rgba(244, 114, 182, 0.14)", g2: "rgba(52, 211, 153, 0.11)", accent: "#f472b6" },
      summer: { g1: "rgba(56, 189, 248, 0.15)", g2: "rgba(250, 204, 21, 0.1)", accent: "#38bdf8" },
      autumn: { g1: "rgba(245, 158, 11, 0.15)", g2: "rgba(234, 88, 12, 0.11)", accent: "#f59e0b" },
      winter: { g1: "rgba(148, 163, 184, 0.14)", g2: "rgba(99, 102, 241, 0.13)", accent: "#94a3b8" }
    };

    const WEATHER_PROFILES = {
      dawn: {
        label: "Bình minh",
        icon: "🌅",
        bgBase: "rgba(16, 14, 34, 0.52)",
        g1: "rgba(251, 113, 133, 0.18)",
        g2: "rgba(167, 139, 250, 0.15)",
        accent: "#fb7185",
        particleColor: "rgba(253, 224, 196, 0.65)",
        surfaceTint: "rgba(24, 20, 48, 0.58)"
      },
      "clear-day": {
        label: "Nắng nhẹ",
        icon: "☀️",
        bgBase: "rgba(10, 20, 42, 0.44)",
        g1: "rgba(56, 189, 248, 0.18)",
        g2: "rgba(20, 184, 166, 0.13)",
        accent: "#38bdf8",
        particleColor: "rgba(224, 242, 254, 0.52)",
        surfaceTint: "rgba(15, 28, 54, 0.54)"
      },
      rain: {
        label: "Mưa",
        icon: "🌧️",
        bgBase: "rgba(8, 14, 28, 0.64)",
        g1: "rgba(59, 130, 246, 0.15)",
        g2: "rgba(71, 85, 105, 0.16)",
        accent: "#60a5fa",
        particleColor: "rgba(186, 230, 253, 0.56)",
        surfaceTint: "rgba(12, 20, 36, 0.62)"
      },
      storm: {
        label: "Giông",
        icon: "⛈️",
        bgBase: "rgba(6, 9, 20, 0.74)",
        g1: "rgba(99, 102, 241, 0.18)",
        g2: "rgba(148, 163, 184, 0.12)",
        accent: "#818cf8",
        particleColor: "rgba(203, 213, 225, 0.68)",
        surfaceTint: "rgba(10, 14, 28, 0.68)"
      },
      sunset: {
        label: "Hoàng hôn",
        icon: "🌇",
        bgBase: "rgba(18, 13, 30, 0.54)",
        g1: "rgba(249, 115, 22, 0.2)",
        g2: "rgba(99, 102, 241, 0.16)",
        accent: "#fb923c",
        particleColor: "rgba(254, 215, 170, 0.62)",
        surfaceTint: "rgba(26, 18, 40, 0.58)"
      },
      "clear-night": {
        label: "Đêm sao",
        icon: "🌙",
        bgBase: "rgba(5, 8, 18, 0.62)",
        g1: "rgba(99, 102, 241, 0.14)",
        g2: "rgba(20, 184, 166, 0.1)",
        accent: "#818cf8",
        particleColor: "rgba(226, 232, 240, 0.8)",
        surfaceTint: "rgba(12, 18, 34, 0.6)"
      },
      snow: {
        label: "Tuyết",
        icon: "❄️",
        bgBase: "rgba(10, 17, 32, 0.58)",
        g1: "rgba(186, 230, 253, 0.16)",
        g2: "rgba(148, 163, 184, 0.14)",
        accent: "#bae6fd",
        particleColor: "rgba(241, 245, 249, 0.88)",
        surfaceTint: "rgba(15, 23, 42, 0.58)"
      }
    };

    function readJson(key) {
      try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : null;
      } catch (_e) {
        return null;
      }
    }

    function writeJson(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch (_e) {}
    }

    function computeSeason(date, lat) {
      const m = date.getMonth() + 1;
      const southern = typeof lat === "number" && lat < 0;
      let season = "winter";
      if (m >= 3 && m <= 5) season = "spring";
      else if (m >= 6 && m <= 8) season = "summer";
      else if (m >= 9 && m <= 11) season = "autumn";
      if (!southern) return season;
      const flip = { spring: "autumn", summer: "winter", autumn: "spring", winter: "summer" };
      return flip[season];
    }

    function computeTimePhase(now, weatherData) {
      const curMs = now.getTime();
      if (weatherData && weatherData.sunrise && weatherData.sunset) {
        const sr = Date.parse(weatherData.sunrise);
        const ss = Date.parse(weatherData.sunset);
        if (!Number.isNaN(sr) && !Number.isNaN(ss)) {
          const dawnStart = sr - 45 * 60 * 1000;
          const dawnEnd = sr + 60 * 60 * 1000;
          const duskStart = ss - 60 * 60 * 1000;
          const duskEnd = ss + 45 * 60 * 1000;
          if (curMs >= dawnStart && curMs < dawnEnd) return "dawn";
          if (curMs >= dawnEnd && curMs < duskStart) return "clear-day";
          if (curMs >= duskStart && curMs <= duskEnd) return "sunset";
          return "clear-night";
        }
      }
      const h = now.getHours() + now.getMinutes() / 60;
      if (h >= 5 && h < 7.2) return "dawn";
      if (h >= 7.2 && h < 17) return "clear-day";
      if (h >= 17 && h < 18.8) return "sunset";
      return "clear-night";
    }

    function mapWmoToWeather(code, timePhase) {
      if (typeof code !== "number") return timePhase;
      if (code >= 95) return "storm";
      if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "snow";
      if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return "rain";
      return timePhase;
    }

    function describeWmo(code, timePhase) {
      if (typeof code !== "number") return WEATHER_PROFILES[timePhase].label;
      if (code >= 95) return "Giông bão";
      if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "Tuyết rơi";
      if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return "Có mưa";
      if (code === 45 || code === 48) return "Sương mù";
      if (code >= 1 && code <= 3) return timePhase === "clear-night" ? "Đêm nhiều mây" : "Có mây";
      return WEATHER_PROFILES[timePhase].label;
    }

    function inferCityFromTimezone() {
      try {
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
        if (!tz || tz === "UTC" || tz.startsWith("Etc/") || !tz.includes("/")) return DEFAULT_GEO.label;
        if (tz.includes("Ho_Chi_Minh") || tz.includes("Saigon")) return "TP. Hồ Chí Minh";
        if (tz.includes("Hanoi") || tz.includes("Bangkok")) return "Hà Nội / Đông Dương";
        const part = tz.split("/").pop();
        return part ? part.replace(/_/g, " ") : DEFAULT_GEO.label;
      } catch (_e) {
        return DEFAULT_GEO.label;
      }
    }

    const savedPrefs = readJson(PREFS_KEY) || {};
    const prefs = {
      mode: savedPrefs.mode === "manual" ? "manual" : "auto",
      season: SEASON_LABELS[savedPrefs.season] ? savedPrefs.season : computeSeason(new Date(), DEFAULT_GEO.lat),
      weather: WEATHER_PROFILES[savedPrefs.weather] ? savedPrefs.weather : "clear-night",
      particles: savedPrefs.particles !== false && !reducedMotion
    };

    let geoState = readJson(GEO_KEY);
    if (!geoState || typeof geoState.lat !== "number") {
      geoState = { ...DEFAULT_GEO, label: inferCityFromTimezone(), ts: 0 };
    }
    let weatherState = readJson(WEATHER_KEY);

    let activeMood = "clear-night";
    let activeSeason = prefs.season;
    let particles = [];
    let shootingStar = null;
    let flashAlpha = 0;
    let nextFlashAt = 0;
    let rafId = null;
    let lastFrameMs = 0;
    let windTime = 0;
    let popoverOpen = false;

    function buildDotSprite(size, soft) {
      const c = document.createElement("canvas");
      c.width = size;
      c.height = size;
      const g = c.getContext("2d");
      const half = size / 2;
      if (soft) {
        const rg = g.createRadialGradient(half, half, 0, half, half, half);
        rg.addColorStop(0, "rgba(255, 255, 255, 1)");
        rg.addColorStop(0.52, "rgba(228, 241, 255, 0.58)");
        rg.addColorStop(1, "rgba(228, 241, 255, 0)");
        g.fillStyle = rg;
        g.fillRect(0, 0, size, size);
      } else {
        g.beginPath();
        g.arc(half, half, half - 1, 0, Math.PI * 2);
        g.fillStyle = "rgba(235, 244, 255, 1)";
        g.fill();
      }
      return c;
    }

    function buildCrystalSprite(size) {
      const c = document.createElement("canvas");
      c.width = size;
      c.height = size;
      const g = c.getContext("2d");
      const half = size / 2;
      const arm = half - 2;
      g.translate(half, half);
      g.strokeStyle = "rgba(244, 249, 255, 1)";
      g.lineWidth = 1.6;
      g.lineCap = "round";
      for (let k = 0; k < 6; k++) {
        g.rotate(Math.PI / 3);
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(0, -arm);
        g.moveTo(0, -arm * 0.55);
        g.lineTo(-arm * 0.27, -arm * 0.78);
        g.moveTo(0, -arm * 0.55);
        g.lineTo(arm * 0.27, -arm * 0.78);
        g.stroke();
      }
      return c;
    }

    const spriteFar = buildDotSprite(10, false);
    const spriteBokeh = buildDotSprite(24, true);
    const spriteCrystal = buildCrystalSprite(28);

    function createParticlesForMood(mood) {
      if (!canvas) return;
      const w = canvas.width || window.innerWidth;
      const h = canvas.height || window.innerHeight;
      const mobile = w < 768;
      particles = [];
      shootingStar = null;

      if (mood === "snow") {
        const count = mobile ? 26 : 48;
        for (let i = 0; i < count; i++) {
          const layer = Math.random();
          const isCrystal = layer > 0.88;
          const isNear = layer > 0.64;
          particles.push({
            kind: "snow",
            x: Math.random() * w,
            y: Math.random() * h,
            r: isCrystal ? 4.4 + Math.random() * 2.2 : isNear ? 2.6 + Math.random() * 2.6 : 1.0 + Math.random() * 1.4,
            vy: isNear ? 0.8 + Math.random() * 0.85 : 0.35 + Math.random() * 0.45,
            drift: (Math.random() - 0.5) * (isNear ? 0.5 : 0.24),
            phase: Math.random() * Math.PI * 2,
            wobble: 0.22 + Math.random() * 0.42,
            rot: Math.random() * Math.PI * 2,
            rotSpeed: (Math.random() - 0.5) * 0.02,
            alpha: isCrystal ? 0.6 + Math.random() * 0.25 : isNear ? 0.38 + Math.random() * 0.32 : 0.2 + Math.random() * 0.22,
            isCrystal,
            isNear
          });
        }
      } else if (mood === "rain" || mood === "storm") {
        const count = mood === "storm" ? (mobile ? 48 : 88) : (mobile ? 34 : 62);
        for (let i = 0; i < count; i++) {
          particles.push({
            kind: "rain",
            x: Math.random() * w,
            y: Math.random() * h,
            len: 12 + Math.random() * 16,
            vy: (mood === "storm" ? 13 : 9.5) + Math.random() * 5,
            vx: mood === "storm" ? -2.8 : -1.6,
            alpha: 0.14 + Math.random() * 0.24
          });
        }
      } else if (mood === "clear-night") {
        const count = mobile ? 34 : 64;
        for (let i = 0; i < count; i++) {
          particles.push({
            kind: "star",
            x: Math.random() * w,
            y: Math.random() * h * 0.78,
            r: 0.8 + Math.random() * 1.4,
            phase: Math.random() * Math.PI * 2,
            speed: 0.015 + Math.random() * 0.025,
            alpha: 0.25 + Math.random() * 0.55
          });
        }
      } else {
        const count = mobile ? 16 : 28;
        for (let i = 0; i < count; i++) {
          particles.push({
            kind: "mote",
            x: Math.random() * w,
            y: Math.random() * h,
            r: 1.4 + Math.random() * 2.2,
            vx: (Math.random() - 0.5) * 0.24,
            vy: -0.15 - Math.random() * 0.25,
            phase: Math.random() * Math.PI * 2,
            alpha: 0.14 + Math.random() * 0.22
          });
        }
      }
    }

    function resizeCanvas() {
      if (!canvas) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      createParticlesForMood(activeMood);
    }

    function drawParticles(nowMs) {
      if (!prefs.particles || reducedMotion || document.hidden || !canvas || !ctx) {
        rafId = null;
        return;
      }
      if (nowMs - lastFrameMs < 16) {
        rafId = requestAnimationFrame(drawParticles);
        return;
      }
      lastFrameMs = nowMs;
      const w = canvas.width;
      const h = canvas.height;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, w, h);

      if (activeMood === "snow") {
        windTime += 0.007;
        const windGust = Math.sin(windTime) * 0.36 + Math.cos(windTime * 2.1) * 0.14;
        for (let i = 0; i < particles.length; i++) {
          const f = particles[i];
          f.y += f.vy;
          f.x += f.drift + windGust * (f.isNear ? 1.0 : 0.4) + Math.sin(f.y * 0.017 + f.phase) * f.wobble;
          if (f.y > h + 14) {
            f.y = -12;
            f.x = Math.random() * w;
          }
          if (f.x > w + 14) f.x = -10;
          if (f.x < -14) f.x = w + 10;
          ctx.globalAlpha = f.alpha;
          const d = f.r * 2;
          if (f.isCrystal) {
            f.rot += f.rotSpeed;
            const cos = Math.cos(f.rot);
            const sin = Math.sin(f.rot);
            ctx.setTransform(cos, sin, -sin, cos, f.x, f.y);
            ctx.drawImage(spriteCrystal, -f.r, -f.r, d, d);
            ctx.setTransform(1, 0, 0, 1, 0, 0);
          } else if (f.isNear) {
            ctx.drawImage(spriteBokeh, f.x - f.r, f.y - f.r, d, d);
          } else {
            ctx.drawImage(spriteFar, f.x - f.r, f.y - f.r, d, d);
          }
        }
      } else if (activeMood === "rain" || activeMood === "storm") {
        ctx.strokeStyle = "rgba(186, 230, 253, 0.72)";
        ctx.lineWidth = 1.15;
        ctx.lineCap = "round";
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;
          if (p.y > h + 20) {
            p.y = -20;
            p.x = Math.random() * (w + 60);
          }
          if (p.x < -20) p.x = w + 10;
          ctx.globalAlpha = p.alpha;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + p.vx * 1.4, p.y + p.len);
          ctx.stroke();
        }
        if (activeMood === "storm") {
          if (nowMs > nextFlashAt) {
            flashAlpha = 0.14;
            nextFlashAt = nowMs + 4200 + Math.random() * 6500;
          }
          if (flashAlpha > 0.005) {
            ctx.globalAlpha = flashAlpha;
            ctx.fillStyle = "rgba(224, 231, 255, 1)";
            ctx.fillRect(0, 0, w, h);
            flashAlpha *= 0.86;
          }
        }
      } else if (activeMood === "clear-night") {
        ctx.fillStyle = "rgba(241, 245, 249, 1)";
        for (let i = 0; i < particles.length; i++) {
          const s = particles[i];
          s.phase += s.speed;
          ctx.globalAlpha = s.alpha * (0.55 + 0.45 * Math.sin(s.phase));
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
        if (!shootingStar && Math.random() < 0.004) {
          shootingStar = {
            x: w * (0.2 + Math.random() * 0.6),
            y: h * (0.05 + Math.random() * 0.25),
            vx: 9 + Math.random() * 4,
            vy: 4 + Math.random() * 2,
            life: 1
          };
        }
        if (shootingStar) {
          ctx.globalAlpha = shootingStar.life * 0.7;
          ctx.strokeStyle = "rgba(226, 232, 240, 1)";
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(shootingStar.x, shootingStar.y);
          ctx.lineTo(shootingStar.x - shootingStar.vx * 3.5, shootingStar.y - shootingStar.vy * 3.5);
          ctx.stroke();
          shootingStar.x += shootingStar.vx;
          shootingStar.y += shootingStar.vy;
          shootingStar.life -= 0.035;
          if (shootingStar.life <= 0) shootingStar = null;
        }
      } else {
        ctx.fillStyle = WEATHER_PROFILES[activeMood]?.particleColor || "rgba(255, 255, 255, 0.5)";
        for (let i = 0; i < particles.length; i++) {
          const m = particles[i];
          m.phase += 0.02;
          m.x += m.vx + Math.sin(m.phase) * 0.15;
          m.y += m.vy;
          if (m.y < -10) {
            m.y = h + 10;
            m.x = Math.random() * w;
          }
          ctx.globalAlpha = m.alpha * (0.65 + 0.35 * Math.sin(m.phase));
          ctx.beginPath();
          ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(drawParticles);
    }

    function syncParticleLoop() {
      if (!canvas) return;
      if (prefs.particles && !reducedMotion && !document.hidden) {
        canvas.style.display = "block";
        if (!particles.length) resizeCanvas();
        if (!rafId) rafId = requestAnimationFrame(drawParticles);
      } else {
        canvas.style.display = "none";
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      }
    }

    function applyAtmosphere() {
      const now = new Date();
      const autoSeason = computeSeason(now, geoState.lat);
      const timePhase = computeTimePhase(now, weatherState);
      const autoMood = weatherState ? mapWmoToWeather(weatherState.code, timePhase) : timePhase;

      const prevMood = activeMood;
      activeSeason = prefs.mode === "manual" ? prefs.season : autoSeason;
      activeMood = prefs.mode === "manual" ? prefs.weather : autoMood;

      const profile = WEATHER_PROFILES[activeMood] || WEATHER_PROFILES["clear-night"];
      const seasonTint = SEASON_TINTS[activeSeason] || SEASON_TINTS.winter;
      const rootStyle = document.documentElement.style;
      rootStyle.setProperty("--atm-bg-base", profile.bgBase);
      rootStyle.setProperty("--atm-glow-1", prefs.mode === "manual" ? seasonTint.g1 : profile.g1);
      rootStyle.setProperty("--atm-glow-2", profile.g2);
      rootStyle.setProperty("--atm-accent", profile.accent);
      rootStyle.setProperty("--atm-particle-color", profile.particleColor);
      rootStyle.setProperty("--atm-surface-tint", profile.surfaceTint);

      if (pillIcon) pillIcon.textContent = profile.icon;
      if (pillMeta) {
        if (prefs.mode === "auto" && weatherState && typeof weatherState.temp === "number") {
          pillMeta.textContent = `${Math.round(weatherState.temp)}°`;
        } else {
          pillMeta.textContent = profile.label;
        }
      }

      if (popoverTitle) {
        popoverTitle.textContent = prefs.mode === "auto" ? "Không khí tự động" : `${SEASON_LABELS[activeSeason]} · ${profile.label}`;
      }
      if (liveLoc) liveLoc.textContent = geoState.label || DEFAULT_GEO.label;
      if (liveSeason) liveSeason.textContent = `Mùa ${SEASON_LABELS[autoSeason]}`;
      if (liveMeta) {
        const phaseLabel = WEATHER_PROFILES[timePhase]?.label || "Ban đêm";
        if (weatherState && typeof weatherState.temp === "number") {
          liveMeta.textContent = `${phaseLabel} · ${describeWmo(weatherState.code, timePhase)} · ${Math.round(weatherState.temp)}°C`;
        } else {
          liveMeta.textContent = `${phaseLabel} · Theo đồng hồ địa phương`;
        }
      }

      if (liveStrip) liveStrip.hidden = prefs.mode !== "auto";
      if (manualPanel) manualPanel.hidden = prefs.mode !== "manual";
      if (particlesToggle) particlesToggle.checked = prefs.particles;

      modeTabs.forEach((tab) => {
        const isOn = tab.dataset.atmMode === prefs.mode;
        tab.classList.toggle("active", isOn);
        tab.setAttribute("aria-selected", isOn ? "true" : "false");
      });
      seasonChips.forEach((chip) => {
        chip.classList.toggle("active", chip.dataset.atmSeason === prefs.season);
      });
      weatherChips.forEach((chip) => {
        chip.classList.toggle("active", chip.dataset.atmWeather === prefs.weather);
      });

      if (prevMood !== activeMood) {
        createParticlesForMood(activeMood);
      }
      syncParticleLoop();
      if (popoverOpen && typeof LiquidTabGroup !== "undefined") {
        requestAnimationFrame(() => LiquidTabGroup.syncAll(false));
      }
    }

    async function fetchWeather(force) {
      const now = Date.now();
      if (!force && weatherState && now - (weatherState.ts || 0) < WEATHER_TTL) {
        applyAtmosphere();
        return;
      }
      if (refreshBtn) refreshBtn.classList.add("is-spinning");
      try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(geoState.lat)}&longitude=${encodeURIComponent(geoState.lon)}&current=temperature_2m,weather_code,is_day&daily=sunrise,sunset&timezone=auto`;
        const res = await fetch(url);
        if (res.ok) {
          const data = await res.json();
          const cur = data && data.current ? data.current : {};
          const daily = data && data.daily ? data.daily : {};
          weatherState = {
            temp: typeof cur.temperature_2m === "number" ? cur.temperature_2m : null,
            code: typeof cur.weather_code === "number" ? cur.weather_code : null,
            isDay: cur.is_day === 1,
            sunrise: Array.isArray(daily.sunrise) ? daily.sunrise[0] : null,
            sunset: Array.isArray(daily.sunset) ? daily.sunset[0] : null,
            ts: Date.now()
          };
          writeJson(WEATHER_KEY, weatherState);
        }
      } catch (_e) {
        // Offline / blocked fallback: keep clock-based lighting silently
      } finally {
        if (refreshBtn) refreshBtn.classList.remove("is-spinning");
        applyAtmosphere();
      }
    }

    function refreshLocationAndWeather(forceGeo) {
      const now = Date.now();
      if (!forceGeo && geoState && now - (geoState.ts || 0) < GEO_TTL) {
        fetchWeather(forceGeo);
        return;
      }
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            geoState = {
              lat: Number(pos.coords.latitude.toFixed(4)),
              lon: Number(pos.coords.longitude.toFixed(4)),
              label: inferCityFromTimezone(),
              ts: Date.now()
            };
            writeJson(GEO_KEY, geoState);
            fetchWeather(true);
          },
          () => {
            geoState = { ...DEFAULT_GEO, label: inferCityFromTimezone(), ts: Date.now() };
            writeJson(GEO_KEY, geoState);
            fetchWeather(forceGeo);
          },
          { timeout: 5000, maximumAge: GEO_TTL }
        );
      } else {
        fetchWeather(forceGeo);
      }
    }

    function setPopoverOpen(open) {
      if (!popover || !toggleBtn) return;
      popoverOpen = open;
      toggleBtn.setAttribute("aria-expanded", open ? "true" : "false");
      if (open) {
        popover.hidden = false;
        requestAnimationFrame(() => {
          popover.classList.add("is-open");
          if (typeof LiquidTabGroup !== "undefined") LiquidTabGroup.syncAll(true);
        });
      } else {
        popover.classList.remove("is-open");
        setTimeout(() => {
          if (!popoverOpen) popover.hidden = true;
        }, 190);
      }
    }

    if (toggleBtn) {
      toggleBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        setPopoverOpen(!popoverOpen);
      });
    }

    document.addEventListener("click", (e) => {
      if (!popoverOpen || !popover) return;
      if (e.target.closest("#atm-switcher-wrap")) return;
      setPopoverOpen(false);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && popoverOpen) {
        setPopoverOpen(false);
        if (toggleBtn) toggleBtn.focus();
      }
    });

    modeTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        prefs.mode = tab.dataset.atmMode === "manual" ? "manual" : "auto";
        writeJson(PREFS_KEY, prefs);
        applyAtmosphere();
      });
    });

    seasonChips.forEach((chip) => {
      chip.addEventListener("click", () => {
        prefs.mode = "manual";
        prefs.season = chip.dataset.atmSeason;
        writeJson(PREFS_KEY, prefs);
        applyAtmosphere();
      });
    });

    weatherChips.forEach((chip) => {
      chip.addEventListener("click", () => {
        prefs.mode = "manual";
        prefs.weather = chip.dataset.atmWeather;
        writeJson(PREFS_KEY, prefs);
        applyAtmosphere();
      });
    });

    if (particlesToggle) {
      particlesToggle.addEventListener("change", () => {
        prefs.particles = !!particlesToggle.checked;
        writeJson(PREFS_KEY, prefs);
        syncParticleLoop();
      });
    }

    if (refreshBtn) {
      refreshBtn.addEventListener("click", () => {
        refreshLocationAndWeather(true);
      });
    }

    window.addEventListener("resize", resizeCanvas);
    document.addEventListener("visibilitychange", syncParticleLoop);
    setInterval(applyAtmosphere, 60 * 1000);

    resizeCanvas();
    applyAtmosphere();
    refreshLocationAndWeather(false);
  }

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
    initDynamicAtmosphere();
    initMorphingIndicators();
    initGlassSpotlight();
    ExamCountdownEngine.start();
    ExamPrepBank.loadAll();

    // Global delegation for TSV/ZIP Importer, Anki Cloze Player & Quiz Player
    document.addEventListener("click", (e) => {
      if (e.target.id === "ep-import-backdrop" || e.target.closest("#btn-ep-import-close") || e.target.closest("#btn-ep-import-cancel")) {
        epImportState.open = false;
        renderEpOverlayModal();
        return;
      }
      if (e.target.closest("#btn-ep-import-commit")) {
        commitEpImport();
        return;
      }
      if (e.target.closest("#btn-ep-anki-exit")) {
        epAnkiSession = null;
        renderEpOverlayModal();
        renderExamPrep();
        return;
      }
      if (e.target.closest("#btn-ep-anki-reveal")) {
        if (epAnkiSession) {
          epAnkiSession.revealed = true;
          renderEpOverlayModal();
        }
        return;
      }
      const gradeBtn = e.target.closest("[data-anki-grade]");
      if (gradeBtn) {
        gradeAnkiCard(Number(gradeBtn.getAttribute("data-anki-grade")));
        return;
      }
      if (e.target.closest("#btn-ep-quiz-exit")) {
        closeQuizSession();
        return;
      }
      if (e.target.closest("#btn-ep-quiz-submit")) {
        submitQuizSession(false);
        return;
      }
      if (e.target.closest("#btn-ep-quiz-finish")) {
        submitQuizSession(true);
        return;
      }
      const navFilterBtn = e.target.closest("[data-quiz-nav-filter]");
      if (navFilterBtn && epQuizSession) {
        epQuizSession.navFilter = navFilterBtn.getAttribute("data-quiz-nav-filter") || "all";
        renderEpOverlayModal();
        return;
      }
      if (e.target.closest("#ep-img-lightbox")) {
        epZoomedImageSrc = "";
        renderEpOverlayModal();
        return;
      }
      const zoomImg = e.target.closest(".ep-session-shell .ep-inline-img");
      if (zoomImg) {
        epZoomedImageSrc = zoomImg.getAttribute("src") || "";
        renderEpOverlayModal();
        return;
      }
      if (e.target.closest("#btn-ep-quiz-prev")) {
        if (epQuizSession && epQuizSession.idx > 0) {
          navigateQuizTo(epQuizSession.idx - 1);
        }
        return;
      }
      if (e.target.closest("#btn-ep-quiz-next")) {
        if (epQuizSession && epQuizSession.idx + 1 < epQuizSession.items.length) {
          navigateQuizTo(epQuizSession.idx + 1);
        }
        return;
      }
      if (e.target.closest("#btn-ep-quiz-flag")) {
        if (epQuizSession) {
          const q = epQuizSession.items[epQuizSession.idx]?.q;
          if (q) {
            const prev = epProgress.qProgress[q.id] || { attempts: 0, correctCount: 0, wrongCount: 0, lastCorrect: false, flagged: false, note: "" };
            epProgress.qProgress[q.id] = { ...prev, flagged: !prev.flagged, updatedAt: new Date().toISOString() };
            saveExamPrepProgress();
            renderEpOverlayModal();
          }
        }
        return;
      }
      if (e.target.closest("#btn-ep-quiz-note")) {
        if (epQuizSession) {
          epQuizSession.showNoteBox = !epQuizSession.showNoteBox;
          renderEpOverlayModal();
        }
        return;
      }
      const errTagBtn = e.target.closest("[data-quiz-errtag]");
      if (errTagBtn && epQuizSession) {
        const q = epQuizSession.items[epQuizSession.idx]?.q;
        if (q) {
          const tagVal = errTagBtn.getAttribute("data-quiz-errtag") || "";
          const prev = epProgress.qProgress[q.id] || { attempts: 0, correctCount: 0, wrongCount: 0, lastCorrect: false, flagged: false, note: "" };
          epProgress.qProgress[q.id] = { ...prev, errorTag: prev.errorTag === tagVal ? "" : tagVal, updatedAt: new Date().toISOString() };
          saveExamPrepProgress();
          renderEpOverlayModal();
        }
        return;
      }
      const elimBtn = e.target.closest("[data-quiz-elim]");
      if (elimBtn) {
        toggleQuizOptionEliminate(elimBtn.getAttribute("data-quiz-elim"));
        return;
      }
      const optBtn = e.target.closest("[data-quiz-opt]");
      if (optBtn) {
        selectQuizOption(optBtn.getAttribute("data-quiz-opt"));
        return;
      }
      const jumpBtn = e.target.closest("[data-quiz-jump]");
      if (jumpBtn && epQuizSession) {
        navigateQuizTo(Number(jumpBtn.getAttribute("data-quiz-jump")) || 0);
      }
    });

    document.addEventListener("change", (e) => {
      if (e.target.id === "input-ep-import-files") {
        processEpImportFiles(e.target.files);
      } else if (e.target.name === "ep-import-mode") {
        epImportState.mergeMode = e.target.value === "replace" ? "replace" : "merge";
      } else if (e.target.id === "select-ep-import-lesson") {
        epImportState.targetLessonNum = Number(e.target.value) || 0;
      }
    });

    document.addEventListener("input", (e) => {
      if (e.target.id === "ep-anki-mynote" && epAnkiSession) {
        const card = epAnkiSession.queue[epAnkiSession.idx];
        if (card) {
          const prev = epProgress.cProgress[card.id] || { reps: 0, lapses: 0, intervalDays: 0, ease: 2.5, dueAt: 0 };
          epProgress.cProgress[card.id] = { ...prev, note: e.target.value, updatedAt: new Date().toISOString() };
          saveExamPrepProgress();
        }
      } else if (e.target.id === "ep-quiz-mynote" && epQuizSession) {
        const q = epQuizSession.items[epQuizSession.idx]?.q;
        if (q) {
          const prev = epProgress.qProgress[q.id] || { attempts: 0, correctCount: 0, wrongCount: 0, lastCorrect: false, flagged: false };
          epProgress.qProgress[q.id] = { ...prev, note: e.target.value, updatedAt: new Date().toISOString() };
          saveExamPrepProgress();
        }
      }
    });

    document.addEventListener("dragover", (e) => {
      const drop = e.target.closest("#ep-anki-dropzone, #ep-modal-dropzone");
      if (drop) {
        e.preventDefault();
        drop.classList.add("is-dragover");
      }
    });

    document.addEventListener("dragleave", (e) => {
      const drop = e.target.closest("#ep-anki-dropzone, #ep-modal-dropzone");
      if (drop) drop.classList.remove("is-dragover");
    });

    document.addEventListener("drop", (e) => {
      const drop = e.target.closest("#ep-anki-dropzone, #ep-modal-dropzone");
      if (!drop) return;
      e.preventDefault();
      drop.classList.remove("is-dragover");
      const files = e.dataTransfer ? e.dataTransfer.files : null;
      if (!files || !files.length) return;
      if (drop.id === "ep-anki-dropzone" && examPrepActiveSubjectId) {
        openEpImportModal(examPrepActiveSubjectId);
      }
      processEpImportFiles(files);
    });

    document.addEventListener("keydown", (e) => {
      const tag = e.target && e.target.tagName;
      const isTyping = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || e.target?.isContentEditable;
      if (epImportState.open && e.key === "Escape") {
        epImportState.open = false;
        renderEpOverlayModal();
        return;
      }
      if (epAnkiSession) {
        if (e.key === "Escape") {
          epAnkiSession = null;
          renderEpOverlayModal();
          renderExamPrep();
          return;
        }
        if (isTyping) return;
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          if (!epAnkiSession.revealed) {
            epAnkiSession.revealed = true;
            renderEpOverlayModal();
          }
          return;
        }
        if (epAnkiSession.revealed && ["1", "2", "3", "4"].includes(e.key)) {
          gradeAnkiCard(Number(e.key));
        }
        return;
      }
      if (epQuizSession) {
        if (e.key === "Escape") {
          if (epZoomedImageSrc) {
            epZoomedImageSrc = "";
            renderEpOverlayModal();
          } else {
            closeQuizSession();
          }
          return;
        }
        if (isTyping) return;
        const curItem = epQuizSession.items[epQuizSession.idx];
        if (["1", "2", "3", "4", "5"].includes(e.key) && curItem) {
          const origKey = curItem.displayKeys[Number(e.key) - 1];
          if (origKey) selectQuizOption(origKey);
        } else if (["a", "b", "c", "d", "e"].includes(e.key.toLowerCase()) && curItem) {
          const idx = ["a", "b", "c", "d", "e"].indexOf(e.key.toLowerCase());
          const origKey = curItem.displayKeys[idx];
          if (origKey) selectQuizOption(origKey);
        } else if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          if (epQuizSession.idx + 1 < epQuizSession.items.length) {
            navigateQuizTo(epQuizSession.idx + 1);
          } else if (epQuizSession.mode === "exam" && !epQuizSession.submitted) {
            submitQuizSession(false);
          } else {
            submitQuizSession(true);
          }
        } else if (e.key === "ArrowRight" && epQuizSession.idx + 1 < epQuizSession.items.length) {
          navigateQuizTo(epQuizSession.idx + 1);
        } else if (e.key === "ArrowLeft" && epQuizSession.idx > 0) {
          navigateQuizTo(epQuizSession.idx - 1);
        } else if (e.key.toLowerCase() === "f") {
          document.getElementById("btn-ep-quiz-flag")?.click();
        } else if (e.key.toLowerCase() === "n") {
          epQuizSession.showNoteBox = !epQuizSession.showNoteBox;
          renderEpOverlayModal();
        }
      }
    });

    document.addEventListener("contextmenu", (e) => {
      if (!epQuizSession) return;
      const optBtn = e.target.closest("[data-quiz-opt]");
      if (optBtn) {
        e.preventDefault();
        toggleQuizOptionEliminate(optBtn.getAttribute("data-quiz-opt"));
      }
    });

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
