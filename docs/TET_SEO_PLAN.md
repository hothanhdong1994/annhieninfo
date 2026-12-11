# Bộ hướng dẫn Tết · Nội dung, bản in và tìm kiếm

Ngày triển khai nội dung: 13/11/2026. Chưa xuất bản production.

## Phạm vi và mục đích tìm kiếm

Một URL đầy đủ cho mỗi lễ, không tách những trang mỏng chỉ đổi từ khóa:

| URL | Nhu cầu phục vụ |
|---|---|
| `/tet/` | Văn khấn Tết để in, mâm cúng những ngày Tết |
| `/tet/tat-nien/` | Văn khấn tất niên; mâm cúng tất niên gồm những gì |
| `/tet/giao-thua/` | Mâm cúng giao thừa; lời khấn trong nhà/ngoài trời |
| `/tet/mung-mot-tet/` | Cúng gia tiên mùng Một Tết; mâm cúng |
| `/tet/mung-hai-tet/` | Cúng gia tiên mùng Hai Tết; lời khấn tham khảo |
| `/tet/hoa-vang/` | Lễ hóa vàng; mâm cúng, có bắt buộc mùng Ba không |
| `/tet/ong-cong-ong-tao/` | Chuẩn bị lễ 23 tháng Chạp |

Đây là bản đồ nhu cầu, **không phải số liệu search volume hoặc cam kết có
traffic**. Nội dung diễn giải có nguồn, thông tin vùng miền có giới hạn;
lời khấn là bản An Nhiên tự biên soạn, nhãn xuất xứ hiện cả trong bản in.
Không giả văn cổ, tự bịa quan hành khiển hoặc sao chép bản khấn có bản quyền.
Văn tế chuyên biệt không đồng nghĩa một bài khấn gia đình dùng chung.

## Những gì thực hiện trong mã

- HTML static có sẵn H1, nội dung, lễ vật, FAQ và nguồn, không cần JavaScript
  mới đọc được. JavaScript chỉ thêm checklist, điền thông tin và in.
- Tiêu đề/description riêng; canonical đúng URL khi cấu hình tên miền thật.
- Schema Article dùng tên tổ chức An Nhiên, ngày sửa thực và nội dung hiện
  trên trang. Không gán chuyên gia giả hoặc điểm đánh giá giả.
- Sitemap thêm hub và sáu bài; liên kết từ trang chủ, Văn hóa, bài Tết cũ
  và các bài cùng chủ đề. Không tạo sáu bản sao cho từng năm.
- In A4 chỉ lời khấn hoặc danh sách, bỏ nền và điều hướng. Thông tin tên,
  địa chỉ và ngày lễ chỉ ở bộ nhớ tab, không ghi vào query/localStorage.
- Mốc ngày Tết dùng bộ lịch UTC+7 đã kiểm thử; không mặc định năm nào cũng
  có ngày 30 tháng Chạp. Nội dung Tết cần review và rebuild trước mùa mới.

## Trước và sau khi có tên miền

1. Review nội dung và thử bản in trên thiết bị thực; đặc biệt không gọi bài
   biên soạn là nguyên văn truyền thống.
2. Sau khi người dùng chốt tên miền/deploy: đặt `PUBLIC_SITE_URL` bằng HTTPS
   origin thật, build lại và xác minh canonical/robots/sitemap từ URL public.
   Bản review local hiện cố ý noindex, chưa thể xuất hiện trên Google.
3. Xác minh quyền sở hữu Google Search Console theo tài khoản của chủ web,
   gửi `/sitemap.xml` và kiểm tra URL tất niên/giao thừa. Chưa thực hiện vì
   chưa có tên miền và chưa được yêu cầu triển khai production.
4. Theo dõi Page Indexing, impressions, clicks và truy vấn thực; điều chỉnh
   nội dung dựa trên câu hỏi người dùng. Không hứa index ngay hoặc top 1.

Google nêu sitemap giúp phát hiện URL nhưng không bảo đảm index/thứ hạng:
https://developers.google.com/search/help/crawling-index-faq . Việc yêu cầu
crawl lại cũng không bảo đảm xuất hiện:
https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl .
FAQ hiển thị để giúp người đọc, không hứa FAQ rich results; giới hạn Google:
https://developers.google.com/search/blog/2023/08/howto-faq-changes .
