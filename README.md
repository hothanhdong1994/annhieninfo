Bản cập nhật 14/11/2026: thêm demo /khong-gian-chua/, ba hướng dẫn lễ theo mùa và hai bài giải thích chuyên sâu. Thiết kế, công nghệ và phạm vi: docs/TEMPLE_DEMO_DESIGN_AND_TECH.md; kiểm thử: docs/TEMPLE_DEMO_RELEASE.md. Website: https://annhien.info.vn/. Be Vietnam Pro vẫn dùng toàn giao diện. Các ghi chú font/bản review cũ bên dưới là lịch sử.

# AN NHIÊN Web · bản review trước production

Website riêng trong `E:\App\an_nhien_web`; dự án Flutter ở
`E:\App\an_nhien` được giữ nguyên. Astro static HTML + TypeScript, không cần
máy chủ dữ liệu, tài khoản hoặc AI API cho các luồng hiện tại.

## Chạy và kiểm tra

Node.js 24, npm. Trên máy hiện tại Node portable ở
`E:\App\tools\node24\node-v24.22.3-win-x64`.

```sh
npm ci
npm run check
npm test
npm run build
npm run preview
```

Preview: http://127.0.0.1:8888/ . `npm run dev` cũng dùng cổng 8888,
chỉ chạy một server trên cổng này.

Browser QA dùng Chrome đã cài trên Windows, không tải browser thứ hai:

```sh
npm run test:e2e
node tests/audit-links.mjs
```

Nếu chạy trên hệ điều hành khác, chỉnh `executablePath` trong cấu hình test
hoặc chọn bản Chromium của Playwright; đây là cấu hình QA, không ảnh hưởng
website được phát hành. Không cần Chrome khi build trên Netlify.

## Chức năng sử dụng được

- Lịch Việt 1900–2100, tháng nhuận, can chi, ngày lễ, giờ truyền thống;
  đổi âm/dương. Thẻ Nên / Nên tránh theo 12 trực và tiết khí UTC+7.
- Chọn ngày theo việc (AN-PURPOSE-1): tập trực riêng kết hợp lọc chung, xét
  ngày sinh hai người khi cưới hỏi và tùy chọn cuối tuần. Tra tuổi theo ngày sinh đầy đủ.
- Lá số Tử Vi `/tu-vi/`: iztro 2.6.5 MIT, 12 cung, 14 chính tinh, phụ tinh,
  tứ hóa và khoảng tuổi đại/tiểu hạn; dùng ngày âm VN và kiểm tra đầu vào
  thư viện. Báo chưa hỗ trợ khi không biểu diễn được tháng nhuận Việt Nam.
- Tải offline `/offline/`: khoảng 3,2 MiB cho toàn bộ trang/tài nguyên nội bộ,
  chủ động tải, kiểm tra SHA256, giữ bản cũ đến khi bản mới đủ; không tải YouTube.
- Tìm kiếm toàn website `/tim-kiem/`: tiếng Việt có/không dấu, tìm đúng kệ,
  lọc chuyên mục; không lập chỉ mục dữ liệu cá nhân. Tìm kiếm chạy cục bộ và
  dùng được sau tải offline; truy vấn chỉ lên URL khi người dùng gửi tìm.
- Trang chủ hiện ba việc gần nhất trong 60 ngày từ ngày đã lưu/ngày âm lặp,
  giữ riêng các việc cùng ngày, không tạo dữ liệu mẫu cho người dùng.
- 11 bài văn hóa/lời nguyện có nguồn hoặc ghi rõ tự biên soạn.
- 26 phẩm, 423 kệ Pháp Cú từ SuttaCentral/CC0. Đọc HTML khi tắt JavaScript;
  tìm không dấu, dấu trang, cỡ chữ, nhớ vị trí khi trình duyệt cho lưu.
- 10 danh mục kinh Việt bổ sung đã kiểm tra nguồn, **đọc tại SuttaCentral**;
  chưa có quyền phân phối được xác minh nên không đóng gói toàn văn.
- Trợ lý ý định tiếng Việt từ dữ liệu nội bộ, ngữ cảnh cơ bản và 60 tin nhắn.
- Hồ sơ, ngày đã lưu, ghi chú, yêu thích, tùy chỉnh; sao lưu/khôi phục JSON.
  Ngày đã lưu xuất `.ics` để thêm vào ứng dụng lịch cá nhân.
- Ngày âm lặp hằng năm/hằng tháng: ngày giỗ, sinh nhật, mùng Một/rằm;
  chọn tháng thường/nhuận/cả hai, xử lý ngày 30 tháng thiếu, lần tới,
  thêm/sửa/xóa chuỗi. Sao lưu JSON riêng; ICS chỉ xuất một lần tới đã tính.
- Bộ hướng dẫn Tết `/tet/`: tất niên, giao thừa, mùng Một, mùng Hai, hóa vàng
  và ông Công ông Táo. Có ví dụ món chay/mặn, checklist theo từng lễ, điền
  tên/địa chỉ/ngày lễ và in A4 riêng lời khấn hoặc danh sách. Lời khấn tự
  biên soạn có nhãn rõ; thông tin điền để in không lưu/gửi lên máy chủ.
- YouTube nhúng chính thức, chỉ tải sau khi bấm xem; xáo trộn không lặp
  trong chu kỳ, chuyển trước/sau, lưu yêu thích, chia sẻ. Không tải video.
- Âm thanh cá nhân lưu IndexedDB, phát bằng HTML Audio, tốc độ/lặp/hẹn tắt.
  Có tiếng mõ mộc CC0 đóng gói (35.798 byte) và 3 bài tụng tiếng Việt từ
  Làng Mai nhúng qua YouTube. Bài tụng cần mạng, không tải/phân phối lại.

## Ranh giới của bản web

Font nội dung hiện dùng Roboto đầy đủ tiếng Việt, tiêu đề/thương hiệu dùng
Noto Serif. Văn khấn là mục chính `/van-khan/` gồm 3 lời nguyện gia đình và
6 bài Tết hiện có; có điền thông tin và in, ghi rõ bản An Nhiên biên soạn.
Các bản gốc ở URL Văn hóa cũ vẫn đọc được và trỏ canonical đến mục mới.

- Không hứa thông báo khi đóng trình duyệt hoặc phát âm thanh xuyên trang.
- Sau khi tải đủ ở `/offline/`, service worker cho phép mở lại nội dung nội
  bộ khi mất mạng. Cache có thể bị trình duyệt thu hồi; liên kết ngoài và
  YouTube vẫn cần mạng. PWA cần HTTPS hoặc localhost.
- Lưu dữ liệu chỉ ở trình duyệt, chưa đồng bộ nhiều thiết bị. JSON backup
  không chứa tệp âm thanh. Đừng xóa dữ liệu trình duyệt trước khi sao lưu.
- Lá số hiển thị an sao và các khoảng tuổi, không tạo dự báo sự kiện cá nhân. Chọn ngày
  và 12 trực là các lớp quy ước có nguồn, không gọi là luận Ngọc Hạp đầy đủ.

## Dữ liệu, tài sản và quy trình

- JSON lịch, tiết khí, video và kinh kế thừa dữ liệu đã kiểm tra của Flutter.
- `tools/export_culture.py`, `tools/import_extra_sutras.py` ghi lại cách nhập;
  xem `docs/sourcing-research.md` cho quyền của kinh bổ sung.
- Logo, SVG, nền và font theo thiết kế đã chốt. Nền được mã hóa WebP giữ
  nguyên hình ảnh (~61 KB); font đổi container WOFF2 không đổi glyph.
  Bản nguồn nằm `source-assets/`, giấy phép font ở `public/assets/fonts/`.
- PM/BA: `docs/PRODUCT_PLAN.md`, `docs/BA_ACCEPTANCE.md`.
  Thiết kế: `docs/DESIGN_REVIEW.md`. Test: `docs/QA_REVIEW.md`.
  Các gate ghi kết quả thực, lỗi trả lại Code và kiểm tra lại.

## Chuẩn bị Netlify, chưa triển khai production

1. Tạo repository từ thư mục này; không đưa `node_modules`, `.astro`, log
   hoặc dữ liệu cá nhân vào repository. `package-lock.json` cần được giữ.
2. Netlify đọc `netlify.toml`: Node 24; check → unit test → build; publish
   `dist`. Có thể upload bản `dist` đã build nếu không dùng Git.
3. Khi đã chọn tên miền, đặt `PUBLIC_SITE_URL` bằng origin HTTPS thật trong
   biến môi trường Netlify, ví dụ cú pháp `https://TEN-MIEN-CUA-BAN`.
   Build lại; canonical, sitemap và JSON-LD chỉ phát sinh theo miền cấu hình.
   **Bản chưa cấu hình mặc định noindex và robots Disallow** để không index
   nhầm preview. Domain ví dụ trong hướng dẫn không được đưa vào HTML.
4. Gắn domain trong Netlify và cấu hình DNS theo giá trị Netlify cấp; kiểm
   tra HTTPS, chuyển hướng tên miền chính và 404 sau khi triển khai.
5. Đăng ký Google Search Console, xác minh quyền miền, gửi `/sitemap.xml`;
   đo truy vấn, index, hiệu suất và lỗi thực tế. Không có cam kết top 1.

107 trang HTML hiện tại gồm công cụ, nội dung thật, bộ hướng dẫn Tết và lịch tháng cho 3 năm
quanh năm build. Không tạo 73.414 trang ngày mỏng. Trang chính cập nhật ngày
VN ở client; HTML khi tắt JS ghi rõ mốc ngày, không giả nội dung luôn mới.

Tài liệu chính thức: [Astro → Netlify](https://docs.astro.build/en/guides/deploy/netlify/),
[Netlify domain/HTTPS](https://docs.netlify.com/domains-https/custom-domains/),
[Google SEO Starter Guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide).
