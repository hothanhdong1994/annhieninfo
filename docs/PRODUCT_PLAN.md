# AN NHIÊN Web · Kế hoạch sản phẩm và tiêu chí nghiệm thu

Ngày lập: **12/11/2026**. Phạm vi: website riêng tại `E:\App\an_nhien_web`,
giữ nguyên dự án Flutter/Android `E:\App\an_nhien`.

## 1. Quyết định sản phẩm

Làm web trước là phù hợp để thử sản phẩm bằng một đường link, phục vụ người
dùng trên nhiều loại thiết bị và xây dựng nội dung tìm kiếm. Đây là hướng
triển khai được đề xuất cho AN NHIÊN, không phải kết luận rằng mọi dự án nên
thay Android bằng website.

Website cần vừa là **công cụ dùng hằng ngày** vừa là **thư viện nội dung có
nguồn**. Không làm một trang quảng cáo đẹp nhưng nút chức năng chỉ mở thông
báo. Không đóng khung toàn bộ desktop thành màn hình điện thoại 430px như bản
Flutter Web hiện tại. Các màn hình nhỏ vẫn dùng được bằng một tay.

Đề xuất: Astro xuất HTML tĩnh cho trang công cụ và nội dung, TypeScript cho
thao tác trong trình duyệt. Dữ liệu lịch và kinh được chuyển từ các nguồn đã
kiểm chứng của bản Flutter; không tính lại bằng một thư viện lịch Trung Quốc
hoặc dùng mô hình AI đoán ngày. Đây là lựa chọn kiến trúc cho tính chất của
sản phẩm, không phải lời hứa framework tự mang lại thứ hạng.

## 2. Người dùng và các hành trình chính

| Nhu cầu | Hành trình cần dùng được | Kết quả hữu ích |
|---|---|---|
| Xem ngày hôm nay | Mở Trang chủ → xem âm/dương, can chi, Nên/Nên tránh | Có thông tin ngay, không phải mở chatbot |
| Tra ngày khác | Lịch Việt → đổi tháng/chọn ngày → chi tiết | Thông tin đúng ngày đang chọn, về hôm nay nhanh |
| Đổi lịch | Nhập ngày âm/dương, cờ tháng nhuận | Kết quả kiểm tra hợp lệ, mở chi tiết ngày |
| Sắp xếp việc gia đình | Xem ngày → ghi chú → lưu | Dữ liệu còn sau khi tải lại trên cùng trình duyệt |
| Tìm hiểu văn hóa | Tìm không dấu → bài viết → nguồn | Đọc được trên điện thoại và khi tắt JavaScript |
| Đọc kinh | Kinh Pháp Cú → phẩm → tăng chữ/đánh dấu | Đọc trọn bản dịch, có nguồn, không ghép lời AI |
| Hỏi nhanh | Nhập câu hỏi → trả lời có căn cứ → hỏi tiếp | Dùng cùng dữ liệu với lịch, nói rõ khi chưa hiểu |

Đối tượng ban đầu: người dùng đọc tiếng Việt, thường tra lịch hoặc đọc văn hóa,
có cả người lớn tuổi. Ưu tiên chữ rõ, thao tác ít, không quảng cáo chen giữa
kết quả. Chưa có dữ liệu nghiên cứu người dùng hay lượng tìm kiếm để khẳng
định quy mô thị trường; cần đo bằng hành vi thật sau phát hành.

## 3. Dữ liệu hiện có và các giới hạn phải giữ

| Dữ liệu | Có thể đưa lên web | Giới hạn cần thể hiện đúng |
|---|---|---|
| Âm/dương UTC+7 | 1900–2100, tháng nhuận, can chi, giờ hoàng đạo, ngày lễ | Lịch hồi tố UTC+7, không cam kết trùng mọi lịch in lịch sử; nhãn lễ không phải lịch nghỉ bù |
| Nên/Nên tránh | 12 trực theo tháng tiết, 2.436 mốc tiết; nguồn AN-ACTIVITY-1 | Một quy ước; không thay bằng gợi ý sinh hoạt theo thứ; không tuyên bố toàn bộ Ngọc Hạp |
| Chọn ngày | Bộ lọc AN-TRAD-1, giải thích tiêu chí | Hiện 5 mục đích dùng bộ lọc chung; khác lớp 12 trực của thẻ nên/tránh |
| Văn hóa/lời nguyện | 11 bài hiện có, nguồn và tìm kiếm | Ba lời nguyện là tự biên soạn, không gọi là văn khấn cổ đã khảo chứng |
| Kinh Pháp Cú | 26 phẩm, 423 kệ, bản dịch và giấy phép CC0 | Hiển thị trọn bài kệ; không gán câu tự viết cho Đức Phật |
| Tuổi/con giáp | Ngày sinh đầy đủ → năm âm → can chi/con giáp | Người sinh trước Tết có thể thuộc năm âm trước; góc chiêm nghiệm không phải dự báo cá nhân |
| Video | Ba ID tuyển chọn đã có và YouTube player được phép | Cần mạng, không tải video, không dựng lượt xem/bình luận/cộng đồng giả |
| Dữ liệu cá nhân | Hồ sơ, ghi chú, yêu thích, hội thoại lưu cục bộ | Không đồng bộ nhiều thiết bị; xóa dữ liệu trình duyệt có thể mất dữ liệu này |

Nguồn chuẩn để đối chiếu: `E:\App\an_nhien\docs\DATA_SOURCES.md`, assets JSON
và các bài kiểm thử Flutter. Nếu bản web và Android trả kết quả khác nhau thì
đó là lỗi cần tìm nguyên nhân, không chọn kết quả trông có vẻ hợp lý hơn.

Có tiếng mõ mộc CC0 đóng gói và 3 bài tụng Làng Mai được nhúng YouTube,
ngoài công cụ phát tệp cá nhân. **Chưa có** bộ âm tụng Việt đóng gói có quyền
phân phối đầy đủ; nhúng cần mạng. **Chưa có** AI tổng quát hay Qwen; trợ lý là tra cứu theo ý định.
Thông báo khi đóng web không tương đương Android; không bật một nút “nhắc
lịch” rồi giả báo thành công nếu chưa có nền tảng thực thi tương ứng.

## 4. Phạm vi triển khai và thứ tự ưu tiên

### P0 · Bản web có thể review và sử dụng

1. Bộ nhận diện đã chốt: nâu gỗ `#713D2C`, kem giấy `#F3E8D2`, đỏ son,
   xanh rêu, Be Vietnam Pro/Noto Serif; dùng lại SVG nét rõ và một nền giấy.
2. Trang chủ responsive: ngày Việt Nam thực tế, âm/dương, Nên/Nên tránh hiện
   trực tiếp, lối vào công cụ; desktop tận dụng khoảng rộng, mobile không tràn.
3. Lịch tháng/chọn ngày, chi tiết ngày, đổi lịch; kiểm tra tháng nhuận và mốc
   Tết; chuyển tháng không làm mất ngày đang chọn một cách bất ngờ.
4. Trang HTML riêng cho nội dung văn hóa và từng phẩm kinh; tìm kiếm, đọc,
   nguồn và điều hướng quay lại thư mục.
5. Chuyển các luồng tương tác hiện có sang web theo khả năng thực: lưu ngày,
   hồ sơ, đánh dấu/yêu thích, trợ lý cơ bản, chọn ngày và tuổi. Mục nào chưa
   hoàn tất không được trình bày là đã dùng được.
6. Cấu hình build `dist`, Netlify, sitemap/robots theo môi trường và tài liệu
   khởi chạy. Chưa mua tên miền, tạo tài khoản hay xuất bản công khai trong
   vòng này; chỉ chuẩn bị bản local và gói có thể triển khai.

### P1 · Cứng hóa trước phát hành

- Kiểm tra trình duyệt/máy thật, bàn phím ảo, video trên thiết bị; xử lý tải
  lỗi, từ chối lưu cục bộ, không có mạng và dữ liệu ngoài phạm vi.
- Sao lưu/khôi phục dữ liệu cá nhân nếu người dùng bắt đầu lưu nhiều; xác
  định rõ định dạng và xử lý dữ liệu nhập sai trước khi làm nhập dữ liệu.
- Kiểm tra quy trình cập nhật ngày/nội dung và phiên bản cache nếu bổ sung PWA.
- Chính sách quyền riêng tư, nguồn/giấy phép, thông tin đơn vị vận hành và
  cách liên hệ thật trước khi public. Không điền thông tin liên hệ giả.

### P2 · Mở rộng bằng nhu cầu đã đo

Thêm bài biên tập có tác giả/nguồn, bản tụng có quyền sử dụng, bộ quy tắc lịch
được thẩm định và bộ lọc chuyên biệt. Tài khoản, đồng bộ, AI local hay quảng
cáo chỉ xem xét khi giải quyết một nhu cầu đã quan sát; không tự đưa vào để
làm danh sách tính năng dài hơn.

## 5. Quy trình PM → Thiết kế → Code → Test → làm lại

| Vai | Sản phẩm bàn giao | Khi chưa đạt |
|---|---|---|
| PM | Phạm vi, hành trình, yêu cầu dữ liệu và tiêu chí chấp nhận | Sửa yêu cầu mơ hồ/mâu thuẫn, không để Code tự bịa dữ liệu |
| Thiết kế | Bố cục mobile/tablet/desktop, trạng thái rỗng/lỗi, đọc chữ lớn | Sửa đúng nhận diện và responsive trước khi đánh dấu đạt |
| Code | Chức năng thật, dữ liệu cùng nguồn, HTML đọc được, build tái lập | Sửa lỗi theo mô tả và tái hiện của Test |
| Test | Kịch bản, kết quả thực thi, lỗi có mức độ và cách tái hiện | Trả lại đúng vai phụ trách, kiểm tra lại bản sửa và luồng liên quan |

Một người/agent không tự tuyên bố thay cho kết quả kiểm tra chưa chạy. Dùng
trạng thái **Chưa kiểm tra / Không đạt / Đạt / Cần máy thật**. Tách yêu cầu
chưa có khỏi lỗi của yêu cầu đang làm. Lặp sửa–kiểm tra đến khi tất cả tiêu
chí của vòng được đáp ứng; không hứa một website không thể có lỗi hoặc tự
mở rộng vô hạn khi tiêu chí hiện tại đã đạt.

### Gate Thiết kế

- Kiểm tra ít nhất bề rộng 320, 390, 768, 1024 và 1440px; không cuộn ngang
  ngoài vùng cố ý như bảng. Không chỉ kéo giãn khung điện thoại trên desktop.
- 200% zoom/chữ lớn không che mất nút chính; bàn phím dùng được; focus rõ;
  màu không là dấu hiệu duy nhất để phân biệt Nên/Nên tránh hoặc ngày chọn.
- Nút chạm ưu tiên vùng ít nhất 44×44px; icon SVG giữ nét; không có nền/card
  mới sai nhận diện. Player YouTube giữ điều khiển/nhận diện bắt buộc.

### Gate Code và dữ liệu

- Build sạch từ lockfile, không nhúng khóa, không cần máy chủ/API AI trả phí.
- Đối chiếu các mốc Tết 1985, 2007, 2024–2026, 2030, 2053; tháng nhuận 2023;
  trước/sau Lập Đông 2026; từ chối ngày 31/2 và ngày ngoài dải.
- Đồng nhất dữ liệu giữa trang chủ, lịch, chi tiết và trợ lý. Dùng phép modulo
  không âm trong TypeScript, vì `%` của JS khác phép modulo dùng trong Dart.
- Ngày “hôm nay” lấy theo UTC+7, không tự dùng múi giờ người xem hoặc mốc
  ngày build tĩnh mãi mãi. Nếu SSG: cập nhật ngày trên client; HTML fallback
  phải ghi ngày rõ ràng. Tự động build hằng ngày chỉ cấu hình khi vận hành
  đã có tài khoản/lịch chạy, không quảng bá là đang hoạt động nếu chưa có.
- Văn bản bài đọc có sẵn trong HTML trả về, không buộc Google hoặc người dùng
  chờ toàn bộ ứng dụng JavaScript để lấy nội dung chính.

### Gate Test và phát hành

- Luồng chính: ngày hôm nay → chọn ngày → chi tiết → lưu ghi chú → tải lại;
  đổi lịch; tìm không dấu; mở phẩm kinh; hỏi tiếp trong trợ lý; cài đặt chữ.
- Thử lỗi/biên: năm âm trước Tết, tháng nhuận, tháng 28/29 ngày, 1900/2100,
  localStorage bị chặn hoặc dữ liệu hỏng, video không nhúng được, không mạng.
- Kiểm tra 404, liên kết, title/description, ngôn ngữ `vi`, canonical theo
  tên miền thật, nội dung HTML khi tắt JS, không có domain ví dụ trong sitemap.
- Không có lỗi nghiêm trọng chặn hành trình, sai ngày/nguồn hoặc mất dữ liệu
  đã lưu. Mọi ngoại lệ còn lại phải ghi rõ tác động, không giấu dưới nhãn Đạt.
- Mục tiêu hiệu năng ngoài thực tế: LCP ≤2,5s, INP ≤200ms, CLS ≤0,1 ở phân vị
  75. Trước public chỉ báo phép đo phòng lab; không gọi điểm Lighthouse local
  là Core Web Vitals người dùng thật. [Định nghĩa Web Vitals](https://web.dev/articles/vitals).

## 6. SEO và tiếp cận người dùng

Google không bảo đảm index hoặc vị trí đầu. Tối ưu kỹ thuật giúp công cụ tìm
kiếm hiểu trang, không thay thế ích lợi nội dung và mức cạnh tranh. Không cam
kết “top 1” hay một mốc thời gian lên hạng. [Google SEO Starter Guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide).

**Nhóm nội dung đề xuất**, chưa có bằng chứng volume/tỷ lệ chuyển đổi:

- Công cụ: “đổi ngày âm sang dương tháng nhuận”, “tra lịch Việt UTC+7”,
  “giờ hoàng đạo theo ngày”, “tra cứu tuổi sinh trước Tết”.
- Giải thích: “vì sao có tháng nhuận”, “12 trực nên làm nên tránh”,
  “tân gia và nhập trạch khác nhau”, “ngày hoàng đạo nghĩa là gì”.
- Đọc kinh: tên Kinh Pháp Cú, tên từng phẩm, chủ đề và xuất xứ bản dịch.
- Văn hóa: ý nghĩa các lễ đã có nguồn. Lời nguyện tự biên soạn phải mang nhãn
  đúng; không đổi tiêu đề thành “văn khấn cổ chuẩn nhất” chỉ để bắt từ khóa.

Mỗi nội dung cần trả lời một nhu cầu rõ, có liên kết sang công cụ liên quan,
tên người/đơn vị biên soạn thật, nguồn, ngày cập nhật thực tế. Trang công cụ
cần có phần hướng dẫn và phạm vi dữ liệu ngắn gọn, không nhồi từ khóa.

Ưu tiên URL bền vững, title riêng, heading đúng, liên kết HTML, alt cho ảnh có
nội dung, canonical và sitemap đúng miền. Chỉ thêm structured data khớp nội
dung thật đang hiển thị; không dựng đánh giá, lượt thích hay tác giả để lấy
rich result. Các tính năng cá nhân/hội thoại không phải nội dung cần index.

**Không sinh hàng chục nghìn trang ngày mỏng** để mong có nhiều kết quả tìm
kiếm. Giữ bộ đổi ngày trong công cụ; chỉ tạo trang lịch tháng/năm hay chủ đề
khi có giá trị độc lập, nội dung đủ và cơ chế cập nhật. Không mua backlink
spam hay xuất bản hàng loạt bài AI để thao túng thứ hạng. [Chính sách spam của Google](https://developers.google.com/search/docs/essentials/spam-policies).

### Kế hoạch tăng trưởng sau khi public

| Giai đoạn dự kiến | Việc làm | Bằng chứng cần thu |
|---|---|---|
| Trước public | Hoàn thành gate, chọn miền, kiểm tra nguồn và bản mobile | Báo cáo Test, bản build, URL/metadata chuẩn |
| Tuần đầu | Xác minh Search Console, gửi sitemap, kiểm tra URL quan trọng; giới thiệu qua các kênh người dùng tự quản lý | Index/crawl thực, lỗi, phản hồi người thật |
| 2–6 tuần | Sửa trang có impression nhưng ít click, bổ sung bài giải thích từ câu hỏi thực; kiểm tra mobile | Query, impression, CTR, trang đích, tác vụ hoàn tất |
| 6–12 tuần | Chọn cụm nội dung hữu ích để mở rộng, cải thiện liên kết nội bộ và tốc độ | Xu hướng organic, người quay lại, tỷ lệ dùng công cụ |

Các khoảng thời gian là nhịp review công việc, **không phải thời hạn Google
sẽ xếp hạng**. Chưa gán mục tiêu số lượt truy cập khi không có baseline.
Khi có dữ liệu, PM đặt mục tiêu tăng trưởng dựa trên tuần trước và chất
lượng người dùng, không chỉ số phiên. Mọi bài đăng ra cộng đồng/tài khoản
của người dùng cần chỉ dẫn riêng; kế hoạch này không tự gửi thông điệp ra ngoài.

## 7. Netlify, tên miền và bản xuất bản

“Netfix” trong trao đổi được hiểu là **Netlify**, nền tảng host website, không
phải Netflix. Astro static có thể deploy bằng build command `npm run build`
và publish directory `dist`; bản static thông thường không cần adapter server.
[Hướng dẫn Astro cho Netlify](https://docs.astro.build/en/guides/deploy/netlify/).

Chuẩn bị trong repo: lockfile, Node version được pin, `netlify.toml`, hướng
dẫn chạy/build, biến môi trường tên miền nếu cần, 404 và chính sách cache
phân biệt HTML/assets. Preview/local không được dùng tên miền ví dụ như
canonical sản xuất hay được ghi trong sitemap phát hành.

Sau khi người dùng có miền và tài khoản: tạo site từ repo/bản build, thêm
custom domain, cấu hình DNS theo giá trị Netlify trả về, chọn một miền chuẩn
giữa `www` và không `www`, xác minh HTTPS, cập nhật canonical/sitemap rồi mới
cho index. Có thể dùng miền mua ở nơi khác; không cần suy ra trước bản ghi
DNS khi chưa có cấu hình tài khoản thực. [Gắn miền của bạn](https://docs.netlify.com/manage/domains/configure-domains/bring-a-domain-to-netlify/).

Netlify có cấp HTTPS tự động theo cấu hình tên miền hợp lệ; vẫn cần kiểm tra
chứng chỉ và chuyển hướng sau triển khai. [HTTPS của Netlify](https://docs.netlify.com/manage/domains/secure-domains-with-https/https-ssl/).
Kiểm tra giới hạn gói/tài khoản thực khi triển khai; không hứa chi phí bằng 0
vô hạn hoặc bỏ qua quota băng thông/build.

## 8. Trạng thái PM của vòng hiện tại

- **Đạt:** định hướng web trước, bảo toàn Android, dữ liệu và giới hạn đã
  được rà soát; phạm vi và tiêu chí có thể kiểm tra đã xác định.
- **Chưa kiểm tra:** bản Code/Thiết kế web, kết quả responsive và luồng thực
  cần đối chiếu sản phẩm đang xây. Tài liệu này không thay cho báo cáo Test.
- **Chưa thực hiện:** deploy công khai, mua/gắn miền, Search Console, đo
  hiệu năng người dùng thật, quảng bá ngoài tài khoản kết nối.

Tiêu chí chốt một vòng: các chức năng được tuyên bố dùng được phải có bằng
chứng kiểm tra; công việc chưa hoàn tất phải được nêu rõ, không đổi tên
thành “đầy đủ nhất” hoặc “tốt hơn mọi ứng dụng khác”.
