# Biểu mẫu, tiếng Việt và Văn khấn · 13/11/2026

## Thay đổi

- Font nội dung Roboto chính thức Google Fonts, giữ trục weight 100–900,
  cố định width 100 và giữ nguyên toàn bộ cmap 927 glyph. Không thiếu ký
  tự tiếng Việt U+1EA0–U+1EF9, Đđ, ĂÂÊÔƠƯ. Noto Serif vẫn dùng cho tiêu
  đề và thương hiệu. Không khẳng định font Be Vietnam Pro cũ thiếu glyph;
  thay đổi này đáp ứng nhu cầu dễ đọc và đồng đều của người dùng.
- Các trường có nhãn và nút cùng hàng căn theo mép dưới, mặc định 52px;
  không ép chiều cao khi chữ lớn cần nhiều dòng. Sửa native file selector
  và margin mặc định của range để không còn lệch 2px. Hàng nghe có nhạc cụ
  chia layout riêng; checkbox luôn đi cùng nhãn, không chồng ô chọn.
- Breadcrumb tách nội dung 20px; các section/thẻ top-level tách rõ mà
  không tạo khoảng cách đôi trong card.stack. Trang cá nhân cân đối hai
  cột, chuyển một cột theo không gian thực khi chữ lớn.
- Văn khấn là mục chính `/van-khan/`: menu, nút nhanh Trang chủ, tìm kiếm
  và ba nhóm Hằng tháng / Lễ Tết / Đầu năm. Có 3 lời nguyện gia đình và
  6 bài Tết hiện hữu, không gán thành 9 bản cổ. Ba trang đọc mới tái sử
  dụng công cụ điền/in. URL cũ vẫn đọc được và canonical sang trang mới.

## Offline trên Netlify

Netlify thêm badge script và một comment hosting ở edge sau build, nên
HTML gửi xuống có thể khác SHA256 bản nguồn. Đã dùng thiết lập chính thức
chỉ cho site annhieninfo để tắt badge tùy chọn; không can thiệp website
khác, không ẩn branding bắt buộc bằng CSS.

Comment hosting không thực thi vẫn được giữ nguyên trong response cache.
Khi kiểm checksum HTML, chỉ chuẩn hóa **đúng comment đã nhận diện** cho
site này, đúng vị trí sau meta charset. Mọi byte ứng dụng còn lại vẫn
phải khớp hash và độ dài. Comment lạ, script được thêm hay nội dung H1
bị thay đều bị từ chối; không tắt kiểm tra integrity cho toàn HTML.

Nguồn chính thức cho phép bật/tắt badge theo từng project:
https://docs.netlify.com/manage/projects/powered-by-netlify-badge/ .
Kiểm byte length dùng chiều dài bản canonical, cache vẫn giữ bản gốc
nguyên văn; regression dương/âm đều có ở new-offline.spec.ts.

## Bằng chứng

CDP xác nhận các chuỗi đầy đủ dấu tiếng Việt ở weight 400/500/600/700
dùng font Roboto tải từ website, không lấy glyph từ font fallback. Kiểm
hình học nhiều loại biểu mẫu, breadcrumb và section tại desktop/mobile,
chữ 200%; kiểm lại cả thư viện Văn khấn và in PDF. Kết quả cuối trong
QA_REVIEW.md; kiểm public phải được ghi tách khỏi local.
