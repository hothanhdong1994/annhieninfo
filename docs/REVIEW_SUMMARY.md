# Bản review AN NHIÊN Web · 12/11/2026

Bản gộp hiện tại: 101 trang, 91 URL sitemap; Roboto tiếng Việt, căn hàng
biểu mẫu dùng chung và khoảng cách breadcrumb/section đã rà toàn dự án.
Văn khấn trở thành mục chính, có 3 trang đọc/in riêng và 6 bài Tết liên kết.
Xem VIETNAMESE_FORMS_RELEASE.md và FORM_LAYOUT_AUDIT.md. Thông tin kiểm thử
và deploy cuối ở QA_REVIEW.md; không cộng các lượt kiểm chồng nhau.

Hosting thử thực tế: CLI đã đưa bản mới lên Netlify dưới dạng site tạm có
mật khẩu tại https://scintillating-trifle-d3ee42.netlify.app/ . HTTP smoke
7 đường dẫn sau cổng mật khẩu đạt 200. Chủ web cần nhận site theo link giao
riêng; chưa gắn tên miền thật. Xem NETLIFY_CONNECTION_CHECK.md.

Cập nhật **13/11/2026 · Tìm kiếm và Sắp tới cần nhớ**: **43/43 unit,
108/108 browser tích hợp đạt**, check 0 lỗi/cảnh báo/hint. 97 trang;
search noindex, sitemap vẫn 90 URL nội dung. Tìm kiếm không dấu toàn
thư viện, kệ 1–423 và nhãn nguồn ngoài; trang chủ chỉ lấy ngày của chính
người dùng. Lỗi header 320px/chữ 200% đã sửa và kiểm lại toàn bộ. Xem
QA_REVIEW.md và NETLIFY_CONNECTION_CHECK.md về phạm vi đã kiểm.

Cập nhật cuối **13/11/2026 · Chọn ngày theo việc, lá số và PWA**:
**36/36 unit, 94/94 browser tích hợp đạt**; check 0 lỗi/cảnh báo/hint.
96 trang, 90 URL sitemap trong kiểm cấu hình production riêng; tải offline
khoảng 3,2 MiB. ZIP Netlify cấu hình cho `annhien.info.vn`, chưa xác minh
đã được chủ web tải lên. Xem RELEASE_LIMITS.md: Android vật lý và thư viện
kinh/âm tụng Việt mới có quyền phân phối vẫn chưa hoàn tất. Không dùng kết
quả web local để gọi toàn bộ phạm vi sản phẩm đã xong.

Cập nhật **13/11/2026 · Bộ hướng dẫn Tết**: 6 bài, 46 mục chuẩn bị,
18 câu hỏi; bản in A4 lời khấn hoặc checklist, điền thông tin không lưu.
**27/27 unit, 81/81 browser tích hợp đạt**; check 0 lỗi/cảnh báo/hint.
Sáu PDF lời khấn đều 1 trang sau sửa lỗi trang trắng. SEO cấu hình thử
bằng tên miền `.invalid`: **89 URL sitemap**, canonical và Article schema
cho sáu bài đạt, không triển khai thật. Xem TET_SEO_PLAN.md và QA_REVIEW.md.
Các số liệu ngày 12/11 bên dưới là lịch sử của bản trước module Tết.

Trạng thái: **đạt để người dùng review local**, chưa triển khai production.
Preview hiện tại: http://127.0.0.1:8888/ . Mã nguồn mới nằm riêng trong
`E:\App\an_nhien_web`, không ghi đè dự án Flutter Android.

Gate cập nhật sau bổ sung nghe sẵn, chia sẻ kệ và ngày âm lặp: **24/24 unit,
71/71 browser tích hợp đạt**; Astro check 0 lỗi/cảnh báo/hint. Lượt browser
gồm các kiểm tra cũ và mới, không cộng với những lượt riêng bên dưới.
Nguồn/giới hạn âm thanh trong LISTENING_SOURCES.md; nghiệm thu chi tiết
trong QA_REVIEW.md và BA_NEXT.md. Chưa kiểm chứng âm lượng/phát nền trên
điện thoại thật; chưa deploy.

## Nghiệm thu theo vai

| Vai | Kết quả và bằng chứng |
|---|---|
| BA/PM | Đạt nguồn/phạm vi và các luồng chính; BA-01/02/03 đã đóng sau retest. Xem BA_ACCEPTANCE.md. |
| Thiết kế | Đạt Home/Lịch/Reader/Cá nhân ở 390/768/1440px, reflow 320px/chữ 200%; sửa viền, chữ và tương phản. Xem DESIGN_REVIEW.md. |
| Code | Astro check 0 lỗi, 0 cảnh báo; build 87 trang HTML thật. |
| Test | 16/16 unit, 26/26 browser đầy đủ; 6/6 regression sau sửa URL tháng. Audit 2.314 liên kết nội bộ, 0 thiếu. Xem QA_REVIEW.md. |

Không cộng các lượt chạy chồng nhau thành một con số giả. Một kết quả test
không thay thế mọi trình duyệt, mạng, thiết bị và mọi dữ liệu người dùng.

## Nội dung và chức năng đã có

- Lịch 1900–2100: đã kiểm tra 73.414 ngày chuyển đổi hai chiều; âm/dương,
  tháng nhuận, can chi, lễ, giờ truyền thống và việc nên làm/nên tránh.
- Công cụ đổi âm/dương, lọc ngày chung có căn cứ, tra tuổi theo ngày sinh.
- 11 bài văn hóa/lời nguyện; lời tự biên soạn ghi rõ, có nguồn để đối chiếu.
- 26 phẩm, 423 kệ Pháp Cú có nguồn CC0, đọc HTML, tìm không dấu, dấu trang,
  cỡ chữ, nhớ chỗ đọc và chia sẻ liên kết đúng bài kệ. 10 nguồn kinh tiếng Việt bổ sung dẫn tới bản chính
  thức; chưa sao chép toàn văn chưa đủ bằng chứng về quyền phân phối.
- Hồ sơ, ngày/ghi chú, nhóm Sắp tới/Đã qua, tệp lịch .ics, yêu thích,
  hội thoại, tùy chỉnh, sao lưu và khôi phục JSON thực trên trình duyệt.
- Ngày âm cần nhớ: ngày giỗ/sinh nhật hằng năm, mùng Một/rằm hằng tháng,
  quy tắc tháng nhuận/ngày 30 rõ ràng, xem lần tới, sửa/xóa chuỗi; JSON
  riêng và ICS chỉ một lần tới. Không hứa thông báo nền.
- Trợ lý tra cứu nội bộ, không dùng AI API và không dựng kết quả lịch.
- Video YouTube chỉ tải sau nút Phát, giữ player chính thức. Đã kiểm tra
  iframe thật tải được và có nội dung phát trên Chrome desktop, ghi ở
  artifacts/live-youtube.log; chưa coi là xác minh âm thanh/mọi điện thoại.
- Có tiếng mõ mộc CC0 (35.798 byte) và ba bản tụng tiếng Việt Làng Mai qua
  trình phát YouTube theo lựa chọn người dùng. Xem LISTENING_SOURCES.md và
  kết quả kiểm thử mới trong QA_REVIEW.md; không gọi bản tụng là tệp offline.
- Âm thanh cá nhân IndexedDB; test dùng WAV im lặng thật để kiểm tra import,
  metadata, phát, tốc độ/lặp, giữ sau reload và xóa; không gán giọng cho tu sĩ.

## Nền tảng SEO và Netlify

HTML đọc được khi tắt JavaScript, URL nội dung riêng, title/description/H1,
canonical, sitemap và schema WebSite/WebPage theo tên miền cấu hình.
Không sinh 73.414 trang ngày mỏng. Cấu hình Netlify và bản khóa dependencies
đã có. Nền nén WebP từ 2.196.128 xuống 60.794 byte, giữ nguyên hình ảnh;
font WOFF2 giữ glyph và giấy phép.

Đã thử riêng nhánh cấu hình production bằng miền dành riêng `.invalid`
trong `.qa-production/`, **không deploy**: 82 URL sitemap hợp lệ theo origin,
canonical/schema hợp lệ, trang cá nhân/công cụ riêng có noindex. Kết quả ở
artifacts/production-seo.log. Build local review mặc định noindex; khi có
miền thật phải đặt PUBLIC_SITE_URL và build lại trước index.

Không bảo đảm top 1. Sau triển khai cần Search Console và dữ liệu thực về
truy vấn, index, tốc độ, nội dung và người dùng để điều chỉnh.

## Các phần chưa tuyên bố hoàn thiện

Chưa deploy/gắn domain; chưa có kết quả Google index/xếp hạng hoặc lưu lượng.
Có bộ tải PWA/service worker cho nội dung nội bộ sau khi tải đủ; YouTube và
nguồn kinh ngoài web vẫn cần mạng. Chưa có thông báo khi đóng trình duyệt
hoặc âm thanh xuyên trang. Chưa đồng bộ tài khoản/máy chủ.
Chưa có bộ âm tụng Việt được xác minh quyền phân phối đóng gói sẵn; chưa
luận tử vi/ngọc hạp cá nhân toàn diện. Cần thử rộng trên iOS/Android thật.

Các giới hạn này được thể hiện đúng trong website và tài liệu, không dùng
data giả để lấp chỗ thiếu. Đây là bản cụ thể để duyệt trước phát hành.
