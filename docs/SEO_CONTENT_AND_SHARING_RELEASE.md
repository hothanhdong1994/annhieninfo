# Nội dung thực dụng và thẻ chia sẻ — 13/11/2026

## Phạm vi

Giữ thiết kế đã duyệt, bổ sung chiều sâu cho bốn nhóm chức năng hiện có. Không thêm menu chính, không tạo hàng loạt trang năm sinh/ngày với nội dung lặp và không gắn nhãn đã được chuyên gia thẩm định.

## Nội dung mới

- `/huong-dan/`: danh sách hướng dẫn.
- `/huong-dan/ngay-gio-thang-thieu-thang-nhuan/`: đối chiếu lịch, xử lý lời nhắc ngày 30, lựa chọn tháng thường/nhuận; phân biệt tùy chọn công cụ với nếp lễ gia đình.
- `/huong-dan/chon-ngay-khai-truong/`: cách chọn khoảng ngày, hiểu bộ lọc AN-PURPOSE-1, đọc lý do, xử lý khi không có kết quả và kiểm tra điều kiện vận hành thực tế.
- `/huong-dan/in-van-khan-luu-pdf/`: điền bản đọc, in A4, lưu PDF nếu thiết bị hỗ trợ, mở ngoài trình duyệt Facebook khi thiếu lệnh in và lưu ý dữ liệu cá nhân.
- `/huong-dan/tu-vi-khong-biet-gio-sinh/`: mức thông tin theo năm/giới tính/ngày giờ, lưu ý năm âm đầu năm dương, không tự đoán giờ và không khẳng định khả năng dự báo.

Mỗi bài có mục lục, checklist, câu hỏi/đáp hiển thị, liên kết công cụ và nguồn. Nội dung biên soạn nguyên bản theo chức năng hiện có, không sao chép văn bản từ nguồn. Article JSON-LD thể hiện đúng tổ chức biên soạn và ngày phát hành; không khai báo FAQ rich result. Các hub liên kết bài liên quan; tìm kiếm nội bộ thêm nhóm Hướng dẫn, hỗ trợ không dấu. Link hướng dẫn khai trương đặt đúng mục đích được phép trong biểu mẫu, không tự gửi hoặc thêm dữ liệu cá nhân.

Sitemap tăng từ 97 lên 102 URL. Sitemap đã gửi Google có thể được đọc lại; không phải tạo sitemap hoặc xác minh tên miền lần nữa. Google quyết định thu thập và lập chỉ mục.

## Thẻ chia sẻ

- Ảnh JPEG mới 1200×630: `/assets/social/an-nhien-v1.jpg`, logo và font tiếng Việt hiện có; script tái tạo `tools/build-share-image.mjs`.
- Toàn bộ trang có Open Graph site name, ảnh URL HTTPS tuyệt đối, MIME, kích thước, alt; Twitter large-image metadata.
- Title/description/URL giữ riêng từng trang; Article dùng `og:type=article`.
- Metadata nằm trong HTML tĩnh, không phụ thuộc thực thi JavaScript.
- Không thêm SDK Facebook, tracking pixel, App ID giả hoặc tài khoản Facebook của người phát triển.

Facebook/Messenger quyết định cách hiển thị và có bộ nhớ đệm riêng. Kiểm tra HTML bằng user-agent Facebook không tương đương Facebook đã lấy lại dữ liệu thành công. Nếu tin nhắn cũ vẫn không có ảnh, chủ tài khoản mở https://developers.facebook.com/tools/debug/, nhập URL chính xác và chọn Scrape Again nếu công cụ cho phép. Tin nhắn đã gửi không bảo đảm tự cập nhật; thử gửi liên kết mới sau khi thu thập lại.

## Kiểm tra

- Astro check: 0 lỗi, cảnh báo, gợi ý.
- Unit/data: 56/56 pass (`artifacts/seo-content-unit.log`).
- Gate production SEO: 102 URL pass (`artifacts/seo-content-gate.log`).
- Browser local: 3/3 pass (`artifacts/seo-content-browser-local.log`): metadata/raw HTML + JPEG, bốn bài khi tắt JavaScript và viewport 360px, liên kết công cụ, hub, tìm kiếm không dấu và chọn đúng mục đích.
- Browser public domain: 3/3 pass (`artifacts/seo-content-browser-live.log`). Crawler thực tế sau deploy: 102 URL, không lỗi cấu trúc hoặc trùng tiêu đề trong phạm vi kiểm tra (`artifacts/live-seo-crawl.json`). HTTP request với user-agent Facebook lấy được HTML và ảnh JPEG, đều 200.
- Deploy hiện tại: `6af6de051256b8475f86e60c`, đúng dự án `annhieninfo`, tên miền chính https://annhien.info.vn.
- Manifest offline được tái tạo cho bản phát hành, khoảng 4,85 MiB nội dung cốt lõi; âm tụng dung lượng lớn vẫn tùy chọn tải riêng.
- Kiểm thử offline trên tên miền thật: 1/1 pass (`artifacts/seo-content-offline-live.log`): tải đủ, ngắt mạng, đọc kinh/lịch/Tết/lá số/lọc ngày/phát mõ, xóa cache giữ dữ liệu cá nhân. Tiến trình PowerShell có thể báo exit 1 vì cảnh báo NO_COLOR trên stderr; báo cáo Playwright ghi rõ 1 passed, không có test fail.

Không có quyền truy cập Search Console/Meta của chủ website để tự gửi yêu cầu index hoặc bấm Scrape Again. Không tuyên bố đã lên top, đã index 102 trang hay Facebook đã cập nhật thẻ chỉ từ kiểm tra phía website.
