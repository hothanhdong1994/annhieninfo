# BA/PM · Nghiệm thu từ góc người dùng

Vòng bổ sung web ngày 12/11/2026. Mục tiêu là giúp người thật hoàn thành việc
tra lịch, ghi nhớ ngày và đọc kinh; không tăng số màn hình hoặc số “kinh” bằng
nội dung giả. Báo cáo này phân biệt **đã chạy**, **mới rà code** và **chưa kiểm**.

## 1. Quyết định ưu tiên của BA

1. Người vào web thấy ngay ngày Việt Nam và việc Nên/Nên tránh. Mở ngày khác
   phải đổi toàn bộ thông tin tương ứng, không trộn ngày hôm nay với ngày chọn.
2. Tủ kinh cần đọc được trọn văn bản đã có quyền, tìm không dấu, đọc tiếp,
   đánh dấu và tăng chữ. Giá trị này ưu tiên hơn thêm nhiều tên kinh không mở
   được hoặc bản thu không có quyền phân phối.
3. Mở rộng nội dung bằng nguồn thật: 26 phẩm/423 kệ Pháp Cú tại website và
   10 liên kết bản Việt chính thức. Phân biệt rõ chế độ đọc tại web với mở
   website nguồn cần mạng. Không đổi bản legacy sang CC0 khi chưa có bằng chứng.
4. Ghi chú, hồ sơ và cài đặt phải còn khi tải lại; lỗi lưu phải thông báo
   thất bại. Sao lưu/khôi phục giúp người dùng giữ dữ liệu trên trình duyệt.
5. Mobile/tablet/desktop đều dùng được. Không tạo số lượt xem, người dùng,
   thích hay đánh giá giả để trang trông như đã đông người dùng.

## 2. Chức năng bổ sung hợp lý từ dữ liệu sẵn có

| Ưu tiên | Đề xuất | Giá trị và giới hạn |
|---|---|---|
| P0 vòng này | Đọc thêm tại nguồn SuttaCentral | Có 10 đường đọc thật, tên nguồn và dịch giả; không sao chép toàn văn chưa xác minh |
| P0 vòng này | Giữ đúng ngày client UTC+7 khi mở lịch không có query | Không để người dùng nhìn lịch của ngày build cũ |
| P0 vòng này | Đọc tiếp, cỡ chữ, đánh dấu phẩm | Dùng lại 26 phẩm hiện có để giảm thao tác hằng ngày |
| P0 vòng này | Tìm kiếm có phạm vi rõ ràng | Lọc cả nguồn đọc thêm bằng tên/ID/từ khóa, hoặc ghi rõ ô chỉ tìm trong Pháp Cú |
| P1 gọn, nếu đủ bằng chứng kiểm tra | Chia sẻ liên kết neo đúng bài kệ | Bạn bè đến đúng đoạn; không cắt lời kinh thành một câu rời thiếu ngữ cảnh |
| P1 gọn | Ưu tiên ngày sắp tới, tách ngày đã qua | Danh sách ghi chú hữu ích khi người dùng lưu nhiều ngày |
| Sau review người dùng | Tiến độ đọc theo 26 phẩm | Chỉ tính những gì người dùng chủ động đánh dấu đã đọc; không gọi mở trang là hoàn thành |

Không đưa tài khoản, đồng bộ, diễn đàn, quảng cáo dày, AI tổng quát hoặc một
bộ tử vi dự báo tự tạo vào vòng này. Mở rộng khi có nhu cầu và nguồn dữ liệu
được xác minh. Website không cần giả làm ứng dụng Android về thông báo nền.

## 3. Bằng chứng BA đã tự chạy

Browser kiểm tra bằng Chrome headless tại `http://127.0.0.1:8888/`, viewport
**390×844**, JavaScript bật trừ lượt ghi rõ tắt. Đây là kiểm tra trình duyệt
local, không phải kết quả thiết bị Android/iPhone thật hoặc site đã public.

| Kịch bản | Kết quả đã quan sát | Gate |
|---|---|---|
| Mở `/kinh-phat/` | Có 10 liên kết đến SuttaCentral, không tràn ngang ở 390px | Đạt phạm vi này |
| Tìm `song yeu` không dấu | Còn 1 phẩm phù hợp trong danh sách Pháp Cú | Đạt |
| Đánh dấu `dhp1-20`, mở reader | Nút reader có `aria-pressed=true` | Đạt |
| Trong reader dùng bàn phím End trên cỡ chữ, tải lại | Giá trị 32 được giữ | Đạt |
| Mở phẩm Song Yếu | 91 dòng văn bản từ nguồn hiển thị, không có pageerror trong hành trình | Đạt phạm vi này |
| Tắt JavaScript, mở `/kinh-phat/dhp1-20/` | Vẫn có h1 và 91 dòng văn bản | Đạt HTML đọc được |

91 là số đoạn/dòng trong HTML của phẩm được kiểm tra, **không** phải số bài
kệ. Phẩm Song Yếu thuộc tập 423 kệ đã có; không tăng số kinh từ số đoạn HTML.

## 4. Phát hiện và vòng sửa

### BA-01 · Lịch có nguy cơ dùng ngày build cũ

**Phát hiện khi rà code:** `selected` lấy từ `data-selected` do SSG sinh; nhánh
calendar dùng giá trị này khi mở không có `?date`. Sau ngày build, lịch có thể
hiện ngày cũ trong khi Trang chủ đã cập nhật đúng.

**Đã giao Code và Test:** lần vào `/lich-viet/` không query lấy hôm nay theo
client UTC+7; URL ngày hợp lệ vẫn giữ lựa chọn; trang lịch tháng giữ tháng URL.
**Đóng — đã chạy lại:** browser cài đồng hồ 10/01/2027 sau ngày build, mở lịch
không query nhận đúng `2027-01-10`; chuyển tháng thành `?date=2027-02-10`,
chọn ô 11/02 thành `?date=2027-02-11`. Mở URL ngày 31/12/2026 giữ đúng ngày
được chỉ định. Không còn dùng ngày build làm ngày hiện tại trong luồng đã thử.

### BA-02 · Tìm kinh có nhiều hơn một phạm vi

**Rà code tại thời điểm báo:** ô `sutra-search` lọc 26 phẩm, các nguồn đọc thêm
vẫn hiện cả 10. Người tìm tên quen thuộc “Chuyển pháp luân” có thể không tìm
được đúng mục vì metadata gọi `sn56.11` là “Như Lai Thuyết (1)”.

**Đóng — đã chạy lại:** nhập `chuyen phap luan` không dấu vào ô tìm kiếm chỉ
hiện một nguồn `sn56.11`, tên gốc “Như Lai Thuyết (1)” và URL chính thức giữ
nguyên. Nguồn vẫn ghi cần mạng, chưa nằm trong nội dung lưu tại An Nhiên.
Truy vấn `song yeu` đã kiểm trước đó chỉ còn một phẩm Pháp Cú. Test tổng thể
tiếp tục bao phủ truy vấn rỗng/không có kết quả và bộ lọc đánh dấu.

### BA-03 · Lưu trữ trình duyệt không được giả báo thành công

**Đã giao Test:** chặn localStorage, thử lưu hồ sơ/ghi chú/đánh dấu; thông báo
phải nói chưa lưu được. Âm thanh vẫn có thể phát khi không lưu được vị trí;
không để getter localStorage trong callback audio làm phát sinh lỗi không bắt.
**Đóng — đã chạy lại:** context mới có getter localStorage ném SecurityError.
Lưu hồ sơ hiện “Chưa lưu được…”, không giả báo thành công. Reader vẫn có 91
dòng phẩm Song Yếu, không có pageerror. Thêm tệp WAV im lặng 2 giây dùng riêng
cho QA vào IndexedDB, mở nghe: `readyState >= 1`, duration 2, nguồn blob và
không có pageerror khi callback metadata chạy. Đây là kiểm tra xử lý storage,
không phải bản tụng kinh hoặc chứng nhận phát nền mọi thiết bị.

### BA-04 · Âm thanh qua trang khác và offline

**Giới hạn sản phẩm cần giữ:** một trang HTML khác có thể dỡ trình phát hiện
tại. Không hứa phát liên tục khi điều hướng nếu chưa có cơ chế thực thi và
kiểm thử. Có thể hướng dẫn mở bài đọc ở tab khác nếu người dùng muốn vừa đọc
vừa nghe. Không coi tệp nằm trong repo là đã có chế độ offline bền vững cho
mọi trang; nếu chưa có service worker/cache kiểm thử, nói rõ lần mở trang cần
mạng và không hứa truy cập mới khi đang offline.

**Chấp nhận trong phạm vi hiện tại:** không tuyên bố mini player xuyên trang,
offline toàn website hoặc độ tin cậy phát nền tương đương Android. Phát nền
trên máy thật và cơ chế cache/PWA là vòng kiểm tra/phát triển riêng, không
phải lỗi chưa sửa của một tính năng đang được báo đã có.

## 5. Gate nghiệm thu chung cần Test chốt

| Gate | Điều kiện đạt | Bằng chứng yêu cầu |
|---|---|---|
| Nhận diện | Giữ màu, SVG nét rõ, nền đã chốt; không tự đổi phong cách | Review ảnh desktop/tablet/mobile của Design |
| Responsive | 320/390/768/1024/1440, zoom/chữ lớn, bàn phím và focus dùng được | Browser runs và ảnh các kích thước; kiểm tra tràn ngang |
| Lịch | Dữ liệu cùng nguồn với Flutter, ngày hợp lệ, mốc trước Tết/tháng nhuận/tiết khí | Unit/calendar regression và luồng browser |
| Nội dung | 423 kệ không mất đoạn; nguyên văn và nguồn còn nguyên; 10 nguồn chỉ là liên kết | Kiểm tra dữ liệu/HTML, không JS và quyền metadata |
| Tương tác | Mỗi nút chính thực hiện hành động hoặc đưa giới hạn thật | Kịch bản người dùng và trạng thái rỗng/lỗi |
| Dữ liệu của người dùng | Lưu/reload, sao lưu/khôi phục, từ chối lưu, dữ liệu nhập hỏng | Test persistence, blocked storage, kiểm tra không báo thành công sai |
| Video/âm thanh | Nguồn có nhận diện, không lưu video, lỗi phát có lời giải thích | Browser; phần thiết bị thực ghi là chưa thử nếu không có |
| SEO | HTML nội dung chính, title/description, canonical/sitemap theo miền thật | Kiểm tra build HTML; preview không dùng miền giả |
| Public | Chỉ sau bản local đạt và có miền/tài khoản/chỉ dẫn triển khai | Không tự biến local review thành public production |

## 6. Trạng thái BA/PM ở lần bàn giao này

- **Đạt về phạm vi và nguồn:** có hợp đồng dữ liệu bổ sung, công cụ nhập
  metadata tái lập, 10 nguồn thật và báo cáo quyền; không bịa kinh/văn bản.
- **Đạt các hành trình reader đã nêu ở mục 3** trên browser local 390px.
- **Đóng BA-01/02/03 bằng browser retest**, BA-04 được giữ như giới hạn ngoài
  phạm vi. Các gate responsive diện rộng/thiết bị của Design và Test được
  quyết định theo báo cáo riêng của các vai đó, không suy ra từ lượt PM 390px.
- **Chưa triển khai công khai:** không có tên miền production, không đo
  Search Console hay Core Web Vitals người dùng thật, không cam kết thứ hạng.

Không dùng kết luận của tài liệu này để nói toàn bộ ứng dụng đã hoàn chỉnh.
Chỉ những phần có bằng chứng thực thi mới được báo Đạt; lỗi còn lại phải
được trả đúng vai, sửa và chạy lại luồng bị ảnh hưởng trước kết quả cuối.

## 7. Retest cuối trước bàn giao bản local

Đã kiểm tra lại bản build root báo hoàn tất 12/11/2026, preview local cổng
8888; dùng profile browser riêng, không thao tác vào dữ liệu người dùng thật.
Đồng hồ giả lập 10/01/2027 được dùng cho các kịch bản lịch/sắp tới/đã qua.

| Hành trình BA tự chạy | Bằng chứng | Kết quả |
|---|---|---|
| Mở lịch sau ngày build, chuyển tháng/ngày | Input và URL đồng bộ 2027-01-10 → 2027-02-10 → 2027-02-11 | Đạt |
| Mở URL ngày cụ thể | Input 2026-12-31 đúng URL | Đạt |
| Lưu hai ngày, vào Cá nhân | Một ngày ở Sắp tới, một ngày ở Đã qua, thứ tự hợp lý | Đạt |
| Tải tệp lịch | Có tệp `an-nhien-2027-02-11.ics`, VCALENDAR, DTSTART 20270211, DTEND 20270212 | Đạt |
| Sao lưu JSON | Tệp tải thật chứa tên “BA original” và hai ngày vừa lưu | Đạt |
| Khôi phục JSON | Sau xác nhận và reload, tên “BA changed” trở lại “BA original” | Đạt |
| Tìm tên kinh quen thuộc không dấu | `chuyen phap luan` còn đúng liên kết sn56.11, giữ tên nguồn | Đạt |
| Nhãn nguồn ngoài | Có nhãn cần mạng, chưa nằm trong nội dung lưu tại An Nhiên | Đạt |
| Lưu khi storage bị chặn | Hiện thất bại, reader vẫn đọc được, không pageerror | Đạt |
| Âm thanh khi storage bị chặn | WAV QA 2 giây nhận metadata qua blob, không pageerror | Đạt phạm vi này |

Không có pageerror trong các hành trình retest vừa nêu. Không suy ra từ đó
rằng mọi trình duyệt/thiết bị hoặc mọi nguồn YouTube đều đã được kiểm tra.

### Quyết định BA/PM

**Đạt để người dùng review bản web local và gói triển khai Netlify**, với
phạm vi dữ liệu, quyền và khả năng trình duyệt đã mô tả. Không còn issue BA
P0/P1 đã nêu ở vòng này đang chờ Code sửa.

Những việc còn ngoài phạm vi nghiệm thu local: xác minh quyền để đóng gói
thêm toàn văn/bản thu, mua/gắn miền và public production, đo Search Console
và hiệu năng người dùng thật, kiểm thử thiết bị phát nền/YouTube rộng hơn.
Không gọi các việc này là đã hoàn thành hoặc hứa thứ hạng trước khi có dữ liệu.
