# Google Search / Lighthouse — An Nhiên

Kiểm tra ngày 13/11/2026 trên https://annhien.info.vn, không phải bản localhost.

## Phạm vi và bằng chứng

- Lighthouse CLI 12.8.2, Chrome headless, cấu hình mobile mặc định, một lần đo mỗi trang/mỗi đợt. Điểm lab thay đổi theo mạng, máy và bộ nhớ đệm; không phải giấy chứng nhận của Google hay điểm xếp hạng.
- Báo cáo JSON gốc: `artifacts/seo-*-mobile-before.json`, `artifacts/seo-*-mobile-after.json`; tổng hợp bốn chức năng: `artifacts/google-audit-before.json`, `artifacts/google-audit-after.json`.
- Crawler: `node tools/audit-live-seo.mjs`, kết quả `artifacts/live-seo-crawl.json`.
- PageSpeed Insights API công cộng trả HTTP 429 (hết hạn mức). Không có kết quả CrUX/INP ngoài thực tế để khẳng định đạt Core Web Vitals. Bằng chứng lỗi: `artifacts/google-pagespeed-api.json`.
- Chủ website xác nhận chưa thêm Google Search Console. Chưa xác nhận tình trạng index, số lượt tìm kiếm, CTR hoặc thứ hạng Google. Kết quả tìm kiếm web không thay thế báo cáo Search Console.

## Kết quả trước sửa

| Trang | Hiệu suất mobile | Accessibility | Best Practices | SEO | LCP lab | CLS lab |
|---|---:|---:|---:|---:|---:|---:|
| Trang chủ | 95 | 100 | 100 | 100 | 2,62 giây | xem JSON |
| Lịch âm | 96 | 100 | 100 | 100 | 2,43 giây | 0 |
| Văn khấn | 100 | 100 | 100 | 100 | 1,29 giây | 0 |
| Tử vi | 96 | 100 | 100 | 100 | 2,59 giây | 0 |
| Xem ngày tốt | 96 | 100 | 100 | 100 | 2,43 giây | 0 |

97 URL sitemap: HTTP 200, canonical đúng URL, tiêu đề riêng, có mô tả, một H1, tiếng Việt, JSON-LD đọc được, không noindex. Crawler này kiểm tra cấu trúc cơ bản; không chứng minh đủ điều kiện rich result hay đã index.

## Đã sửa và phát hành

- Preload ảnh trang trí lớn đầu trang Home/Văn khấn để trình duyệt phát hiện sớm.
- Sửa tên truy cập của logo để chứa đủ chữ hiển thị, hỗ trợ điều khiển bằng giọng nói.
- Tiêu đề Lịch âm, Xem ngày tốt và Tử vi phản ánh chức năng thực tế; mô tả tử vi nêu rõ tra năm sinh trước, lá số đầy đủ cần ngày giờ.
- Chuyển hướng 301 địa chỉ `annhieninfo.netlify.app` về tên miền chính để tập trung URL. HTTP và www vốn đã chuyển về HTTPS tên miền chính.
- Astro check: 0 lỗi, 0 cảnh báo, 0 gợi ý. Build production hoàn tất; manifest offline tái tạo cùng nội dung mới.
- Deploy đầu đợt: `6af6d8f5f9003d505f2aff9e` trên dự án Netlify hiện hữu của chủ website. Deploy cuối `6af6d96e38b0ae64fa762eb8` bỏ aria-label ghi đè logo, dùng trực tiếp nội dung hiển thị làm tên truy cập.

## Đo lại sau sửa

| Trang | Hiệu suất mobile | Accessibility | Best Practices | SEO | LCP lab | CLS lab |
|---|---:|---:|---:|---:|---:|---:|
| Trang chủ | 98 | 100 | 100 | 100 | 2,12 giây | 0 |
| Lịch âm | 98 | 100 | 100 | 100 | 2,06 giây | 0 |
| Văn khấn | 91 | 100 | 100 | 100 | 3,00 giây | 0 |
| Tử vi | 90 | 100 | 100 | 100 | 3,16 giây | 0 |
| Xem ngày tốt | 99 | 100 | 100 | 100 | 1,68 giây | 0 |

Hai lần đo chưa đủ kết luận mức thay đổi hiệu suất do code: Văn khấn và Tử vi có LCP lab vượt 2,5 giây trong đợt sau. Các lần đo được chạy trên cùng máy có tiến trình Chrome khác hoạt động, nên chỉ xem là chẩn đoán sơ bộ; cần lặp độc lập và đối chiếu dữ liệu người dùng sau khi website có lưu lượng. Không công bố “toàn bộ đạt Core Web Vitals”. SEO 100 chỉ là các kiểm tra tự động trong Lighthouse, không thẩm định nội dung chuyên môn.

Crawler sau phát hành vẫn 97/97 URL không có lỗi cấu trúc đã kiểm tra. Cả HTTP, www và Netlify alias đều 301 về `https://annhien.info.vn/`.

## Ưu tiên nội dung và từ khóa

Mục tiêu top 2 là mục tiêu theo dõi, không cam kết kết quả. Các cụm ngắn “lịch âm”, “tử vi”, “văn khấn”, “xem ngày tốt” có nhiều website cạnh tranh. Không có dữ liệu khối lượng tìm kiếm để gắn con số cơ hội.

| Nhóm | Trang chính | Nhu cầu cụ thể cần ưu tiên |
|---|---|---|
| Lịch âm | `/lich-viet/` và các lịch tháng sẵn có | lịch âm tháng/năm; đổi ngày âm dương; ngày rằm và mùng một |
| Văn khấn | `/van-khan/`, `/tet/` và từng hướng dẫn | văn khấn tất niên để in; mâm cúng nhập trạch; cúng khai trương cần chuẩn bị gì |
| Tử vi | `/tu-vi/` | tử vi chỉ cần năm sinh; lập lá số 12 cung; không biết giờ sinh xem được gì |
| Ngày tốt | `/ngay-tot/` | xem ngày khai trương theo khoảng thời gian; ngày cưới hỏi; ngày nhập trạch và lý do lọc |

Ưu tiên bài hướng dẫn đang có: nội dung chuẩn bị, checklist, bản in, nguồn và phạm vi áp dụng. Bài khấn tự biên soạn phải luôn ghi rõ, không đổi nhãn thành “văn khấn cổ chuẩn”. Không bịa chuyên gia, đánh giá, số người dùng hoặc dự đoán để làm SEO. Không tạo hàng nghìn trang ngày/năm với nội dung lặp.

Sau khi có dữ liệu Search Console: chọn truy vấn có impressions và vị trí 3–20, sửa trang đúng ý định người tìm; đo theo từng trang/truy vấn/thiết bị/quốc gia. Không chỉ lấy vị trí trung bình toàn website. Đánh giá theo đợt đủ dữ liệu; không coi một ngày biến động là kết luận.

## Chủ website cần làm một lần: Search Console

1. Mở https://search.google.com/search-console/ và đăng nhập tài khoản Google muốn sở hữu website.
2. Thêm thuộc tính **Miền / Domain**: `annhien.info.vn` (không nhập https hoặc đường dẫn).
3. Google cung cấp một giá trị TXT riêng bắt đầu `google-site-verification=`. Thêm bản ghi TXT đó ở **DNS có thẩm quyền đang quản lý tên miền**. Nếu nameserver đã chuyển Netlify DNS thì thêm ở Netlify Domain management, không thêm vào vùng DNS Tenten không còn hoạt động. Giữ nguyên bản ghi website và email hiện có.
4. Chọn xác minh. Thời gian nhận bản ghi phụ thuộc TTL; không mặc định phải đợi đủ 24 giờ.
5. Vào Sitemaps, gửi `https://annhien.info.vn/sitemap.xml`.
6. URL Inspection: kiểm tra trang chủ và bốn trang chức năng. Chỉ yêu cầu lập chỉ mục các URL quan trọng, không gửi hàng loạt lặp lại.
7. Theo dõi Pages/Indexing và Performance/Search results. Việc gửi sitemap không đảm bảo Google index hoặc xếp hạng.

Không gửi mật khẩu, cookie hoặc mã đăng nhập cho người hỗ trợ. Giá trị TXT xác minh có thể cung cấp để cấu hình DNS; nó không phải mật khẩu.

## Tài liệu Google

- https://developers.google.com/search/docs/fundamentals/seo-starter-guide
- https://developers.google.com/search/docs/appearance/core-web-vitals
- https://developers.google.com/search/docs/appearance/page-experience
- https://support.google.com/webmasters/answer/9008080
- https://support.google.com/webmasters/answer/7451001

Ngưỡng trải nghiệm tốt Google nêu: LCP trong 2,5 giây, INP dưới 200 ms, CLS dưới 0,1. Kết quả lab đơn lẻ không đủ chứng minh đạt ngưỡng dữ liệu người dùng thực tế. TBT không phải INP.
