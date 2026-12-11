# Release BA audit — 13/11/2026

Phạm vi: đối chiếu các route, hành động, module nguồn và hành trình người dùng của bản web hiện tại. Chỉ ghi kết quả có căn cứ; audit source không thay kiểm thử trình duyệt của QA hoặc kiểm tra website sau triển khai. Không thêm module mới trong lượt này.

## Kết luận phát hành

Bản web có chức năng dùng thật và dữ liệu thật trong phạm vi công bố; **chưa đầy đủ toàn bộ ý tưởng ban đầu**. Không thấy trang chức năng chính chỉ là nút giả hoặc thông báo “sắp ra mắt”. Các trạng thái chưa có ngày lưu, tệp âm thanh, lịch sử hay yêu thích trên thiết bị mới là trạng thái hợp lệ, không được lấp bằng người dùng/sự kiện mẫu giả.

Gói triển khai có lỗi đường dẫn ZIP Windows đã được phát hiện; `tools/package_netlify.py` hiện ghi `as_posix()` và kiểm `ZipInfo.orig_filename`, không dựa vào đường dẫn đã được Windows chuẩn hóa. Site live trước đó trả 404 tài nguyên chưa được xem là đã sửa chỉ vì local hoặc ZIP đã sửa. Lần triển khai cuối phải vào **site tài khoản người dùng `annhieninfo.netlify.app`**, rồi xác nhận HTTP và giao diện trực tiếp; không thay bằng site preview ẩn danh.

## Ma trận hành trình

| Hành trình / route | Đang dùng được theo source và kiểm thử đã ghi | Dữ liệu / giới hạn thực |
| --- | --- | --- |
| Trang chủ `/` | Ngày hiện tại cập nhật client, Nên/Nên tránh, truy cập công cụ, hướng dẫn Tết, kệ trong ngày và việc sắp tới | Không số người dùng/lượt thích giả. Không-JS giữ mốc ngày build có nhãn; kệ fallback là kệ nguồn thực. Lỗi lọc footer rotation được báo riêng dưới. |
| Lịch `/lich-viet/`, `/lich-viet/[year]/[month]/` | Chọn ngày/chuyển tháng/về hôm nay, chi tiết âm dương/can chi/giờ hoàng đạo, lưu ngày/ghi chú và ICS | UTC+7, dữ liệu tính 1900–2100; quy ước ngày tốt không phải cam kết kết quả. Query ngày dùng trang lịch chung, không tạo trang cá nhân công khai. |
| `/doi-am-duong/` | Hai chiều đổi lịch, tháng nhuận riêng, báo ngày không tồn tại | Không tự nắn ngày sai sang tháng sau. Năm mặc định hiện là 2026, là giá trị nhập mặc định chứ không dự báo dữ liệu năm khác chưa có. |
| `/ngay-tot/` | Năm việc có tập trực theo mục đích, ngày sinh một/hai người khi phù hợp, loại ngày kiêng, cuối tuần và căn cứ lựa chọn | AN-PURPOSE-1, một nguồn/nhánh quy ước; nhập trạch và động thổ có thể trùng thật. Không bộ Ngọc Hạp/tứ trụ đầy đủ hoặc giờ/hướng xuất hành. Kết quả rỗng là bộ lọc không tìm được, không phải thiếu bảng giả. |
| `/kinh-phat/` và 26 trang phẩm | Đọc, cỡ chữ, vị trí đọc, dấu trang, chia sẻ liên kết kệ và tìm trong kinh | Toàn Pháp Cú 423 kệ CC0 theo ấn bản hiện dùng. 10 mục ngoài nguồn chỉ là liên kết cần mạng; không 10 kinh offline bổ sung. |
| `/nghe-kinh/` | Mõ đóng gói CC0, 3 bản tụng Làng Mai qua YouTube, import/xóa/phát tệp cá nhân IndexedDB, tốc độ/lặp/hẹn tắt native player | Chưa có gói nhiều bản tụng tiếng Việt được phép phân phối offline. Điều khiển native không hứa áp dụng YouTube; phát nền tùy thiết bị. Không tải hoặc trích audio YouTube. |
| `/tet/` và 6 trang lễ | Mâm món cụ thể, chay/mặn để chọn, checklist lưu cục bộ, điền tên/địa chỉ/ngày, in lời khấn hoặc danh sách | 46 mục chuẩn bị; lời khấn tự biên soạn có nhãn, không giả văn khấn/văn tế cổ. Hóa vàng không bắt buộc mùng Ba; giao thừa tách trong/ngoài trời. Quyền in máy thực chưa được test; PDF đã có bằng chứng riêng. |
| `/van-hoa/` và 11 bài | Đọc và lọc danh mục; lối vào Văn khấn dùng query danh mục | 11 bài, trong đó 3 lời nguyện tự biên soạn. Không cơ sở dữ liệu mọi phong tục/nghi lễ theo tất cả vùng miền. |
| `/tro-ly/` | Câu gợi ý, hỏi lịch/tuổi/ngày tốt/văn hóa, lịch sử cục bộ và xóa lịch sử | Nhận diện ý định, có ngữ cảnh hạn chế; chưa Qwen/AI tổng quát. Lỗi nhận câu hỏi kệ ngắn và footer đã báo root. Không gọi câu ngoài phạm vi là dữ liệu chưa nạp của mô hình AI. |
| `/ca-nhan/` | Hồ sơ/tùy chỉnh, ngày và ghi chú, yêu thích, backup/restore có xác nhận | Không tài khoản/đồng bộ. Backup chung không gồm audio, hồ sơ sinh lá số hoặc chuỗi âm; UI ghi rõ phần riêng. |
| Cá nhân: ngày âm cần nhớ | CRUD chuỗi giỗ/sinh nhật âm/mùng Một/rằm, tháng nhuận/ngày30, lần tới, ICS một lần, JSON riêng | MVP chỉ lặp âm; không tự nhắc khi đóng web, không ICS lặp âm tự động. Xóa chuỗi có nhãn và xác nhận. |
| `/offline/` | Tải có chủ đích, tiến độ/hash/quota, trạng thái, giữ cache cũ đến bản mới đủ, xóa cache riêng | Khoảng 3,2 MiB tùy build; con số chính xác lấy manifest bản cuối. Giữ Pháp Cú/Tết/lịch/công cụ/mõ, không YouTube hay toàn văn nguồn ngoài. Dữ liệu cá nhân không bị nút xóa cache xóa theo. |
| `/tu-vi/` | Lá số 12 cung, 14 chính tinh, phụ tinh/tứ hóa/vòng sao/đại-tiểu hạn, chọn quy ước giờ Tý và nhuận, ghi nhớ tự chọn/quên | iztro 2.6.5 với kiểm ngày âm VN; không hiệu chỉnh giờ mặt trời/múi giờ lịch sử, từ chối tháng nhuận không biểu diễn được. Không dự báo công việc/tài lộc/tình cảm hằng ngày/tuần/tháng. |
| `/tuoi-con-giap/` | Tra năm âm theo ngày sinh, tam/lục hợp và đối xung | Phân nhóm văn hóa, không đánh giá sự hòa hợp thật hoặc dự báo vận hạn. |
| `/tim-kiem/` | Toàn bộ chỉ mục tĩnh: 11 bài văn hóa, 6 lễ, 26 phẩm/423 nhóm kệ, 10 nguồn ngoài và công cụ; không dấu/đ, danh mục, ranking, query/back/forward và offline | Không index hồ sơ/chat/dữ liệu sinh. Kệ 423 có đoạn đầy đủ và anchor; nguồn ngoài giữ nhãn cần mạng. Không thống kê tìm kiếm máy chủ hoặc AI semantic. |
| Việc sắp tới trên Home | Gộp ngày lưu và lần tới của chuỗi âm, 60 ngày, 3 việc gần nhất và tổng; refresh storage/visibility | Chỉ dữ liệu của người dùng, không sự kiện mẫu khi trống; không phải toàn bộ occurrence của mọi chuỗi trong 60 ngày. |
| `/video/` | Shuffle không lặp trong chu kỳ, lịch sử trước/sau, vuốt vùng thông tin, một iframe, yêu thích/chia sẻ, giải phóng khi rời | 3 video tuyển chọn, cần mạng. Chưa phải feed/cộng đồng hoặc bộ video lớn. Vuốt trực tiếp trong iframe do YouTube kiểm soát, UI đã hướng dẫn vùng thông tin/nút. |
| Nguồn/quyền riêng tư/404/sitemap/robots | Trang đọc và các endpoint thật có trong source | Có cấu hình SEO không đồng nghĩa đã index, có traffic hoặc đạt top1. Tìm kiếm trang cá nhân/chat/audio/video noindex theo thiết kế. |

## Phát hiện và mức độ

### P0 — giao bản live đúng, tài nguyên phải tải được

**Trạng thái chưa được BA xác nhận đã đóng trên production.** Trước đó site tài khoản người dùng trả HTML200 nhưng CSS/icon/route lồng404. Root đã sửa đóng gói POSIX; `tests/packaging-fixed-run.log` có gate ZIP1/1 đạt. Cần chạy lại bản giải nén mới của chính ZIP cuối (không dùng dist thay thế), rồi triển khai đúng site và xác nhận stylesheet/font/icon/route lồng/SW qua HTTP. Không nhầm log browser trên Windows tự chuẩn hóa ZIP cũ với portable validation.

Không có quyền phiên đăng nhập Netlify của người dùng trong môi trường hiện tại; root ghi nhận API401 khi chưa đăng nhập, và lệnh Chrome automation bị policy chặn. Chưa xem đây là thao tác deploy thành công. Hoàn thiện mọi kiểm tra và gói trước khi cần bước xác thực/triển khai của tài khoản người dùng; không tạo anonymous production thay thế.

### P1 — trợ lý trả kệ đúng nội dung, nhận câu hỏi ngắn

Source `src/lib/assistant.ts` ở lần đọc audit chỉ vào nhánh kệ khi có “kinh”, “phat” hoặc “bai ke”; câu “Kệ 423” rơi fallback. Trong nhánh đó filter chỉ bỏ `:0` nên lấy footer “Hết phẩm/Hết kinh” và đoạn rỗng cùng kệ423. Đã báo root Code sửa: nhận shortcut kệ/câu+số, chỉ lấy đoạn kệ không rỗng, loại footer; unit kiểm1..423 và out-of-range. **Đã kiểm lại source root sửa và unit `tests/assistant-verses.test.ts` cho kệ 1/20/423 và 424; chờ browser regression bản cuối.**

### P2 — quote trên Home có thể dính footer cuối kinh

Rotation trong `src/scripts/app.ts` chỉ loại “Hết phẩm”, chưa loại “Hết kinh” và đoạn rỗng. Kệ423 có nhiều đoạn rỗng cuối ấn bản, nên có thể tạo khoảng trắng/footer khi tới lượt. Đã báo root dùng cùng bộ lọc. Không phải thiếu nội dung kinh; đây là lỗi chọn đoạn để trích. **Đã kiểm lại source root thêm trim và loại cả “Hết phẩm/Hết kinh”; chờ browser regression quote bản cuối.**

### P1 — gate thiết bị Android chưa có bằng chứng

QA ghi không có adb device; emulator thiếu hypervisor và firmware virtualization chưa bật. Browser viewport nhỏ/200% đã test nhưng không thay Android thật. Chưa xác nhận autoplay/âm lượng, bàn phím, in/PDF, cài PWA và phát nền trên thiết bị vật lý. Không cần mở rộng module để che phần kiểm thử còn thiếu; ghi rõ khi bàn giao web.

### P2 — giới hạn nội dung còn thật, không đổi nhãn thành “đầy đủ”

Quyền bản dịch/bản thu mới là blocker của gói kinh/tụng Việt phong phú. `offline-sutras.json` bổ sung có `books/audio=[]` có chủ đích. Pháp Cú423, 3 bản tụng online và import audio cá nhân đang có thật. Tử vi ngày/tuần/tháng và AI local vẫn chưa làm. Đây là phạm vi chưa đạt ý tưởng ban đầu, không phải nút chết cần bịa dữ liệu để đóng issue.

## Bằng chứng hiện có và điều kiện chốt

- Source đọc: toàn bộ route trong `src/pages`, thành phần tương tác, `app.ts` và các script/module calendar/planning/assistant/astrology/recurring/upcoming/search/audio/offline/tet/store.
- QA trước lượt audit:108/108 browser theo `final-search-upcoming-browser-run.log`. Lượt desktop spacing trong `final-flow-browser-run.log` đã kết thúc 116 passed, 1 skipped, 1,6 phút; đây là lượt trước sửa trích kệ cuối nên vẫn cần regression sau fix.
- Gói POSIX mới có test kiểm `orig_filename`; phải kết hợp test assets trên chính gói cuối sau các sửa tiếp theo.
- Chỉ chốt web release khi lỗi P1/P2 trích kệ đã sửa, lượt regression và gói cuối đạt, rồi live có CSS/font/icon/route thực trên site tài khoản người dùng. Không gọi tất cả mục tiêu sản phẩm/thiết bị/SEO đã hoàn thành sau khi deploy.
