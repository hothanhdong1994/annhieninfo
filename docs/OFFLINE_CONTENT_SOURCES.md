# Bổ sung kinh và âm tụng offline — audit 13/11/2026

## Kết quả bàn giao

`src/data/offline-sutras.json` có schema cho dữ liệu bổ sung nhưng `books` và `audio` hiện rỗng. Không có bản kinh Việt mới đủ bằng chứng để nhập trong đợt này. Đây là trạng thái chưa hoàn thành mục tiêu mở rộng nội dung, không phải thư viện mới đã làm xong. Pháp Cú 26 phẩm/423 kệ đã có vẫn giữ nguyên; không đếm lặp 26 file thành 26 kinh mới.

Không tải YouTube, không dùng giọng tổng hợp thay chư Tăng, không dùng bản dịch AI rồi gắn nhãn kinh đã kiểm chứng. Không thêm bản tụng ngoại ngữ vào gói tiếng Việt để làm số lượng trông lớn hơn.

## Bilara / SuttaCentral

Đã truy vấn [toàn cây nhánh published](https://api.github.com/repos/suttacentral/bilara-data/git/trees/published?recursive=1): `truncated=false`. Trong `translation/vi/` có 45 đường dẫn kể cả thư mục và bản địa hóa; chỉ 26 file kinh, đều là Pháp Cú ở `translation/vi/phantuananh/sutta/kn/dhp`. Vì thế chưa có thêm kinh Việt để nhập từ nhà cung cấp CC0 này. [Metadata xuất bản](https://raw.githubusercontent.com/suttacentral/bilara-data/published/_publication.json) và [chính sách](https://raw.githubusercontent.com/suttacentral/bilara-data/published/root/en/site/licensing_root-en-site.json) phải kiểm theo bản cụ thể. Mười bản legacy Việt có sẵn chỉ là liên kết đọc thêm, không mặc định nhận CC0.

## Sửa nhầm lẫn về Đoàn Trung Còn

[Cổng thông tin Phật giáo thuộc GHPGVN](https://phatgiao.org.vn/cu-si-doan-trung-con-voi-cong-viec-hoang-duong-chanh-phap-d39844.html) ghi ông mất năm **1988**, không phải 1969. [Chùa Phật học Xá Lợi](https://xaloipagoda.com/tu-muc-tieu-buoc-dau/) cũng ghi 1908–1988. Không dùng năm xuất bản 1969 làm năm mất tác giả.

Đã đọc bản chính thức [VBHN 67/VBHN-VPQH ngày 23/03/2026, Luật Sở hữu trí tuệ](https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-67-vbhn-vpqh-469197/63745.htm), Điều 27:

- Loại tác phẩm thuộc điểm b khoản 2 có thời hạn quyền tài sản suốt đời tác giả và 50 năm tiếp theo năm mất; đồng tác giả tính từ người cuối cùng mất.
- Điểm c quy định kết thúc lúc 24 giờ ngày 31/12 của năm hết hạn.
- Một số quyền nhân thân được bảo hộ vô thời hạn theo khoản 1.

Suy ra, chỉ dựa vào năm mất 1988 và giả định bản dịch đơn tác giả thuộc điểm b thì mốc sớm nhất là **01/01/2039**, chưa phải 2026. Đây là phép áp dụng điều khoản vào giả định, không phải xác nhận quyền của mọi ấn bản. Bản hiệu đính hoặc đồng dịch Nguyễn Minh Tiến cần xem riêng; không xóa tên người biên tập để biến thành bản cũ.

Cách đọc nguồn chính thức: link PDF/DOCX qua công cụ web trả 502; tải DOCX bằng PowerShell `Invoke-WebRequest` native TLS thành công, mở ZIP trong bộ nhớ, đọc entry `word\document.xml`, tìm Điều 27. Không tắt kiểm tra TLS. Vì entry dùng dấu backslash, parser tìm `word/document.xml` sẽ không thấy.

## Hướng có triển vọng nhưng chưa tự nhận đã đủ quyền

Hai trang chính thức [Tâm Kinh](https://phatgiao.org.vn/kinh-bat-nha--bat-nha-ba-la-mat-da-tam-kinh-ban-chuan-d56037.html) và [Kim Cang](https://phatgiao.org.vn/kinh-kim-cang-bat-nha-ba-la-mat-tieng-viet-de-doc-de-hieu-d70395.html) có footer hoan nghênh sao chép và không yêu cầu trích dẫn. Đây là thông báo cho phép sao chép của website, **không phải CC0**. Trang Kim Cang có tên Đoàn Trung Còn – Nguyễn Minh Tiến và tách dịch âm/dịch nghĩa. Cần xác định phần nào thuộc quyền website có thể cấp, tác giả, phiên bản và phạm vi phân phối trước khi nhập trọn bộ.

Kho [Rushi](https://github.com/hooosberg/Rushi) có file Việt Tâm Kinh/Kim Cang tuyên bố public domain và CC0, nhưng metadata do AI thu thập và bản Kim Cang ghi kiểm tra chéo còn hoãn. Không lấy tuyên bố của kho đó thay chứng cứ nguồn ban đầu. Các dự án bản dịch mới AI hỗ trợ cũng không được xem là bản kinh xác thực chỉ vì có giấy phép mở.

## Âm thanh: tìm thấy bản thu mở, chưa có bản tụng Việt phù hợp

Hai trang nguồn Freesound đã mở đọc, hiện ghi CC0 1.0 và cho phép phân phối thương mại:

| Nguồn | Người ghi | Nội dung nguồn mô tả | Quyết định |
| --- | --- | --- | --- |
| [Thai Chanting.flac, 275676](https://freesound.org/people/razajac/sounds/275676/) | razajac | Tụng tại tu viện gần Bangkok, khoảng 10 phút, có tiếng môi trường | Không gọi tiếng Việt hoặc Pāli; ngôn ngữ cụ thể chưa xác minh. Không tải vào gói Việt. |
| [Buddhist Chanting.wav, 91195](https://freesound.org/people/surly/sounds/91195/) | surly | Khoảng 50 giây, thẻ Nam-myoho-renge-kyo / Nichiren | Truyền thống Nhật, không phù hợp thay bản tụng Việt. Không tải. |

Không dùng các bản CC BY-NC cho kế hoạch sản phẩm có khả năng thương mại. “Miễn phí nghe” hoặc “download” không thay giấy phép. Quyền của văn bản không tự cấp quyền cho bản thu. Mẫu mõ CC0 và ba bản tụng Làng Mai nhúng trực tuyến hiện có không bị thay đổi.

## Gate để mở khóa nhập dữ liệu thật

Với từng bản Việt: cần URL gốc/ấn bản, tên dịch giả và người hiệu đính, bằng chứng cho phép phân phối (cả thương mại nếu sản phẩm dùng quảng cáo) hoặc cơ sở hết hạn chính xác, toàn văn đối chiếu, hash nguồn và hash tệp. Bản thu cần thêm người ghi/biểu diễn, ngôn ngữ và giấy phép riêng. Có thể tiếp tục xây tải bộ offline bằng Pháp Cú hiện có trong lúc tìm quyền; không cần đợi rồi bỏ trống mọi tính năng khác.
