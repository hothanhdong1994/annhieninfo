# Sửa gói triển khai và khoảng trống bố cục · 13/11/2026

## Sự cố thực tế

Người dùng mở https://annhieninfo.netlify.app/ thấy HTML không có CSS/ảnh.
Kiểm tra trực tiếp: root trả 200; CSS, SVG, font, ảnh nền, trang con và
sw.js trả 404. Gói cũ do PowerShell Compress-Archive tạo có tên entry thô
dùng dấu `\` của Windows, không đúng quy ước `/` của ZIP portable.

Python trên Windows đã chuẩn hóa `ZipInfo.filename` khi đọc nên lần kiểm
tra cũ đã bỏ sót; `ZipInfo.orig_filename` mới phản ánh tên thô. Việc giải
nén rồi thử trên Windows không chứng minh gói đó sẽ giải nén đúng trên
hosting Linux. Đây là lỗi quy trình đóng gói/kiểm tra của dự án, không
quy lỗi cho người sử dụng.

## Cách sửa và cổng kiểm tra

- `tools/package_netlify.py` dùng `Path.as_posix()` cho arcname; kiểm tra
  orig_filename, không backslash/path traversal/duplicate, CRC và file cần.
- `tests/packaging.test.ts` đã chuyển kiểm tên thô. Gói cũ thực sự fail;
  gói FIX mới pass. Kiểm mọi đường tài nguyên trong HTML/CSS.
- Giải nén gói cuối vào thư mục mới, phục vụ riêng rồi kiểm CSS, font,
  SVG/ảnh nền và trang con. Không lấy tài nguyên từ dist để che lỗi ZIP.
- Sau triển khai lên site tài khoản người dùng, kiểm trực tiếp cùng các
  URL và trình bày thực tế; chỉ kết quả local/HTTP root 200 là chưa đủ.
- Với Netlify Drop: giải nén và kéo **thư mục có index.html** vào Deploys
  của site đang dùng. Không chỉ tải riêng index.html lên.

Lỗi khoảng trống khác với lỗi CSS: văn hóa trên Home đã chuyển vào cột
chính ngay dưới nút nhanh; Planner đặt kết quả trong cột biểu mẫu, không
đợi cột giải thích dài. Kiểm hình học 8 ca từng fail bản cũ, pass bản mới.

Bản xem thử ẩn danh trước không thuộc email tài khoản người dùng. Không
dùng nó thay cho triển khai chính vào `annhieninfo.netlify.app`. Việc đăng
nhập CLI phải được chủ tài khoản thực hiện qua quy trình xác thực Netlify;
không đọc cookie Chrome, không yêu cầu gửi mật khẩu hay token qua chat.
