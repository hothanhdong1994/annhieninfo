# Phạm vi hoàn thiện · 13/11/2026

## Đã triển khai trong đợt bổ sung

- **Chọn ngày theo việc**: AN-PURPOSE-1 dùng tập trực có nguồn riêng cho
  khai trương, cưới hỏi, nhập trạch, động thổ, xuất hành; cưới hỏi có ngày
  sinh hai người; tùy chọn cuối tuần. Các việc cùng tập trực có thể cho
  cùng kết quả. Trợ lý tra cứu gọi cùng bộ lọc với giao diện.
- **Offline/PWA**: chủ động tải toàn bộ trang và tài nguyên nội bộ khoảng
  3,2 MiB; kiểm SHA256; không báo đủ khi tải hỏng; giữ bản cũ đến khi bản
  mới đầy đủ. Đọc Pháp Cú, Tết, tra lịch, lập lá số, chọn ngày và nghe mõ
  khi ngắt mạng. Tệp âm thanh cá nhân vẫn nằm trong IndexedDB riêng.
- **Lá số Tử Vi**: iztro 2.6.5 MIT, 12 cung, 14 chính tinh, phụ tinh, tứ
  hóa và khoảng tuổi. Truyền ngày âm Việt UTC+7, kiểm tra đúng bộ ngày và
  cờ nhuận; từ chối trường hợp thư viện không biểu diễn được, ví dụ tháng
  nhuận Việt Nam riêng năm 1985. Hồ sơ chỉ nhớ khi người dùng chọn.
- **Nội dung**: rà nguồn, giấy phép, nhãn biên soạn, phạm vi quy tắc và
  lỗi ghi đè dữ liệu; không gọi kiểm tra của BA là nghiệm thu của chuyên
  gia Phật học hoặc chuyên gia tử vi.

## Chưa đạt, không tuyên bố đã hoàn thành

1. **Kho kinh Việt/bản tụng offline mới phong phú**: chưa xác minh được
   quyền phân phối cho các bản bổ sung phù hợp. Pháp Cú 423 kệ, tiếng mõ
   CC0 và âm thanh người dùng tự thêm là phần offline hiện có; ba bản
   tụng Làng Mai vẫn là YouTube cần mạng. Không tải hoặc trích YouTube,
   không tự tạo kinh hay gán giọng tụng cho tu sĩ.
2. **Điện thoại vật lý**: adb không có thiết bị kết nối; không có AVD;
   BIOS virtualization tắt và `emulator -accel-check` trả mã 6 thiếu
   hypervisor driver. Đã kiểm tra Chrome máy tính và viewport di động,
   chưa kiểm chứng loa, khóa màn hình, in và cài PWA trên Android thật.
3. **Luận đoán cá nhân toàn diện**: công cụ an sao hiển thị dữ liệu theo
   trường phái; không tự tạo dự báo sức khỏe, hôn nhân, tài chính hoặc
   sự kiện. Chưa phối hợp toàn bộ Ngọc Hạp/tứ trụ trong chọn ngày.
4. **Triển khai và SEO thực**: ZIP đã chuẩn bị cho `annhien.info.vn` để
   chủ web thử Netlify; chưa xác minh bản public, HTTPS/DNS hoặc index.
   Lệnh mở Chrome để tự tải lên bị automatic review chặn (`blocked by
   policy`), không có phiên đăng nhập hoặc Netlify API được dùng thay thế.

Nguồn quyền: OFFLINE_CONTENT_SOURCES.md; thuật toán và bộ tải:
OFFLINE_IMPLEMENTATION.md, trang /nguon-du-lieu/. Bằng chứng QA cuối và
phân biệt kiểm thử máy tính/điện thoại ở QA_REVIEW.md.
