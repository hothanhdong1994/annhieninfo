# BA/PM · Dữ liệu thật và mức hoàn thiện hiện tại

Audit độc lập từ repository ngày **12/11/2026**. Không thêm tính năng trong
lượt xác nhận này. Lỗi căn chỉnh cụm điều khiển lịch đang do Thiết kế/Code
xử lý riêng; kết luận dưới đây nói về dữ liệu và phạm vi chức năng.

## 1. Câu trả lời ngắn

**Đã có dữ liệu và thao tác thật, nhưng chưa thể gọi là đầy đủ tất cả chức
năng trong ý tưởng ban đầu hoặc một bộ lịch/tử vi chuyên sâu.** Có ba loại
cần nói rõ: dữ liệu thiên văn được tính, nội dung có nguồn/quyền, và phần
biên soạn hoặc quy ước văn hóa tham khảo. Không gom cả ba thành “dữ liệu
chính thức” hay “mọi kết quả đều đã được chứng thực”.

## 2. Ma trận dữ liệu và chức năng

| Mục | Audit thấy gì trong repo | Gọi đúng | Không nên gọi là |
|---|---|---|---|
| Âm/dương, can chi, tháng nhuận | 2.501 mốc tháng, Astronomy Engine 2.1.19, phạm vi 1900–2100; chuyển đổi và phép tính có thực | Dữ liệu thiên văn được tính có nguồn, lịch UTC+7 | Lịch do cơ quan nhà nước cung cấp hoặc bản sao mọi lịch lịch sử |
| Kinh Pháp Cú | JSON có 26 phẩm và **423 ID kệ riêng biệt**, giấy phép CC0 1.0; giữ nguồn/bản dịch | Toàn bộ Pháp Cú theo ấn bản đang dùng, đọc trực tiếp tại web | Toàn bộ kinh điển Phật giáo hoặc bảo đảm mở mới mọi trang khi mất mạng |
| Kinh đọc thêm | `extra-sutras.json`: **0 sách toàn văn bổ sung**, **10 liên kết** chính thức, mọi `availableOffline=false` | Danh mục đọc thêm tiếng Việt tại nguồn SuttaCentral | 10 kinh đã tải offline hoặc 10 bản dịch đều được xác minh CC0 |
| Văn hóa / văn khấn | 11 bài; 3 ID `khan-mung-mot`, `khan-ram`, `khan-tet` ghi rõ tự biên soạn | Nội dung đọc có nguồn và lời nguyện tự biên soạn có nhãn | Văn khấn cổ được khảo chứng hoặc văn bản nghi lễ chính thức |
| Nên / Nên tránh | 12 trực theo tháng tiết UTC+7, bảng việc theo một nguồn được dẫn | Một quy ước truyền thống có căn cứ và giới hạn | Bộ Ngọc Hạp đầy đủ hoặc trùng mọi lịch treo tường |
| Chọn ngày cho 5 mục đích | AN-PURPOSE-1 kết hợp tập trực riêng cho việc + bộ lọc chung, ngày sinh hai người khi cưới hỏi, cuối tuần | Có bộ lọc theo việc và nguồn; nhập trạch/động thổ cùng Trực Thành nên có thể trùng kết quả | Bộ Ngọc Hạp/tứ trụ đầy đủ hoặc bảo đảm kết quả thực tế |
| Tuổi / tử vi | Tra tuổi và lá số iztro 2.6.5: 12 cung, 14 chính tinh, phụ tinh, tứ hóa, đại/tiểu hạn; kiểm ngày âm VN đầu vào | An sao thật và thông tin các khoảng tuổi; từ chối tháng nhuận VN thư viện không biểu diễn được | Luận vận hạn/sự kiện cá nhân toàn diện hoặc kết luận tình cảm, tài lộc, sức khỏe |
| Offline/PWA | Chủ động tải khoảng 3,2 MiB nội dung nội bộ; SHA256, cache phiên bản, giữ bản cũ đến khi đủ bản mới; thử thật ngắt mạng | Pháp Cú, lịch, Tết, công cụ tính và mõ có thể mở lại sau tải đủ | Tự biến YouTube/nguồn kinh bên ngoài thành offline; bộ kinh/âm tụng Việt mới đầy đủ |
| Video | 3 YouTube ID tuyển chọn, player nguồn, yêu thích cục bộ | Danh sách video có thật và thao tác chọn/yêu thích thật | Kho video lớn, người xem/lượt thích/bình luận cộng đồng thật |
| Trợ lý | Bộ ý định gọi lịch/nội dung nội bộ, có ngữ cảnh cơ bản và hội thoại cục bộ | Trợ lý tra cứu nội bộ | AI tổng quát hiểu mọi câu hỏi, Qwen local hoặc tư vấn chuyên sâu |
| Dữ liệu người dùng | localStorage: hồ sơ, ngày/ghi chú, dấu trang, yêu thích, chat, tùy chỉnh; IndexedDB: bản thu tự thêm | Dữ liệu do chính người dùng nhập/lưu trên trình duyệt | Tài khoản, cộng đồng người dùng, đồng bộ nhiều thiết bị hoặc dữ liệu máy chủ |
| Ngày âm lặp | Ngày giỗ/sinh nhật âm hằng năm, mùng Một/rằm hằng tháng; chọn tháng nhuận và xử lý ngày 30; CRUD, JSON riêng, ICS một lần tới | Lịch cần nhớ cục bộ với quy tắc thật; 7/7 browser mục tiêu đạt | Tự thông báo khi đóng web, đồng bộ hay ICS tự lặp âm hằng năm |
| Âm tụng kinh | Có tiếng mõ mộc CC0 đóng gói, 3 bài tụng tiếng Việt Làng Mai nhúng YouTube, và nhập tệp cá nhân IndexedDB | Có nội dung mở nghe ngay; mõ tại web, bản tụng cần mạng | Bộ âm tụng Việt đầy đủ tải offline hoặc quyền phân phối lại bản thu Làng Mai |
| SEO / phát hành | HTML và cấu hình Netlify có; local review, chưa public | Nền kỹ thuật có thể đem triển khai sau review | Đã lên Google, có khách thật/traffic hoặc bảo đảm top 1 |

Nguồn đối chiếu: `src/data/*.json`, `src/lib/calendar.ts`,
`src/lib/assistant.ts`, `src/lib/store.ts`, các trang công cụ, metadata giấy
phép và `docs/sourcing-research.md`. Con số đoạn HTML không được dùng thay
cho số bài kệ. Trạng thái 10 liên kết không được cộng thành sách toàn văn.

## 3. Đề xuất BA từ nhu cầu người dùng

| Ưu tiên | Tính năng / cải thiện | Trạng thái | Lý do |
|---|---|---|---|
| Đã chủ động đưa vào vòng hiện tại | Lưu ghi chú ngày, nhóm Sắp tới/Đã qua, tải .ics, sao lưu/khôi phục JSON | **Đã làm**, có browser retest trong BA_ACCEPTANCE.md | Giúp người dùng ghi nhớ và giữ dữ liệu của mình, không cần đăng ký |
| Đã bổ sung sau audit | Lặp ngày giỗ/sinh nhật âm lịch và mùng Một/rằm | **Đã làm** trong Cá nhân: quy tắc nhuận/ngày 30, lần tới, sửa/xóa, JSON riêng, ICS một lần tới; có unit/browser test | Phù hợp lịch Việt và nhu cầu gia đình; không tự đoán tháng nhuận |
| Tiếp theo 2 | Bổ sung kinh toàn văn và bản tụng có quyền phân phối đã xác minh | **Chưa đầy đủ**; hiện Pháp Cú + 10 đường đọc thêm, âm thanh tự nhập | Đúng mong muốn đọc/nghe kinh nhiều hơn; cần quyền cho bản dịch và bản thu riêng, không tự viết kinh để lấp thiếu |
| Đã bổ sung sau audit | Chép/chia sẻ liên kết **đúng bài kệ**, kèm phẩm và bản dịch | **Đã làm**, chọn kệ trong reader; native share/clipboard và liên kết để chép khi quyền bị chặn. QA đã kiểm tra | Người dùng gửi được đoạn đang đọc cho người thân mà vẫn giữ nguồn/ngữ cảnh |
| Đã bổ sung | Tiêu chí lọc theo từng việc như cưới hỏi, động thổ | **Đã làm AN-PURPOSE-1**, có unit/browser kiểm chứng khác biệt có căn cứ; không bịa khác biệt ở hai việc cùng tập trực | Tên việc ảnh hưởng kết quả thật; ghi rõ giới hạn trường phái |

Không ưu tiên thêm đăng nhập, diễn đàn, bảng hạng, AI nặng hoặc hệ thống
máy chủ chỉ để trông nhiều chức năng. Các đề xuất trên tận dụng dữ liệu và
hành trình đang có; không phải cam kết rằng tất cả đã được triển khai.

## 4. Có thể chốt ở mức nào?

Có thể nói: **“Bản web đã có các chức năng cốt lõi dùng thật để review, dữ
liệu có nguồn và giới hạn được công khai.”** Các hành trình đã kiểm được ghi
cụ thể trong BA_ACCEPTANCE.md và QA_REVIEW.md.

Chưa thể nói: **“Đã đầy đủ mọi tính năng / toàn bộ kinh và âm tụng / tử vi
chuyên sâu / chạy offline hoàn toàn / đã có người dùng thật / SEO lên top.”**
Những việc đó cần dữ liệu, quyền, triển khai hoặc phép đo tương ứng. Hoàn
thiện căn chỉnh UI hiện tại không tự biến các mục còn thiếu thành đã xong.
