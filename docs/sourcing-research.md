# Nghiên cứu bổ sung kinh Việt · 12/11/2026

## Kết quả có thể sử dụng ngay

- Giữ **Kinh Pháp Cú 26 phẩm/423 kệ** trong thư viện đọc tại website; ấn bản
  `scpub43` được ghi nhận có giấy phép CC0 trong metadata xuất bản chính thức.
- Bổ sung **10 liên kết bản dịch tiếng Việt thật** tại SuttaCentral để người
  dùng đọc thêm. Metadata được tải trực tiếp từ API chính thức, UTF-8.
- **Không nhập thêm toàn văn kinh legacy** khi chưa xác minh được quyền tái
  phân phối của chính bản dịch đó. `books` trong `extra-sutras.json` đang rỗng;
  số 10 là số liên kết đọc thêm, không phải số kinh offline được bổ sung.

## Tại sao không gán CC0 cho mọi bản Việt trên SuttaCentral?

[Chính sách cấp phép chính thức](https://raw.githubusercontent.com/suttacentral/bilara-data/published/root/en/site/licensing_root-en-site.json)
phân biệt nội dung do SuttaCentral tạo với bản dịch legacy của bên thứ ba.
Nhóm thứ hai cần xem thông báo quyền riêng. Quyền truy cập miễn phí hoặc có
trong API không tự trở thành quyền sao chép/phân phối toàn văn.

[Metadata xuất bản](https://raw.githubusercontent.com/suttacentral/bilara-data/published/_publication.json)
ở thời điểm kiểm tra chỉ có một bản ghi tiếng Việt: `scpub43`, Pháp Cú,
`is_published: true`, CC0. Điều này **không** có nghĩa mọi bản dịch khác của cùng
dịch giả đều thuộc CC0. [LICENSE của Bilara](https://raw.githubusercontent.com/suttacentral/bilara-data/published/LICENSE.md)
đề cập bản dịch tạo trong Bilara; không dùng nó để thay thông báo bản legacy.

API và HTML của các mục bên dưới ghi tên dịch giả, một số có tên người chuẩn
bị cho SuttaCentral. Không tìm thấy notice CC0/Creative Commons hoặc quyền tái
phân phối tương ứng trong phần được trả về. Kết luận kiểm tra là **chưa xác
minh quyền**, không phải kết luận bản dịch không bao giờ được phép sử dụng.

## Danh mục đọc thêm được xác minh

Tên trong cột Tên nguồn giữ đúng metadata trả về, bao gồm cách viết cũ và
những tên khác tên gọi quen thuộc. Trường `editorialKeywords` do An Nhiên
thêm chỉ phục vụ tìm kiếm; không sửa tên chính thức hoặc viết lại kinh.

| ID | Tên nguồn | Dịch giả | Chế độ |
|---|---|---|---|
| snp1.8 | Kinh Lòng Từ | Thích Minh Châu | Mở SuttaCentral |
| kp6 | Kinh Châu Báu | Thích Minh Châu | Mở SuttaCentral |
| snp2.4 | Kinh Ðiềm Lành | Thích Minh Châu | Mở SuttaCentral |
| sn56.11 | Như Lai Thuyết (1) | Thích Minh Châu | Mở SuttaCentral; từ khóa Chuyển pháp luân |
| sn22.59 | Năm Vị (Vô ngã tưởng) | Thích Minh Châu | Mở SuttaCentral; từ khóa Vô ngã tướng |
| mn10 | Kinh Niệm xứ | Thích Minh Châu | Mở SuttaCentral |
| dn31 | Kinh Giáo thọ Thi-ca-la-việt | Thích Minh Châu | Mở SuttaCentral |
| mn131 | Kinh Nhất dạ hiền giả | Thích Minh Châu | Mở SuttaCentral |
| mn118 | Kinh Nhập tức, Xuất tức niệm... | Thích Minh Châu | Mở SuttaCentral |
| mn61 | Kinh Giáo giới La-hầu-la ở rừng Āmala | Thích Minh Châu | Mở SuttaCentral |

URL chính thức của từng mục có trong `src/data/extra-sutras.json`, dạng
`https://suttacentral.net/<uid>/vi/minh_chau`. Bản API dùng dạng
`https://suttacentral.net/api/suttas/<uid>/minh_chau?lang=vi`.

Thử `snp2.1/minh_chau` không trả về bản dịch Việt phù hợp trong lần kiểm tra;
thay bằng bản Châu Báu ở `kp6` đã trả về metadata và văn bản Việt hợp lệ.

## Dữ liệu bàn giao và cách tái kiểm tra

`tools/import_extra_sutras.py` chỉ dùng thư viện chuẩn Python, không cần
thông tin đăng nhập. Chạy:

```powershell
E:\App\tools\calendar-env\Scripts\python.exe tools/import_extra_sutras.py
```

Kết quả:

- `src/data/extra-sutras.json`: `schemaVersion`, `books: []`,
  `externalReferences`, `notice`, `audit`.
- Mỗi liên kết có tên, dịch giả, ID, ngôn ngữ, URL chính thức, URL API,
  `availableOffline: false`, `readingMode: external-source`,
  `rightsStatus: unverified-redistribution`, SHA-256 payload API và chuỗi HTML,
  notice cuối HTML và cờ quyền cần xem xét.
- `docs/sourcing-research.json`: thời điểm UTC, hash chính sách, hash metadata
  xuất bản, bản ghi Việt tìm được, lỗi lấy dữ liệu và số mục thực sự xác minh.
- `paragraphCount` đếm thẻ `<p>` trong HTML nguồn, gồm cả footer; không được
  dùng như số kệ, số trang hay số đoạn nội dung đã nhập vào reader.
- Không lưu HTML toàn văn legacy trong repo. Chỉ xử lý trong bộ nhớ để kiểm
  tra notice và tạo hash; không cắt ghép hoặc dùng AI viết bản thay thế.

SHA là dấu vết của lần kiểm tra, không phải chứng nhận quyền. Khi nguồn thay
đổi, cần chạy lại công cụ, xem thay đổi notice/metadata và duyệt lại trước khi
nâng một mục từ liên kết sang sách đọc tại website.

## Hợp đồng tích hợp cho Code/Design/Test

1. Đọc `externalReferences`, hiển thị khu **Đọc thêm tại nguồn SuttaCentral**.
2. Liên kết mở nguồn với `target="_blank" rel="noopener noreferrer"`; ghi rõ
   cần kết nối mạng. Không dùng nội dung API để tự dựng trang toàn văn local.
3. Chỉ các sách trong `books` có quyền được xác minh mới được đưa vào reader
   offline; hiện chưa có mục bổ sung nào trong mảng này.
4. Tìm kiếm có thể dùng `title`, `id`, `translator`, `editorialKeywords`.
   Tên/nguồn bản dịch phải được giữ nguyên khi hiển thị kết quả.
5. Không cộng 10 mục vào “26 phẩm/423 kệ Pháp Cú”, không gọi chúng là 10 bộ
   kinh đã tải offline, không tạo số lượng kinh hoặc đánh giá giả.
6. Nguồn âm thanh là quy trình riêng: quyền văn bản không cấp quyền cho bản
   thu, không tạo giọng tổng hợp rồi gán là giọng của dịch giả hoặc chư Tăng.

## Gate dữ liệu của BA/PM

**Đạt cho chế độ liên kết đọc thêm:** 10 mục có tiếng Việt và đúng tác giả
trong phản hồi API, có URL nguồn và dấu vết kiểm tra.

**Chưa đạt cho đóng gói thêm toàn văn offline:** thiếu bằng chứng quyền từng
bản dịch legacy. Code cần giữ đúng ranh giới này, Test phải kiểm giao diện
không tuyên bố offline/CC0 cho các mục đọc thêm. Không cần dừng các chức năng
lịch hoặc đọc Pháp Cú đã có quyền rõ để chờ dữ liệu này.
