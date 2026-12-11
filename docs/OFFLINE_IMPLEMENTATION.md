# Bản tải offline của An Nhiên

Build: `astro build && node tools/build-offline.mjs`. Script tạo `dist/sw.js` và `dist/offline-manifest.json`; không sửa source trong quá trình build. Giới hạn cứng 15 MiB cho tệp nội dung. Số tệp, byte và version SHA được in sau mỗi build, cần dùng số thực của bản cuối thay vì hứa một số trang cố định.

## Contract tích hợp

- Layout link `/manifest.webmanifest`; đăng ký `/sw.js` ở production qua HTTPS (localhost cũng được trình duyệt hỗ trợ).
- `setupOffline(toast)` từ `src/scripts/offline.ts`, chỉ chạy khi trang `page="offline"`.
- MessageChannel gửi `STATUS`, `DOWNLOAD`, `DELETE`. Worker giữ tác vụ bằng `event.waitUntil`; progress từng tệp, cuối `done` hoặc `error`. Một lần tải tại một thời điểm.
- Cài worker chỉ lấy `/offline/`, manifest, icon và CSS/JS trực tiếp được trang offline tham chiếu. Không tự tải toàn website. Tải lớn chỉ bắt đầu khi người dùng bấm nút.

## Phạm vi cache

Chỉ tài nguyên static cùng origin trong `dist`: trang HTML, CSS/JS, dữ liệu JSON, font, ảnh/icon, MP3 đóng gói và thông báo nguồn. Không source map, không yêu cầu API hay tài nguyên YouTube. Hash từng tệp được kiểm tra khi tải; nhận HTML fallback hoặc bị đổi phiên bản giữa lượt tải phải báo lỗi, không ghi complete giả.

Cache có prefix riêng `annhien-offline-`. Mỗi bản có shell/content riêng; marker complete chỉ ghi sau khi mọi tệp đã được lưu thành công. Cập nhật worker không xóa cache cũ; chỉ xóa phiên bản cũ sau khi bản mới tải đủ. Nếu lỗi giữa lượt, bản cũ vẫn được giữ; người dùng có thể tải lại. Tệp tải dở có thể chiếm bộ nhớ và được tính trong phần cache hiện dùng.

Navigation dùng network trước; mất mạng thì tìm cache bằng pathname, bỏ query khỏi khóa. Điều này phục vụ trang lịch chung để logic client đọc ngày từ query, không lưu bản HTML riêng theo nội dung query. Không ghi cache runtime tùy ý hoặc thao tác POST. Asset có hash dùng cache trước. Ngoài phạm vi đã tải, mở trang không có cache sẽ về trang offline nếu shell còn.

Nút xóa chỉ xóa các cache An Nhiên có prefix trên. Không xóa localStorage, IndexedDB, hồ sơ, chuỗi ngày âm hoặc tệp người dùng nhập. Website không hứa giữ vĩnh viễn; quota và `navigator.storage.persist()` phụ thuộc trình duyệt. Không hứa video/âm tụng YouTube offline, thông báo nền hay đồng bộ thiết bị.

## Gate QA

Build phải in tổng <=15 MiB. Kiểm tra: cài mới không tự tải toàn bộ; bấm tải thấy progress và thành công chỉ khi đủ; chặn một asset thì error; ngắt mạng sau tải vẫn đọc Pháp Cú/Tết/lịch và mõ; query lịch dùng cùng trang cache; không cache request cross-origin hoặc POST; update giữ bản cũ tới khi bản mới đủ; xóa không làm mất hồ sơ/IndexedDB. Test Chrome mobile emulation không thay kiểm thử điện thoại vật lý.

Tài liệu này mô tả implementation; kết quả browser và dung lượng build cuối được QA/Code ghi riêng, chưa coi các gate là PASS chỉ vì đã viết mã.
