# Thiết kế web AN NHIÊN · Responsive

## Căn cứ

Đã đối chiếu bảng “An Nhiên Vietnamese App Design Board.png” do người dùng
cung cấp và bản Home `home-activities-inline.png` đã được triển khai. Bản web
kế thừa nhận diện, không đóng khung toàn bộ nội dung trong điện thoại rộng 430px.

- Nâu gỗ `#713D2C`, kem giấy `#F3E8D2`, đỏ son `#A33D32`, vàng cổ `#C6A66B`,
  xanh rêu `#536B50`; chữ chính `#343434`, chữ phụ `#71665C`.
- Thẻ kem `#FEF4E4`, viền `#DEC29C`. Thẻ lịch và câu nói trong suốt như yêu
  cầu sửa sau cùng của người dùng. Không tạo nền riêng cho từng nội dung.
- Chỉ một nền ảnh `paper-lotus-v1.webp`, bản tối ưu định dạng từ nền gốc PNG.
  Logo, viền và biểu tượng dùng bộ SVG
  gốc được trace từ thiết kế. Không thay bằng emoji hoặc một hệ icon khác.
- Be Vietnam Pro cho nội dung; Noto Serif cho tiêu đề và số ngày. Font lưu
  cùng website, `font-display: swap` giúp nội dung có thể đọc trước khi font tải xong.
  Bản web dùng WOFF2 chuyển định dạng lossless từ font gốc, không dùng subset
  bỏ dấu tiếng Việt; vẫn giữ giấy phép font.

## Bố cục

- Desktop: khung nội dung tối đa 1200px, thanh điều hướng ngang, Home hai cột
  theo tỷ lệ 1.3 / 0.8. Lịch và việc nên/tránh là nội dung chính; phần đọc ở cột phụ.
- Tablet: hai cột cân hơn, chuyển một cột khi không còn đủ chỗ. Điều hướng
  có thể xuống dòng; không cắt nhãn hoặc tràn ngang.
- Mobile: một cột từ 320px, 5 tab cố định phía dưới, có vùng safe-area và
  khoảng đệm cuối trang. Trang dài cuộn tự nhiên, không khóa chiều cao thiết bị.
- Lịch tháng giữ lưới 7 cột; ngày dương lớn, ngày âm nhỏ. Các ô chọn có trạng
  thái rõ, không chỉ đổi màu; root cần dùng `aria-pressed` hoặc `aria-current`.
- Trò chuyện có vùng lịch sử cuộn riêng, câu hỏi không bị lẫn vào nội dung.
- Video là vùng tối riêng, không phủ các nút của app lên điều khiển YouTube.

## Quy tắc cho phần triển khai HTML

1. Một `h1` thực cho mỗi trang; dùng heading theo thứ bậc, không chọn heading
   chỉ để lấy cỡ chữ. Trang nội dung sử dụng `.prose` hoặc `.reader`.
2. Điều hướng dùng liên kết thật; tab đang chọn có `aria-current="page"`.
3. Input có label liên kết. Placeholder không thay thế nhãn. Các nút icon
   cần tên truy cập; SVG trang trí có alt rỗng.
4. Body mặc định có nền ảnh duy nhất; lựa chọn nền trơn dùng class
   `plain-background` hoặc `data-background="plain"` trên body.
5. Cỡ chữ tùy chỉnh đặt `--text-scale` trên `html`; không tắt zoom của trình duyệt.
6. Cỡ chữ trình đọc dùng `--reading-size` theo đơn vị rem. Font body mặc định 16px.
7. `.skip-link` phải là liên kết đầu trang tới `#main-content`. CSS đã chuẩn bị
   trạng thái focus để người dùng bàn phím bỏ qua điều hướng dài.

## Gate để nghiệm thu

Đây là tiêu chí kiểm tra, chưa phải xác nhận trang đã đạt khi root chưa ghép HTML.

- Không tràn ngang ở 320, 390, 768, 1280 và 1440px.
- Không cắt nhãn, che nút hoặc chồng nội dung khi phóng chữ 200%.
- Chuyển trang và gửi biểu mẫu dùng được bằng bàn phím, thấy rõ focus.
- Các trường hợp dữ liệu trống/lỗi không để khoảng trắng giả như đã thành công.
- Home có lịch thực và hai dòng Nên/Nên tránh ngay trong HTML hoặc nội dung
  được cập nhật đúng sau khi đọc ngày hiện tại; không bắt bấm để biết việc.
- Thẻ lịch, câu nói, palette, SVG so với bảng gốc phải giữ tính nhất quán;
  không tuyên bố một tỷ lệ giống thiết kế nếu chưa có phép so sánh khách quan.
- Kiểm tra ảnh thực sau khi ghép nội dung; nếu phát hiện lỗi thì quay về sửa
  CSS hoặc cấu trúc HTML rồi thử lại, không tự đánh dấu pass bằng kế hoạch.

## Tình trạng bàn giao thiết kế

`src/styles/global.css` đã có tokens, font, tất cả class contract từ root,
breakpoints desktop/tablet/mobile, focus, reduced motion và print layout.
Lượt QA tích hợp đầu tiên đã chụp 12 ảnh Home/Lịch/Reader/Cá nhân ở 390, 768,
1440px. Tất cả URL trả HTTP 200, không lỗi JS và không tràn ngang ở các kích
thước này. Chưa chốt pass vì đã tìm thấy các lỗi thực:

- Viền SVG dùng `img` bị letterbox ở card desktop. Đã thay phần trình bày bằng
  CSS border-image chia 9 phần, giữ góc gốc và kéo dài đúng các cạnh.
- Nguồn câu nói và tên người dịch dính một dòng. Đã tách bằng CSS block.
- Mỗi dòng kinh có khoảng cách đoạn quá lớn. Đã đặt khoảng cách riêng trong
  `.reader-text`, chỉ tách xa giữa các bài kệ.
- QA bổ sung 320px/chữ 200% thấy số ngày tách thành hai dòng và logo đẩy tràn
  ngang. Đã cho brand co lại, dùng container query theo không gian `rem` để
  card ngày chuyển một cột; giữ nguyên số ngày và lưới tháng, điều hướng
  mobile không chẻ chữ ở giữa từ.

Ảnh trước sửa: `artifacts/design-*.png`; ảnh sau sửa có hậu tố `-after`.
Lượt kiểm tra lại xác nhận frame phủ đúng chiều rộng, nguồn/biên dịch tách
dòng, trình đọc gọn khoảng cách hơn; không còn dòng cuối phẩm lẫn vào câu nói
(root sửa việc chọn câu, không sửa kinh gốc).

Home/Lịch/Reader/Cá nhân đều không tràn ngang ở 390, 768, 1440px và 320px với
chữ 200%. Kiểm tra 320px thấy các ngày hai chữ số còn quá sát nhau; đã bổ sung
viền ô nhẹ và cỡ số thích ứng trong lưới 7 cột ở chế độ không gian hẹp. Cần
chụp lại riêng lưới này sau rebuild cuối để chốt gate.

### Kết quả gate thiết kế sau vòng sửa

**PASS trong phạm vi đã kiểm tra**: Home/Lịch/Reader/Cá nhân tại 390, 768,
1440px; và kiểm tra reflow 320px với cỡ chữ gốc 200%. Các ngày hai chữ số
giữ nguyên một dòng, nằm trong ô lịch có viền phân cách; logo co/ngắt ở khoảng
trắng thay vì đẩy trang tràn; footer không chẻ từ. Ảnh cuối:
`artifacts/design-home-390-final.png`,
`artifacts/design-calendar-grid-320-200-final.png`.

Đo thực tế lưới 320px/200%: ô rộng khoảng 35.42px, ngày hai chữ số rộng tối đa
31.20px; `document.scrollWidth = innerWidth = 320`.

Kiểm tra tương phản token: chữ phụ `#71665C` trên nền thẻ `#FEF4E4` đạt 5.13:1,
trên kem giấy 4.60:1; xanh rêu 5.37:1, đỏ son 5.89:1, nâu 8.01:1 trên thẻ.
Ngày ngoài tháng từng dùng xám `#938778` chỉ đạt 3.22:1; đã đổi sang token
chữ phụ và hạ font-weight để vẫn phân biệt mà giữ khả năng đọc. Đây là chỉnh
sửa màu nhỏ sau ảnh cuối; bản build cuối của root cần bao gồm CSS này.

Không tuyên bố đã kiểm tra mọi trình duyệt hoặc mọi trạng thái tổ hợp. Đây là
gate visual/responsive trên Chrome headless bản tích hợp; các test luồng,
SEO và dữ liệu do root/Test/PM nghiệm thu riêng.

## Vòng sửa theo phản hồi: thanh chọn ngày Lịch Việt

Người dùng phát hiện thanh chọn ngày lệch tại viewport 1183px. Đã tái hiện
trên bản đang phục vụ: input cao 50.38px, bắt đầu y=303.86 và kết thúc
y=354.23; hai nút cao 46.39px, bắt đầu y=289.45 và kết thúc y=335.84.
Chênh đáy 18.39px do `.row` căn giữa toàn bộ nhãn+input với các nút.
Ảnh trước sửa: `artifacts/design-calendar-controls-1183-before.png`.

Phạm vi sửa chỉ `.calendar-date-controls` của hai route lịch, không đổi các
`.row` khác. Căn các control theo đáy và dùng cùng chiều cao 3.25rem
(52px ở cỡ chữ gốc). Mobile dùng grid tự xuống dòng: 320px xếp từng control,
390px input một hàng và hai nút ngang hàng. Chữ lớn có thể xuống dòng theo
không gian, tránh ép toàn bộ thanh lên một hàng.

Root bổ sung dòng ngày đang chọn dạng Việt ở ngoài thanh, liên kết với input
bằng `aria-describedby`; vị trí này không tham gia tính cao của hàng control.
Việc này giúp hiểu rõ ngày/tháng/năm khi native date input của browser hiển
thị định dạng khác locale người dùng.

Kết quả sau build: **PASS cho lỗi thanh chọn ngày** trên cả route `/lich-viet/`
và route tháng, tại 320, 390, 768, 1183, 1440px, cỡ chữ 100% và 200%.
Đã chụp 20 tổ hợp và đo DOM: ba control đều cao 52px ở 100%, 104px ở 200%;
những control trên cùng hàng có tọa độ đỉnh và đáy bằng nhau. Không tràn ngang.

Ví dụ route chính ở 1183px/100% sau khi cuộn đến thanh: input và hai nút
cùng bắt đầu y=128.859375 và cùng kết thúc y=180.859375. Dòng gợi nhắc
ngày Việt nằm riêng, không đẩy lệch hàng. Ảnh đối chiếu đã được mở để xem:

- `artifacts/design-controls-main-1183-100-after.png`
- `artifacts/design-controls-main-390-100-after.png`
- `artifacts/design-controls-main-320-200-after.png`
- `artifacts/design-controls-month-1183-200-after.png`

Agent Test sở hữu kiểm thử regression; Design chỉ sở hữu CSS và ảnh/review
cho lỗi cụ thể này. Kết quả này không tuyên bố toàn bộ website đã hoàn chỉnh
hoặc nghiệm thu mọi trình duyệt.
