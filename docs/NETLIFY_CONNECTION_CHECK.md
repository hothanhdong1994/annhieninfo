# Kiểm tra Netlify · 13/11/2026

Kết quả kết nối công khai từ máy làm việc, không đăng nhập hoặc đọc tài khoản:

| Endpoint | HTTP | Ý nghĩa |
|---|---|---|
| `https://app.netlify.com/drop` | 200 | Máy truy cập được trang tải lên |
| `https://api.netlify.com/api/v1/sites` | 401 | API có phản hồi; yêu cầu chưa có xác thực nên không được đọc danh sách site |
| `https://www.netlifystatus.com/` | 200 | Trang trạng thái truy cập được |

Các kết quả này không chứng minh phiên đăng nhập trong Chrome đang hoạt
động và không xác định chắc nguyên nhân là tiện ích. Chưa được coi là đã
giải quyết thông báo “trouble connecting you to Netlify”.

Lệnh mở Chrome bị xét duyệt tự động từ chối `blocked by policy`; không
thử cách khác để vượt lệnh bị chặn, không sao chép cookie hoặc thông tin
đăng nhập từ hồ sơ Chrome. Người dùng có thể thử ẩn danh, trình duyệt khác,
chỉ tắt chặn riêng trên Netlify, hoặc đổi mạng để phân biệt nguyên nhân.

Theo hướng dẫn chính thức, với ZIP hãy **giải nén trước**, sau đó kéo
thư mục có `index.html` vào vùng Drop. Gói ZIP ở review/ đã build sẵn,
không cần đưa source hoặc node_modules lên:
https://docs.netlify.com/deploy/create-deploys/#drag-and-drop .

CLI chính thức hiện có `deploy --allow-anonymous --no-build --dir ...`,
tạo bản xem thử có thể nhận về tài khoản trong một giờ. Đây là bản tạm,
không đồng nghĩa đã gắn tên miền hoặc quản lý trong tài khoản chủ web:
https://docs.netlify.com/deploy/create-deploys/#netlify-cli .
Thực tế có tạo/deploy được hay không phải dựa kết quả công cụ, không chỉ
dựa việc CLI có lệnh hoặc trang Netlify đang trả 200.

## Kết quả CLI thực tế

Netlify CLI 27.17.0 xác nhận không đăng nhập, không liên kết site cũ. Đã
triển khai bằng `--allow-anonymous --no-build` từ bản build đã qua kiểm thử.
Bản tạm: https://scintillating-trifle-d3ee42.netlify.app/ . Có cổng mật khẩu
của Netlify; đường nhận site/mật khẩu chỉ giao trong hội thoại, không đưa
token nhận site vào mã nguồn hoặc gói ZIP.

Kiểm tra qua HTTP sau cổng mật khẩu chính thức: trang chủ, tất niên, tìm
kiếm, lá số, offline, sw.js và sitemap đều trả 200. Đây là smoke HTTP trên
hosting thật, không thay cho 108 browser tests đã chạy local hoặc kiểm thử
Android thật. Chưa gắn `annhien.info.vn`, chưa nhận site vào tài khoản chủ
web, chưa xác minh Google index. Thông báo kết nối trong phiên Chrome của
người dùng vẫn chưa được xác định nguyên nhân; CLI là đường triển khai khác.
