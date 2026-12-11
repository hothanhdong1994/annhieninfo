# BA — Lịch lặp và thư viện nghe

Cập nhật 12/11/2026. Đây là tiêu chí nghiệm thu và kiểm tra nguồn; không thay thế báo cáo QA của bản build cuối.

Trạng thái sau triển khai: ngày âm lặp đã có trong Cá nhân, 8 unit và 7 browser kiểm tra riêng đều đạt. Âm thanh/chia sẻ kệ có 14 browser kiểm tra đạt. Kết quả lượt kiểm thử tích hợp cuối ghi tại QA_REVIEW.md.

## Lịch lặp: nhu cầu người dùng

Ưu tiên giỗ, sinh nhật âm lịch và mùng Một/rằm. Người dùng cần lưu một lần và nhìn thấy lần tới, thay vì nhập lại từng năm. Phần dưới giữ tiêu chí BA dùng để nghiệm thu triển khai.

- MVP này chỉ có sự kiện lặp **âm lịch** hằng năm/hằng tháng; giao diện phải ghi rõ phạm vi. Dùng cùng bộ tính UTC+7 của lịch Việt, trong phạm vi dữ liệu hỗ trợ. Sự kiện lặp dương lịch chưa có.
- Với ngày âm hằng năm, giao diện phải nói rõ xử lý tháng nhuận: tháng thường, tháng nhuận hay cả hai. MVP có thể chỉ hỗ trợ một quy ước, nhưng phải hiển thị giới hạn đó; không âm thầm đoán ý người dùng.
- Ngày 30 gặp tháng thiếu 29 ngày phải có quy ước rõ: bỏ lần không tồn tại hoặc ngày cuối tháng. Không để hàm Date tự đẩy sang tháng sau. Lịch lặp dương và quy tắc ngày 29/2 thuộc backlog, không phải điều kiện nghiệm thu MVP này.
- Mùng Một/rằm hằng tháng phải cho biết có áp dụng tháng nhuận không. Không tạo hai bản ghi trùng cho cùng một lần.
- Sau lưu và tải lại, quy tắc cùng lần tới còn nguyên. Nhiều việc cùng ngày không ghi đè nhau. Sửa/xóa phải nói rõ đang thao tác với chuỗi.
- Giữ nguyên ngày đã lưu của phiên bản cũ. Sao lưu/khôi phục phải giữ quy tắc, loại lịch và cách xử lý tháng nhuận/tháng thiếu.
- ICS trong MVP chỉ xuất **lần tới** đã tính sang ngày dương và phải ghi rõ giới hạn này; không dùng RRULE hằng năm giữ nguyên ngày dương của lần đầu. UID phải ổn định và không trộn hai việc cùng ngày. Xuất nhiều lần trong khoảng thời gian là mở rộng sau.
- Không hứa web tự nhắc khi đóng trình duyệt. Có thể hướng dẫn thêm ICS vào ứng dụng lịch của người dùng.

Các ca kiểm tra quan trọng: tháng 2 thường và nhuận năm 2023 (mùng 1 lần lượt 20/2 và 22/3 dương); tháng âm 29/30 ngày; mùng Một/rằm qua tháng nhuận; ranh giới ngày UTC+7; dữ liệu cũ; hai việc cùng ngày; xuất/nhập một chuỗi. Các mốc tham chiếu phải đối chiếu bộ tính và nguồn lịch độc lập khi QA.

Đã gửi tiêu chí trực tiếp cho agent Design và chốt phạm vi: sự kiện âm lịch lặp cục bộ, lần tới và ICS của lần tới; không cần tài khoản hay máy chủ. Preset mùng Một/rằm bao gồm tháng nhuận và hiển thị rõ. Chia sẻ kệ kinh đã được Code triển khai theo đề xuất BA; chờ QA trước khi ghi nhận đạt.

## Audit nguồn âm thanh

Đã kiểm tra `src/data/listening.json`, trang nghe và script audio: **1 mẫu mõ đóng gói + 3 bài tụng nhúng**, không phải thư viện toàn bộ kinh có âm thanh.

### Mõ có sẵn

- Tên gốc Mokugyo.wav, tác giả jonopodmore, [nguồn Freesound](https://freesound.org/people/jonopodmore/sounds/607215/).
- Trang nguồn hiện ghi Creative Commons 0 và cho phép phân phối, sử dụng thương mại. [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).
- Tệp MP3 trong app: 35.798 byte; SHA256 `1d9ff75843635b1d5cc1b3e446e6e350eaa65faa33a2423dbd42bd5e75124cc9`, khớp metadata và ATTRIBUTION.txt.
- Mô tả đúng là mẫu mõ gỗ Mokugyo thu tại Nhật Bản, không lời tụng; không gắn nhãn bản tụng Việt Nam hay chứng nhận của chùa.

### Ba bản tụng

[Trang nguồn chính thức Làng Mai](https://langmai.org/phat-duong/tung-kinh/tung-kinh/) có liên kết đến các bản thu dưới đây. YouTube oEmbed trả tên kênh Làng Mai Official, tiêu đề ghi TT. Thích Tịnh Quang trì tụng.

| Bài | YouTube | Hình thức |
| --- | --- | --- |
| Quy Nguyện | [xFmodE79fU4](https://www.youtube.com/watch?v=xFmodE79fU4) | Nhúng trực tuyến |
| Sám Nguyện | [CZs4z2thrh4](https://www.youtube.com/watch?v=CZs4z2thrh4) | Nhúng trực tuyến |
| Hướng Về Kính Lạy | [EijOdUi8erk](https://www.youtube.com/watch?v=EijOdUi8erk) | Nhúng trực tuyến |

Không xác minh được giấy phép tải/phân phối các bản thu này; không gán CC0, không tải hoặc trích âm thanh. Mã hiện dùng iframe YouTube hiển thị, giữ điều khiển, có nguồn và đường dẫn mở YouTube, chỉ tạo player sau thao tác chọn nghe. Nội dung trang nói rõ cần mạng; tốc độ/lặp/hẹn tắt chỉ áp dụng trình phát mõ và tệp cá nhân. Tham chiếu [YouTube player parameters](https://developers.google.com/youtube/player_parameters) và [required functionality](https://developers.google.com/youtube/terms/required-minimum-functionality).

Kiểm tra nghiên cứu trước khi tích hợp: Chrome desktop tại localhost, nhấn nút phát iframe từng video, trạng thái player=1, video paused=false, readyState=4 và thời gian chạy hơn 3 giây cho cả ba. Đây là kiểm tra muted, không xác nhận âm lượng thực trên điện thoại. QA bản tích hợp và thiết bị vẫn cần kiểm tra riêng. Không hứa phát nền hay nghe YouTube offline.

## Gate tiếp theo

QA xác minh sự kiện lặp và những giới hạn được hiển thị; kiểm tra một nguồn âm thanh phát mỗi lần, đóng/chuyển trang dừng player, thao tác lưu trữ bị chặn không làm hỏng nghe sẵn. Không mở rộng dữ liệu kinh có bản quyền trước khi xác minh quyền sử dụng.
