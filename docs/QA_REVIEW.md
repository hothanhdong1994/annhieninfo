# AN NHIÊN — final approved-design release, 13 November 2026

Live: https://annhien.info.vn/ . Existing authenticated Netlify project retained.
Final deployment: `6af6d61d13a54e9628686c85`.

## Appearance and scope

The approved three-screen board is the design reference. The final interface
uses Be Vietnam Pro throughout, with four real font files at 400/500/600/700;
no serif mixing, negative tracking or fabricated bold. Source cmap and actual
Chrome glyph rendering were checked for Vietnamese. Decorative lotus/incense,
yellow-mai thumbnail, book rows and active navigation match the reference art
direction. Other pages share the same typography, surfaces and controls.

Actual three-screen render: `artifacts/approved-design-actual-review.png`.
Reference: `artifacts/an-nhien-design-v2-board.png`.
Generated art, saved paths and prompts: `source-assets/design/generated-v2-prompts.md`.

Mobile navigation exposes Calendar, Buddhist reading and Prayers directly;
More opens the other tools. Culture is temporarily removed from primary
navigation/home promotion; Astrology replaces its menu. Existing routes remain.

Astrology has a year-only overview, optional gender, then optional full
date/time natal chart. Missing input is never invented. Twelve palace and
fourteen star explanations cite the official iztro documentation.

Prayer library has 13 entries and accent-insensitive filters. Four new authored
guides include preparations, family/regional scope notes and fill/print. Their
authored status is explicit; these are not falsely labelled ancient texts.

A Di Đà and Phổ Môn community translations preserve pinned source revisions
and CC BY-SA 4.0 attribution. A Kevin Luce field recording (CC BY 4.0) can be
downloaded explicitly to the device; it is not presented as an identified
complete named liturgy. The large recording is excluded from the core PWA.

## Verification and audit trail

- Unit/data checks: 56 passed. Astro check: zero errors, warnings or hints.
- Whole-project UI run: 165 passed; one assertion used lowercase text against
  a newly capitalized label. Corrected the assertion to case-insensitive and
  reran successfully. One package-only test skipped there and run separately.
- Fresh portable ZIP extraction/browser check passed; raw ZIP paths and every
  referenced HTML/CSS resource validated.
- Production SEO gate: 97 indexable URLs, canonical/schema/private noindex pass.
- Public checks exposed lazy-module readiness races in the year form and audio
  buttons. They were fixed in the product, not hidden by waits in the tests.
  Initial SSR controls now remain disabled until their handlers are attached.
  Delayed-module regression cases verify typed data survives Enter and download
  buttons cannot act before the audio module is ready. The final local targeted
  gate passed 28 cases after these changes.
- Final public gate logs: `artifacts/approved-live-final.log` and
  `artifacts/approved-live-final-offline.log`; final outcomes appended below.

## Final public outcome

**30/30 public browser cases passed** on https://annhien.info.vn/ (1.8 minutes)
for the final deployment above, including exact Be Vietnam Pro family and
PostScript glyph checks, mobile/desktop/doubled-text layouts, year-only and
full-chart astrology, prayers, source-preserving readers, downloads and delayed
module controls. **1/1 real public offline case passed**: complete download,
network disconnected, readers/calendar/Tết/calculations/mõ work, and cache
deletion preserves personal data. Earlier public failures are retained as
the audit trail; their readiness defects were fixed and retested successfully.

Core offline package is about 4.58 MiB. Art derivatives total 90,222 bytes;
the optional field recording is 10,283,893 bytes. No AI model/API/account added.
Physical Android testing remains distinct from browser viewport testing.


---

Historical QA reports follow.

# Vietnamese typography revision — 13 November 2026

The previous release used Roboto for body text and Noto Serif for headings.
Both contained Vietnamese glyphs, but the user found the overall typography
and accents difficult to read. This revision uses one Noto Sans family for
all interface text, headings, brand text, calendar numerals and printed prayers.

- Official Google Fonts source and SHA-256: `source-assets/fonts/NotoSans-source.json`.
- OFL license copied alongside the web font. No remote font service required.
- Full original 3,094-character cmap preserved, including every U+1EA0–U+1EF9
  Vietnamese character. Width fixed at 100; variable weight range 400–700.
- Self-hosted WOFF2: 342,400 bytes; preload in the shared document head.
- Body 16px / 1.75; reading prose 16px or larger / 1.85; headings 600/700.
- Negative letter spacing removed throughout; eyebrow uppercase transformation
  removed and small mobile feature captions increased for readability.
- Form controls inherit the same family; Vietnamese text checked through actual
  Chrome glyph rendering at weights 400, 500, 600 and 700, not merely CSS names.
- Previous font assets remain as historical files but have no active font-face.

## Verified release

Production deploy: `6af6bf3c7f9b1cef571e2f21` on the existing annhieninfo project.
Local regression: **47/47 passed** (font, forms, prayers, page flow, search).
Public regression on https://annhieninfo.netlify.app/: **30/30 passed** (1 minute).
Chrome CDP verified Vietnamese glyphs use downloaded Noto Sans at all four
weights without fallback. Public computed styles also verified body, brand,
H1/H2, calendar numbers and quotes. Doubled text at 320px/390px, form alignment
and prayer fill/print flows passed. Astro check: zero errors, warnings or hints.
Portable archive path/reference check passed.

Public screenshot: `artifacts/public-noto-sans-home-1440.png`.
Mobile visual review: `artifacts/design-noto-sans-home390.png`, plus culture
and prayer screenshots. Historical Roboto/Serif checks describe earlier builds.


---

﻿# QA review · AN NHIÊN Web

Trạng thái hiện tại: **ĐẠT CỔNG REVIEW LOCAL**. Các lỗi chặn đã được trả về Code, sửa và kiểm tra lại. Bản này đủ điều kiện cho người dùng review trước production; chưa công bố là đã kiểm chứng vận hành production hay xếp hạng tìm kiếm.

## Gate dữ liệu và logic

- Tết Việt: 21/01/1985, 17/02/2007, 10/02/2024, 29/01/2025, 17/02/2026, 02/02/2030, 18/02/2053 phải là 1/1 năm âm tương ứng.
- Ngày trước Tết vẫn thuộc năm âm trước; tuổi phải dùng năm âm của ngày sinh.
- 22/03/2023 là 1/2 nhuận; 20/02/2023 là 1/2 thường. Hai tháng không được đồng nhất.
- Mỗi ngày 1900–2100 chuyển đổi hai chiều trở về đúng ngày. Từ chối 31/2, ngày âm 31, tháng nhuận không tồn tại, ngày ngoài phạm vi.
- Can chi mốc 10/02/2024 = Giáp Thìn; mã TypeScript phải chuẩn hóa modulo khi đối số âm.
- Bảng nên/tránh dùng tháng tiết UTC+7. 06/11 và 07/11/2026 đều trực Khai, nhưng chi tháng tiết chuyển Tuất sang Hợi. Ngày 11/11/2026 trực Mãn, 12/11 trực Bình.
- Không đưa một việc đồng thời vào hai danh sách; mục thiếu dữ liệu không tự được xem là tốt.

## Gate trải nghiệm responsive

- 320, 390, 768, 1440 px: không cuộn ngang toàn trang, không chữ/nút bị cắt, vùng đọc nội dung có giới hạn chiều dài phù hợp.
- Desktop phải sử dụng bề rộng thực, không đóng khung điện thoại 430 px. Mobile có điều hướng chạm rõ ràng.
- Nên / Nên tránh xuất hiện sẵn trên Trang chủ; chuyển ngày phải đổi dữ liệu ngày.
- Lịch: chuyển tháng, chọn ngày, về hôm nay, kiểm tra biên năm và tháng 28/29/30/31 ngày.
- Đổi âm dương: hiển thị lỗi dễ hiểu, không âm thầm nắn ngày sai.
- Ngày đã lưu, hồ sơ, yêu thích và lịch sử phải tồn tại sau reload; không dựng dữ liệu người dùng mẫu.
- Nhập liệu có label; dùng bàn phím để tới nút và kích hoạt được. Focus nhìn thấy, có skip link, không bị thanh điều hướng che nội dung.
- Font lớn và reduced motion không phá luồng sử dụng.

## Gate nội dung, HTML và SEO kỹ thuật

- Mỗi URL nội dung trả về HTTP thành công, title/description riêng, một H1 có nghĩa, nội dung chính có trong HTML khi tắt JavaScript.
- Canonical và sitemap dùng domain đã cấu hình; không xuất placeholder thành canonical public.
- Nguồn/biên soạn hiển thị; lời nguyện tự biên soạn không gán là bản kinh khảo chứng.
- Không hứa top 1, lượng truy cập hay index khi chưa có bằng chứng từ Search Console.
- Không tạo hàng chục nghìn trang ngày mỏng chỉ để phủ từ khóa.
- Nội dung cá nhân trong localStorage không được đưa vào HTML xây sẵn, schema hoặc sitemap.

## Gate tính năng đặc thù web

- YouTube cần mạng, chỉ dùng nhúng chính thức; không tự tải video. Không cho nhiều player phát cùng lúc.
- Âm thanh do người dùng chọn có thể bị trình duyệt yêu cầu chọn lại khi mở phiên mới; không hứa lưu lâu dài nếu chỉ giữ object URL.
- Nhắc lịch ngoài website không được mô tả như Android nếu chưa có cơ chế browser hỗ trợ.
- Offline chỉ được công bố theo những URL/tài nguyên đã cache và đã kiểm tra; không coi static hosting đồng nghĩa PWA offline.

## Bằng chứng kiểm thử cuối · 12/11/2026

- **Astro check: 0 lỗi, 0 cảnh báo, 0 hint**, kiểm tra độc lập sau thay đổi cuối, 38 tệp. Log `tests/final-check.log`.
- **Unit: 16/16 PASS** bằng Node 24.22.3 + tsx. Gồm 73.414 ngày chuyển đổi hai chiều 1900–2100; Tết Việt khác múi giờ, tháng nhuận, lễ không lặp ở tháng nhuận, đầu vào sai, biên tháng tiết; schema backup, dedup, giới hạn dữ liệu; 26 phẩm và đủ 423 bài kệ; 10 bản tham khảo ngoài website chưa được gán quyền offline.
- **Browser: 26/26 PASS**, lượt chạy kết hợp, Chrome hệ thống, 21,1 giây. Sau bản sửa cuối 17:01, chạy thêm **6/6 targeted regression PASS**, gồm 3 ca mới về URL tháng SSG và 3 ca HTML/SEO/bàn phím hiện hữu, 5,3 giây. Log `tests/final-browser-run.log` và `tests/month-route-regression.log`; cấu hình `tests/playwright.config.ts`. Bộ test hiện có 29 ca browser; không tuyên bố đã chạy lại toàn bộ 29 ca trong một lượt sau sửa cuối.
- **Audit liên kết: 87 trang HTML, 2.314 href nội bộ được kiểm tra, 0 đường dẫn thiếu**. Script `tests/audit-links.mjs`.
- Preview đã kiểm tra: `http://127.0.0.1:8888/`.

Browser đã kiểm tra:

- 10 URL chính có nội dung HTML khi JavaScript tắt, title riêng, một H1, description.
- 320/390/768/1440px không cuộn ngang ở Trang chủ/Lịch; toàn bộ công cụ chính không cuộn ngang ở 320px. Desktop dùng chiều rộng thật.
- 200% cỡ chữ ở 320px: Trang chủ, Lịch, Đổi âm dương và Cá nhân vẫn trong viewport.
- Xem ảnh Trang chủ 320px và 1440px: bố cục thích ứng, giữ màu nâu/kem/icon, hai dòng nên/tránh hiển thị trực tiếp.
- Chọn ngày đổi lịch, tháng, can chi, ngày lễ và việc nên/tránh đồng bộ. Converter Tết và tháng nhuận; planner có ngày thực và từ chối khoảng quá dài.
- Reload sau chuyển tháng giữ đúng ngày; biên năm 1900/2100 được chặn.
- Clock trình duyệt khác ngày build: Lịch tự dùng hôm nay UTC+7; URL query ngày hợp lệ vẫn giữ lựa chọn.
- Hồ sơ, cài đặt, ngày, ghi chú và hội thoại tồn tại qua reload.
- localStorage bị chặn: không báo lưu hồ sơ thành công; nội dung kinh vẫn đọc được, không page error.
- Favorite không tạo lại iframe đang chạy. Test dùng iframe double để kiểm tra lifecycle, **không xác minh phát YouTube thật**.
- Tệp WAV 2 giây do test tự tạo được lưu IndexedDB, tồn tại sau reload, duration/speed/loop/xóa hoạt động. Tệp test không phải nội dung tụng kinh và không được đóng gói vào sản phẩm.
- Tìm kinh không dấu, dấu trang và đọc tiếp. Kệ 1 có đủ 6 dòng từ nguồn.
- Từ khóa không dấu “chuyen phap luan” tìm đúng tham khảo SN56.11; giữ liên kết nguồn, nhãn cần mạng, ẩn ở bộ lọc chỉ phẩm đã đánh dấu.
- Export JSON, import có xác nhận; schema sai không ghi đè hồ sơ.

## Vòng sửa lỗi đã hoàn tất

| Lỗi phát hiện | Bằng chứng/kiểm tra lại | Trạng thái |
|---|---|---|
| Lịch không query giữ ngày build thay vì hôm nay | Browser clock 10/01/2027 | Đã sửa, regression PASS |
| Reader đọc localStorage không bắt lỗi | Chặn Storage trong browser | Đã sửa, regression PASS |
| Favorite gọi render làm tạo lại player | Kiểm tra iframe node còn kết nối | Đã sửa, regression PASS |
| Chuyển tháng đổi UI nhưng URL giữ ngày cũ, reload sai ngày | Lượt tái hiện FAIL nhận 31/01 thay vì 28/02; kiểm tra lại trong combined suite | Đã sửa, regression PASS |
| URL tháng SSG giữ H1/nội dung tháng cũ sau khi chọn sang tháng khác | `/lich-viet/2026/11/` sang tháng 12 và query khác tháng đều chuyển sang lịch tương tác đúng ngày; SSR tắt JS giữ đúng tháng gốc | Đã sửa, 3 regression mới PASS |
| Production robots Disallow khiến Google không đọc noindex | Review mã robots mới: public Allow/, giữ noindex trên trang riêng | Đã sửa; cần kiểm tra domain thực khi phát hành |

Theo [Google Search Central](https://developers.google.com/search/docs/crawling-indexing/block-indexing), trang dùng noindex cần được phép crawl để quy tắc có hiệu lực. Preview local không có domain vẫn Disallow toàn bộ là chủ ý. Canonical/sitemap domain thật chỉ hình thành khi cấu hình PUBLIC_SITE_URL.

Quan sát bổ sung do Code cung cấp: `artifacts/live-youtube.log` và ảnh tương ứng ghi nhận 1 iframe YouTube thật tải được trên Chrome desktop, có nội dung phụ đề sau khoảng 10 giây. QA đã đọc log; không suy ra âm thanh, điện thoại hoặc mọi video đều hoạt động từ quan sát này.

## Giới hạn bằng chứng còn lại

Chưa kiểm chứng thứ hạng/index Google, Search Console, Core Web Vitals người dùng thật, Netlify/domain/HTTPS live, phát YouTube thật trên thiết bị/trình duyệt di động và hành vi nghe nền trên iOS/Android. Chưa có tên miền production do người dùng cung cấp. Không được chuyển trạng thái “đạt review local” thành lời hứa top 1 hoặc “đã đầy đủ mọi trường hợp”.

Lệnh chạy lại:

```powershell
npm run check
npm test
npm run build
# Khởi động preview cổng 8888 trước khi chạy browser suite:
npm run test:e2e
node tests/audit-links.mjs
```


## Kiểm tra bổ sung: căn chỉnh ô ngày và nút · 12/11/2026

Yêu cầu phát sinh từ ảnh người dùng ở 1183px. Design đã tái hiện ô ngày và hai nút lệch mép dưới khoảng 18,39px trước sửa. Code thêm container dùng chung và chú thích ngày tiếng Việt ngoài hàng điều khiển; Design chỉnh CSS riêng cho nhóm này.

**QA sau rebuild: 21/21 PASS** trong `tests/calendar-controls.spec.ts`, 16,5 giây; log `tests/calendar-controls-run.log`.

- Hai route: `/lich-viet/` và trang tháng SSG `/lich-viet/2026/11/`.
- Ma trận 320, 390, 768, **1183**, 1440px × cỡ chữ 100%/200%: không cuộn ngang, control nằm trong viewport và cao tối thiểu 44px.
- Control cùng hàng có sai khác chiều cao, mép trên và mép dưới không quá **1px**. Riêng 1183px/100% buộc cả ô ngày, Về hôm nay và Đổi âm–dương cùng hàng với chênh mép dưới không quá 2px: đạt.
- Chú thích ngày nằm ngoài container của hàng điều khiển; input liên kết bằng `aria-describedby`.
- Browser locale **en-US** vẫn đọc được chú thích tiếng Việt khớp giá trị ISO; đổi sang Tết 17/02/2026 cập nhật chú thích **17/2/2026** và mùng Một trên cả hai route.
- QA đã xem hai ảnh 1183px trong `tests/browser-results`: ô ngày và hai nút thẳng hàng, nhãn/chú thích rõ ràng.

Đây là lượt kiểm tra có mục tiêu cho thay đổi điều khiển ngày, không tuyên bố đã chạy lại toàn bộ các suite audio/backup ở cùng lượt. Không còn lỗi chặn đã biết liên quan yêu cầu căn chỉnh này.

### Kiểm thử âm thanh có sẵn và chia sẻ bài kệ

Kết quả độc lập: **14/14 PASS**, log `tests/ready-audio-share-run.log`. Đã phát hiện audio native vượt 7px ở viewport 320px; sửa kích thước intrinsic rồi chạy lại thành công. Xác nhận MP3 thật giải mã được, có duration và currentTime tăng; điều khiển lặp/tốc độ/tạm dừng; phát khi lưu trữ cá nhân bị chặn; chuyển bản thu/YouTube chỉ giữ một player; pagehide dừng; hẹn tắt 15 phút bằng browser clock; không tràn ngang 320/390px với cỡ chữ 100/200%.

Chia sẻ bài kệ: URL trỏ đúng dòng đầu của kệ được chọn; native share, clipboard, clipboard bị từ chối và hủy chia sẻ đều có kết quả phù hợp; mở lại liên kết giữ lựa chọn kệ; panel vừa 320px ở cỡ chữ 100/200%. Ảnh review: `artifacts/qa-ready-audio-390.png`, `artifacts/qa-ready-audio-1440.png`, `artifacts/qa-verse-share-320.png`.

Giới hạn: kiểm thử vòng đời YouTube dùng iframe response giả lập; kiểm thử MP3 thực trên Chrome desktop không xác nhận loa thiết bị, Android hoặc phát nền. Root đã xem ảnh audio390/reader320 và xác nhận visual pass.

### Cổng tích hợp cuối: ngày âm lặp và toàn bộ trình duyệt

**71/71 browser tests PASS** trên bản build tích hợp 19:40:24, khoảng 1,1 phút; log `tests/final-integrated-browser-run.log`. Kết quả này chạy chung các suite lịch, nội dung/SEO HTML không JavaScript, responsive, hồ sơ/sao lưu, trợ lý, video lifecycle, reader, audio, chia sẻ kệ và ngày âm lặp; thay thế các số lượng browser từng phần phía trên cho bản tích hợp hiện tại.

Riêng ngày âm lặp **7/7 PASS** (`tests/recurring-run.log`): thêm hai chuỗi cùng ngày, sửa/xóa đúng chuỗi và reload; preset mùng Một/rằm chỉ lưu khi xác nhận; lưu rõ annual/monthly, tháng nhuận và ngày 30; xuất/khôi phục JSON và từ chối dữ liệu sai không ghi đè; ICS có ngày dương lần tới và không có RRULE năm dương; lưu trữ bị chặn không báo thành công; editor/thẻ không tràn ở 320/390px với cỡ chữ 100/200%. Ảnh review `artifacts/qa-recurring-390.png`; root xác nhận bố cục tốt. Thuật toán tháng nhuận/ngày thiếu được kiểm tra riêng trong unit suite của module.

### Module Tết — kiểm thử độc lập

**10/10 browser tests PASS**, log `tests/tet-run.log`; **1/1 data test PASS** (`tests/tet-data.test.ts`). Hub và sáu guide có nội dung SSR đọc không cần JavaScript, tiêu đề riêng, description, một H1, nguồn và bài khấn ghi rõ tự biên soạn. Checklist lưu riêng mỗi bài, reload/reset có xác nhận; chặn ghi rollback; chặn đọc hoặc dữ liệu sai không ghi đè và không báo lưu giả. Cá nhân hóa hiển thị markup như văn bản, không thực thi XSS, không lưu tên/địa chỉ vào storage hoặc URL và xóa khi tải lại. Hai chế độ in chỉ hiện đúng vùng, trắng đen/A4, dọn clone sau afterprint. Không tràn ở 320/390px với chữ 100/200%.

Chrome đã xuất PDF thực để review: `artifacts/qa-tet-prayer.pdf`, `artifacts/qa-tet-offerings.pdf`. Đây là xác nhận tạo được tài liệu, chưa khẳng định kết quả in trên mọi máy in. Production canonical/sitemap được kiểm tra riêng trên bản cấu hình tên miền; local preview không đại diện việc đã triển khai.

### Cổng tích hợp Tết v2 — bản build 13/11/2026 11:31:34

**81/81 browser tests PASS** trong khoảng 1,1 phút, log `tests/final-tet-v2-browser-run.log`. Đây là lần chạy chung 71 kiểm thử trước và 10 kiểm thử Tết trên cùng bản tích hợp: dữ liệu mâm cúng cụ thể 46 mục, bài khấn rút gọn, liên kết trang chủ và dynamic import ứng dụng đều đã nằm trong bản chạy. Data test Tết v2 **1/1 PASS**, log `tests/tet-data-v2-run.log`.

Design báo cổng PDF v2 đạt: sáu bài khấn xuất thực đều một trang, không trang trắng sau sửa chiều cao body khi in; các file `artifacts/design-tet-{id}.pdf` là bản v2. PDF hai trang cũ trước sửa không dùng làm kết quả cuối. QA browser xác nhận chọn đúng vùng in, CSS trắng đen/A4 và dọn tài liệu sau in; kết quả số trang/visual do Design kiểm tra độc lập.

### Điều tra thiết bị Android (13/11/2026)

Chưa có kiểm thử trên Android vật lý hoặc giả lập. `adb devices -l` không có thiết bị; SDK ban đầu không có emulator/AVD. Đã cài emulator binary để kiểm tra điều kiện chạy, nhưng `emulator -accel-check` trả mã 6: “Android Emulator hypervisor driver is not installed on this machine”; danh sách AVD trống. WMI báo CPU Ryzen 5 5500, VirtualizationFirmwareEnabled=False, HypervisorPresent=False, RAM16GB. Chưa cài system image lớn vì host chưa có tăng tốc. Không thay đổi BIOS, driver hoặc khởi động lại máy.

Bằng chứng: `tests/android-emulator-install.log`, `tests/android-acceleration.log`, `tests/android-avds.log`. Kiểm thử Chrome desktop với viewport điện thoại không được xem là đã kiểm thử Android. Release gate thiết bị Android tiếp tục chưa xác nhận.

### Cổng review web mới nhất — bản 13/11/2026, build 12:10:42 và SW sửa HTTP 404

**94/94 browser tests PASS**, khoảng 1,3 phút; bằng chứng `tests/final-release-browser-run.log`. Chạy chung toàn bộ kiểm thử cũ và mới trên cùng bản code cuối. Một assertion cũ kỳ vọng ngày 2/11 từ bộ lọc chung được cập nhật sang 6/11 phù hợp bộ trực khai trương mới; không sửa sản phẩm để giữ kỳ vọng cũ.

Phần mới đã xác nhận:

- Lá số tính thực có 12 cung duy nhất, đủ 14 chính tinh; ghi nhớ phải chọn, quên xóa hồ sơ; lưu bị chặn vẫn tính nhưng báo chưa lưu; dữ liệu hỏng giữ nguyên nếu chưa đồng ý thay; responsive 320/390px với chữ 200%.
- Năm mục đích ngày tốt trả tập ngày theo quy tắc riêng. Nhập trạch/động thổ trùng khi cùng nguồn, không tạo khác biệt giả; ngày sinh người thứ hai chỉ dùng cưới hỏi; bộ lọc cuối tuần trả đúng ngày thứ Bảy/Chủ nhật. Trợ lý và trang chọn ngày có cùng số kết quả cho cùng mục đích/khoảng ngày.
- Tải offline thực toàn bộ bản hiện tại, ngắt mạng bằng browser context, mở các trang/chunk chưa truy cập: Pháp Cú, lịch Tết 2027, cá nhân hóa bài khấn, tính lá số, chọn ngày và phát MP3 mõ (currentTime tăng). Tải lại bản đã đủ khi mất mạng là no-op; xóa cache giữ localStorage và IndexedDB chứa Blob cá nhân.
- Payload HTTP200 sai bị từ chối theo hash; cập nhật SW B thất bại giữ cache A hoàn chỉnh, phục vụ trang và asset hash cũ, bỏ qua dữ liệu B chưa hoàn chỉnh. SW giữ nguyên HTTP404 thực khi online.

**Gate web local đạt; chưa xác nhận phát hành Android hoặc toàn bộ nội dung mong muốn.** Chưa có thiết bị Android và host chưa chạy được emulator tăng tốc như bằng chứng phía trên. `offline-sutras.json` có books/audio mới rỗng, ghi rõ chưa xác minh đủ quyền đóng gói; các liên kết kinh và tụng bên ngoài cần Internet. Cache website không đồng nghĩa đã có thêm toàn bộ kinh Việt/bản tụng offline. Không có bằng chứng SEO top1, triển khai production, thông báo nền hoặc kiểm thử máy in/Android thật từ bộ kiểm thử này.

### Cổng tích hợp tìm kiếm và việc sắp tới — build 13/11/2026 12:23:19

**108/108 browser tests PASS**, khoảng 1,6 phút; log `tests/final-search-upcoming-browser-run.log`. Bộ mới riêng **14/14 PASS** (`tests/search-upcoming-run.log`), chạy cùng toàn bộ 94 kiểm thử trước trong lần cuối. Phát hiện thật: icon tìm kiếm header vượt 10px ở 320px/chữ200%; đã sửa header xuống dòng tự nhiên và xác nhận lại trên 10 trang chính, không cắt nội dung hay giảm cỡ chữ.

Tìm kiếm: có/không dấu cho cùng kết quả, lọc đúng nhóm, submit/reload/back giữ URL, kệ 423 có đủ đoạn trích và anchor đúng, nguồn kinh bên ngoài ghi cần mạng; văn bản nhập không tạo HTML/XSS. Shortcut `/` mở tìm kiếm nhưng không chặn gõ trong input. Sau tải offline thật, ngắt mạng vẫn tìm được Tết và mở bài kết quả.

Việc sắp tới dùng dữ liệu lưu thực: hôm nay được tính, quá khứ/ngoài60ngày bị loại, chuỗi âm và ngày lưu trùng ngày vẫn là hai mục, thứ tự đúng và hiển thị tối đa3 với tổng số rõ ràng. Tài khoản trống không có sự kiện mẫu giả; storage event cập nhật; dữ liệu hỏng báo không đọc được và giữ raw. Thẻ giữ nội dung như văn bản, vừa320/390px với chữ200%.

Gate này tiếp tục chỉ xác nhận bản web local. Các giới hạn Android vật lý, toàn văn/bản tụng offline có đủ quyền, production/domain/SEO và Netlify auth vẫn giữ nguyên; kiểm thử không triển khai website hay vượt qua đăng nhập.

### Sự cố gói triển khai Netlify và cổng kiểm tra ZIP

Kiểm tra chỉ đọc trên `https://annhieninfo.netlify.app/`: HTML gốc200 nhưng `/assets/icons/lotus.svg`, CSS `/_astro/Layout.ChEYglwb.css` và `/tet/` trả404. Đây là lỗi gói triển khai/quy trình đóng gói do chúng tôi cung cấp; không quy lỗi thao tác của người dùng. Root xác định ZIP Windows trước đó chứa đường dẫn backslash không tương thích môi trường triển khai và thay bằng ZIP portable dùng `/`.

Cổng mới `tests/packaging.test.ts` xác nhận ZIP cuối có tên file ASCII, không backslash/traversal/duplicate, CRC hợp lệ, đủ route lồng và tất cả tài nguyên nội bộ HTML/CSS tham chiếu. Test cố ý dùng ZIP lỗi `assets\\icon.svg` bị từ chối (log `tests/packaging-invalid-run.log`); ZIP sửa đạt1/1.

Đã giải nén mới ZIP sửa vào thư mục kiểm thử riêng và phục vụ bằng HTTP port8892, không dùng `dist` gốc. `tests/package-deploy.spec.ts` đạt1/1: home/lịch/Tết/tìm kiếm trả200, CSS và font được tải, nền đã áp theme, không tài nguyên nội bộ404, tìm kiếm hoạt động. Log `tests/package-deploy-run.log`. Kết quả xác nhận gói sửa dùng được khi giải nén; chưa chứng minh site live đã được người dùng triển khai lại.

### Đính chính kiểm tra ZIP trên Windows

Kết luận “zero backslash” ở mục trên là sai do Python `zipfile.namelist()`/`ZipInfo.filename` tự chuẩn hóa đường dẫn khi chạy Windows. Kiểm tra `ZipInfo.orig_filename` giữ tên gốc xác nhận ZIP hiện tại có144/152 entry chứa backslash; kết quả .NET của root là đúng. Validator đã sửa dùng orig_filename và từ chối gói đó: `tests/packaging-raw-invalid-run.log`. Tôi đã báo lỗi kiểm tra này rõ cho root.

Chạy browser trên bản giải nén Windows chỉ chứng minh bản Windows đã chuẩn hóa hoạt động; không được xem là bằng chứng ZIP portable/Linux. Cổng đóng gói vẫn chưa đạt cho đến khi root tạo ZIP tên gốc dùng `/` rồi chạy lại kiểm tra raw archive và bản giải nén mới. Các 404 live quan sát được là bằng chứng tài nguyên thiếu trên site tại thời điểm kiểm tra, chưa chứng minh độc lập thao tác upload cụ thể của người dùng.

### Cổng sửa toàn bộ lỗi hiện tại và gói triển khai cuối

Bản source 13:35:57: **118 browser tests PASS, 1 case gói triển khai chủ động bỏ qua** vì cần server giải nén riêng; log `tests/final-all-fixes-browser-run.log`. Gồm 8 regression khoảng trống (cùng bộ test xác nhận bản cũ8/8FAIL → bản mới8/8PASS), cùng hai regression kệ423 trong trợ lý và câu trích trang chủ, không lẫn dòng kết/blank.

Gói cuối `review/AN-NHIEN-Netlify-FIX.zip`, tạo13:38:23, **validator raw ZIP1/1 PASS** (`tests/packaging-fixed-final-run.log`). Kiểm tra `orig_filename` trực tiếp thay vì tên đã chuẩn hóa Windows; không còn tên gốc backslash. Bản gói cũ PowerShell bị validator từ chối thật (`tests/packaging-raw-invalid-run.log`).

Bản FIX được giải nén mới tại `release/netlify-upload-FIX`, serve port8893, hoàn toàn riêng bản `dist` gốc. **11/11 browser tests PASS** trên chính bản giải nén: trang chủ/lịch/Tết/tìm kiếm có CSS/font/tài nguyên không404 và tìm kiếm hoạt động; 8 trường hợp flow tablet/desktop/80%text đều đạt khoảng cách tối đa32px; trợ lý và câu trích423 đúng. Log `tests/package-fixed-final-browser-run.log`. Kết quả này xác nhận artifact cuối có chức năng và bố cục đúng khi phục vụ qua HTTP. Chưa khẳng định site Netlify live đã được cập nhật nếu chưa triển khai lại gói cuối.

### Xác minh production sau triển khai chính thức

Trên `https://annhieninfo.netlify.app/`, deployment `6af6b1072644925b1a17e694`, **11/11 browser tests PASS** trực tiếp qua Internet (26,7 giây), log `tests/live-production-browser-run.log`. Đây là site public thật, không phải preview localhost. Xác nhận home/lịch/Tết/tìm kiếm200, CSS/font tải và áp dụng, ảnh sen có naturalWidth>0, không lỗi console/pageerror hoặc tài nguyên nội bộ404 trong luồng kiểm tra. Tám trường hợp bố cục home/planner ở800/1258text80/1280/1440 đạt; trợ lý “Kệ423” và câu trích423 đúng.

Đã chụp và xem trực tiếp ảnh public `artifacts/live-production-home-1440.png`, `artifacts/live-production-planner-1440.png`: có theme/font/icon, nội dung văn hóa liền sau quick actions, kết quả chọn ngày liền dưới form. Gate này xác nhận các lỗi triển khai và khoảng trống đã sửa trên site live; không mở rộng thành kiểm thử toàn bộ ứng dụng trên Android thật hoặc cam kết SEO.

### Production offline: phát hiện lỗi sau smoke UI

Chạy tải toàn bộ offline thực trên public site **FAIL**: `tests/live-production-offline-run.log`. Netlify tự chèn script HUD/badge535byte vào HTML, khác hash manifest (ví dụ404 expected5111byte, actual5646byte). Node fetch cache-reload xác nhận home/planner/Tết/search/offline đều tăng535byte và chứa `/.netlify/scripts/hud?variant=public`; response404 lưu tại `tests/live-404-response.html`.

11 kiểm thử UI public vẫn đạt, nhưng **không được kết luận production offline đã đạt**. Bộ kiểm tra toàn vẹn đã phát hiện đúng sự biến đổi từ hosting; cần root xử lý cấu hình chèn HTML của hosting rồi chạy lại tải offline trên public. Không bỏ kiểm tra hash để che lỗi.

### Cổng rà soát toàn dự án — build 13/11/2026 14:08:45

**150 browser tests PASS, 1 test artifact chủ động bỏ qua** để chạy trên gói giải nén riêng; log `tests/final-project-audit-browser-run.log` (2,1 phút). Đã chạy lại toàn bộ trên bản code cuối sau range margin0 và cân bằng hai form cá nhân. Một lỗi assertion dùng innerText nhận chữ CSS uppercase được sửa sang textContent; không sửa sản phẩm để chiều test. Bộ tìm kiếm vẫn kiểm nghiêm từng nhóm, riêng nhóm Văn khấn có chủ ý bao gồm sáu bài Tết canonical.

Kiểm tra mới: form cá nhân backup từ lệch17,39px ở baseline đã cùng hàng; 19 test hình học/rhythm gồm backup, lịch, con giáp, reader, chia sẻ, converter, search, các form mobile, breadcrumb20px, khoảng cách section và hai cột cá nhân cân bằng. Reader range/bookmark kiểm sai lệch tối đa1px; mobile320/390 chữ200% không tràn và vùng bấm ít nhất44px. Audio ba control52px cùng đáy desktop. CDP xác nhận chuỗi tiếng Việt đủ dấu thật sự render bằng font Roboto tải từ site ở400/500/600/700, không fallback; không có bằng chứng khẳng định Be Vietnam thiếu glyph trước đó.

Hub Văn khấn có9 mục canonical, ba bài mới SSR không JS, cá nhân hóa literal/noXSS và PDF A4 thật đều1trang (`qa-daily-prayer-{mung-mot,ngay-ram,dau-nam}.pdf`). PWA sáu test đạt: comment attribution Netlify chính xác được canonical hóa để kiểm hash/độ dài nhưng response cache vẫn giữ attribution nguyên vẹn; cùng comment kèm nội dung bị đổi vẫn bị từ chối. QA đã bắt lỗi guard độ dài dùng buffer gốc sau canonicalization và xác nhận root sửa bằng kiểm tra integration. Production PWA còn phải chạy lại sau triển khai bản này; các lần public trước đó đã FAIL do HUD/comment hosting và không bị che khỏi báo cáo.

### Cổng production cuối — deployment 6af6b98d1855f73ef2bd7066

Trực tiếp `https://annhieninfo.netlify.app/`: **31/31 browser UI tests PASS** trong1,1phút (`tests/live-final-project-browser-run.log`), gồm font Roboto render thật/CDP,19kiểm tra form/rhythm, hub Văn khấn +3bài in và tải CSS/font/ảnh/trang con. Lần chạy song song trước có lỗi hạ tầng do hai Playwright dùng chung thư mục trace; đã chạy lại với output riêng, không phải lỗi website.

Quan trọng: **1/1 public PWA test PASS** (`tests/live-final-offline-run.log`,53,8giây). Tải toàn bộ dữ liệu thực từ hosting qua kiểm tra hash, chuyển browser sang offline, mở trang/chunk chưa truy cập để đọc kinh, lịch/Tết, cá nhân hóa lời khấn, tính12cung, chọn ngày và phát mõ; tải lại không phá marker; xóa cache giữ hồ sơ và IndexedDB. Đây là bằng chứng production offline đã qua sau sửa comment hosting, thay thế trạng thái FAIL ở các lần trước.

Ảnh public đã chụp và xem: `artifacts/live-van-khan-1440.png`, `live-van-khan-390.png`, `live-audio-controls-final.png`, `live-personal-backup-final.png`. Root cũng xem hai ảnh hub và xác nhận rõ font/khoảng cách. Tên miền `annhien.info.vn` chưa phân giải được theo kiểm tra của root; URL kiểm thử/thành công ở đây là Netlify public. Android vật lý, toàn bộ kinh/bản tụng offline có quyền và xếp hạng SEO vẫn giữ các giới hạn đã nêu.
