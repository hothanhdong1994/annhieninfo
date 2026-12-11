# Head và banner chia sẻ v2 — 13/11/2026

- Giữ title, description riêng từng trang, canonical, robots, Open Graph, Twitter Card, JSON-LD và lang=vi có sẵn.
- Bổ sung description vào WebSite/WebPage JSON-LD và primaryImageOfPage; không khai báo dữ liệu giả về tác giả, đánh giá hoặc người dùng.
- Cho phép Google dùng bản xem trước ảnh lớn bằng `googlebot: max-image-preview:large` trên trang được index. Trang private/preview vẫn noindex theo thiết kế. Quyền này không bảo đảm có ảnh trong kết quả tìm kiếm.
- Không thêm meta keywords vì Google không dùng thẻ này cho indexing/ranking: https://developers.google.com/search/docs/crawling-indexing/special-tags
- Giữ xác minh Search Console bằng DNS TXT đã xác minh; không cần gắn lặp mã HTML hoặc tự đổi mã.
- Banner `/assets/social/an-nhien-v2.jpg`: 1200×630, Be Vietnam Pro, chữ lớn, sen và nền núi của tài sản đã có, footer chức năng không giả làm nút. Script tái tạo `tools/build-share-image.mjs`. Bản v1 giữ lại để các liên kết cũ không hỏng.
- Đường dẫn ảnh v2 mới giúp phân biệt tài sản với bộ nhớ đệm v1. Facebook vẫn có thể cần Scrape Again; không thể đảm bảo tin nhắn cũ cập nhật.
- Công cụ `tools/audit-head.mjs`: kiểm tra raw HTML head từng URL sitemap về thẻ thiếu/trùng, canonical, description, indexability, ảnh HTTPS và JSON-LD. Báo cáo `artifacts/head-audit-live.json`.

Google đã xử lý sitemap trước đó không đồng nghĩa mọi URL được index. Không có quyền Search Console của chủ tài khoản để đo impressions, clicks hoặc vị trí. Không bảo đảm tìm từ khóa bất kỳ là website sẽ xuất hiện ngay hay đứng top 2.
