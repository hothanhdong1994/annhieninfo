# Audit hàng điều khiển và font toàn giao diện — 13/11/2026

Đợt audit do phản hồi ảnh mục Sao lưu trên máy. Phạm vi source: toàn `src/pages`, `src/components`, `src/scripts` sinh giao diện và `src/styles`. Không sửa code trong tài liệu này. Source chỉ xác định cấu trúc/rủi ro; geometry của từng viewport cần QA. Không kết luận toàn dự án hoàn hảo sau khi chỉ sửa cụm nghe nhạc.

## Nguyên nhân chung

`src/styles/global.css` đang có `.row{display:flex;align-items:center;...}`. Một nhãn `.field` gồm cả chữ nhãn, gap và control cao hơn một button đơn lẻ; căn giữa toàn nhãn làm button nổi lên, không cùng đáy control. Ngoài ra button dùng font-size .875rem/line-height1.5/padding .7rem, input/select kế thừa cỡ chữ1rem/line-height1.6/padding .65rem; cùng min-height2.9rem không có nghĩa chiều cao thực bằng nhau. File input còn có nút chọn tệp native của trình duyệt. Range/checkbox không nên bị ép hình học như text input, nhưng cần vùng nhấn và vị trí trong hàng hợp lý.

Không đổi mọi `.row` sang một fixed-height chung: các hàng nút thuần, card nội dung, textarea và nhãn giải thích nhiều dòng có ý nghĩa khác nhau. Dùng nhóm control có chủ đích, căn theo control và bảo đảm wrap ở màn nhỏ/chữ lớn.

## Danh sách 12 mẫu trang có form/control cần kiểm

| Route / source | Cụm và selector | Đánh giá BA trước bản sửa mới | Gate QA |
| --- | --- | --- | --- |
| `/ca-nhan/` — `src/pages/ca-nhan.astro` | Hàng backup `.row`: `#export-data` + `.field>#import-data[type=file]` | **P1 xác định từ ảnh và source**: button so với toàn nhãn/file input căn giữa. Nút chọn file có height/padding riêng của UA. | Desktop đáy control/nút cùng hàng lệch<=2px; file selector đọc rõ;320/390px200% không tràn. Kiểm thao tác export/import sau thay markup. |
| `/tuoi-con-giap/` — `src/pages/tuoi-con-giap.astro` | `#zodiac-form.card.row`, date `.field` + submit | **P1 cùng nguyên nhân** dù chưa có ảnh mới. | Hàng control căn đáy, date/submit vùngnhấn>=44px và không che nhãn. |
| `/kinh-phat/[id]/` — `src/pages/kinh-phat/[id].astro` | `.reader>div.row`: `#reader-size[type=range]` + `[data-bookmark]` | **P1 rủi ro cùng cấu trúc**. CSS `.reader-toolbar` hiện có nhưng markup trước sửa chưa gán class đó. Range min-height2.5rem=40px ở100%. | Hit area range/label>=44px; không kéo rộng khỏi viewport; button bố trí theo control, không theo giữa chữ nhãn. Không bắt track range giống box input. |
| Cùng reader | `.verse-share-panel>.row`: `#share-verse` + `#share-verse-button` | Đã `align-items:flex-end`, nhưng **P1 kiểm chiều cao** vì select/button khác computed metrics. | Đáy<=2px, height các box phù hợp khi cùng hàng; mở share-link dài không tràn. |
| `/lich-viet/` — `src/pages/lich-viet.astro` | `.calendar-date-controls`: date + Về hôm nay + Đổi âm–dương | Đã có fix riêng `--calendar-control-height:3.25rem`, chú thích tách khỏi control. **Giữ regression**, không làm hỏng bằng generic fix. | 1183px và các breakpoint,100/200%; ô ngày/2nút thẳng khi cùng hàng; hint không kéo button lệch. |
| `/lich-viet/[year]/[month]/` — source tương ứng | Cùng `.calendar-date-controls` + toolbar prev/next tháng | Cùng regression; trang SSG có cùng markup nhưng không tự coi đã kiểm bằng root route. | Cả2route phải kiểm. Prev/next có44px, tiêu đề tháng wrap được. |
| `/nghe-kinh/` — `src/pages/nghe-kinh.astro` | `.audio-controls`: `#audio-speed`, `#audio-sleep`, `.audio-loop-control`; import file đứng riêng | Audio đã có fix52px/flex-end; **không phải bằng chứng các row khác đã sửa**. Native audio có UI trình duyệt. | Select và toàn nhãn loop cùng đáy/heightdesktop; mobile200%wrap, checkbox không bị global textinput padding. |
| `/ngay-tot/` — `src/pages/ngay-tot.astro` | `.form-grid` date start/end; checkbox taboos/weekend; birthday/partner; submit đứng riêng | Không cùng loại backup. Form-grid chung alignend; partner conditional có thể đổi chiều cao. | Khi bật cưới hỏi, nhãn/2date rõ, checkbox vùngnhấn>=44px, kết quả/notes không đẩy ngang. |
| `/doi-am-duong/` — `src/pages/doi-am-duong.astro` | select chiều, grid day/month/year, checkbox nhuận, submit | Không mixed labelledfield/button cùngrow; kiểm peerfields vàtouch. | Day/month/year cùng control baseline khi chung hàng, nhãn khôngclip,checkbox đủ vùngnhấn. |
| `/tu-vi/` — `src/pages/tu-vi.astro`, `src/scripts/astrology.ts` | grid date/time/gender/leap/late; optin; row nút tính/quên; backup thêm sau tính | Grid trong astrology.css đang alignstart; nhãn nhuận cósmall nhiều dòng. Không ép toàn nhãn bằng height fixed. Backup file+button động cũng phải kiểm sau tạo lá số, không chỉ DOM ban đầu. | Label dài không lệch hàng control; mở kết quả và thao tác backup/restore, mobile200%;pureactionrowwrap. |
| `/tim-kiem/` — `src/pages/tim-kiem.astro`, search.css | `.search-filter-row`: field query/category + submit | Flex alignend đã có; **P1 kiểm metrics** button/select/input vẫn theo genericheightkhác. | Cùnghàngcontrolbox thẳng,focus/labelkhôngclip; resultlimit và nútchip khôngtràn. |
| `/tet/[id]/` — `src/components/TetGuideContent.astro`, tet.css | `.tet-controls` actionrow; `.form-grid` tên/địa chỉ/ngày; checklistlabelcheckbox | Textfieldgrid khácmixedbackup. Tên/địa chỉ dài và checklistmulti-line phải giữwrap tự nhiên. | Cảpersonfields+checklist labelhitarea, reset/print buttonwrap; bảnin khôngthừa blankpage sau CSSfix. |
| `/tro-ly/` — `src/pages/tro-ly.astro`, global.css | `.chat-form` textarea `.field` + submit; promptchips | Textarea cốýcao hơnbutton; **không yêu cầu hai box bằng height**. Vẫn cần align/focus vàsend rõkhi bànphím. |200%/mobile khôngtràn,send>=44px;textarea khôngépheight52px,focusvisible. |

Mười hai mẫu route ở trên gồm cả hai màn lịch và reader/share. Đây là inventory mẫu tương tác, không phải tuyên bố chỉ có12URL trong website: trang phẩm/Tết/tháng được generate nhiều URL cùng template.

## Các nhóm bổ sung cũng nằm trong audit

- `src/components/RecurringEvents.astro`: presets và save/cancel là pureactionrows; grid ngày/tháng/năm/policy là peerfields; JSONbackup trong `.stack`, không phải hàng cạnh nhau. Kiểm details mở, edit, invaliddata vàrestore; không so đáy hai control đang khác dòng.
- `src/pages/ca-nhan.astro`: profileform và settingslist có checkbox/select; labels có thể multi-line. Settingslist đang dùng flexjustifybetween cho labels nên kiểm select không ép chữ. Không chỉ test backup.
- `src/pages/kinh-phat/index.astro`: `.row` chỉ ba linkbuttons (đọc/nghe/offline); `#sutra-search` là `.field` đứng riêng. Không có mixedrowsearch/button như phỏng đoán ban đầu; đã đính chính Design/Test.
- `/offline/`, `/video/`, `/tet/`: pureactionrows; kiểm44px vàwrap dài. Native player/videoiframe không đặt vào cùng phép soheight vớibutton.
- Layout dialog lưu ngày (`src/layouts/Layout.astro`): text/date/textarea xếpstack; row cuối2button. Kiểm dialog ở mobile và sau invalidinput; không được chỉ quét mainpage khi dialog đóng.
- `src/scripts/audio.ts`: button Nghe/Xóa của mỗi bảnthu được tạo `.row`; chờ import file thật mới có DOM. Đây là pureactionrow, kiểm tênfiledài vàwrap.
- `src/scripts/app.ts` và `src/scripts/recurring.ts` còn tạoactiongroups ngàyđãlưu/favorites/chuỗi; kiểm sau thêmdata thật, không đánh giá chỉempty-state.

## Font: kết quả source và giới hạn bằng chứng

- Toàn source giao diện hiện dùng Roboto cho body/formcontrols (global.css), NotoSerif cho headings/readertríchkinh phùhợp. `button,input,select,textarea{font:inherit}` giữnativecontrol theo fontchung.
- Quét `src/pages`, components/styles/scripts không thấy `font-family` BeVietnamPro còn sót. Fontasset cũ còn ởrepo nếu có không đồng nghĩa đang được CSS dùng.
- Activity/quoteheading/videoheading có `font-family:"Roboto",sans-serif` trực tiếp: đây làfontbody hiện tại, không phải fontlạ. Về maintainability có thểtách token sau, không coi làbug chữ hiện tại.
- astrology.css/search.css/tet.css dùngNotoSerif choheading có chủ đích. `tet.css .tet-print-check{font-family:Arial,sans-serif}` chỉ dànhkýhiệuhộpkiểm in; không phảibodyfontfallback. Cần kiểm PDFcheckbox thực, không đổi mù khiếnmấtglyph.
- `tests/audio-font.spec.ts` có CDP `CSS.getPlatformFontsForNode` kiểmcustomRoboto và4weights400/500/600/700 với chuỗi Việt códấu, cùngcomputedfontnativeaudioselect. Đây là bằng chứngrender glyph của testđó; không mở rộng thành đã CDP kiểm mọi component.
- Root có bằng chứng927glyph của fontchính ở lượt riêng; audit này không tự chạy lại để đổi số hoặc khẳng địnhfontkhác đủglyph. Khi buildcuối thayfont phảiđối chiếu file/shippingCSS vàrender lại, không chỉ `document.fonts.check()` (có thểfallback mà vẫntrue).

## Tiêu chí đóng cổng

Design và Test đã nhận trực tiếp inventory. Yêu cầu kết quả riêng từng nhóm cùngrow, fullwidth khôngtràn ở320/390/768/1280/1440 vàcỡchữ100/200%,fontload xong trước đo. Các control chủđíchkhác nhau(range/textarea/checkbox) kiểmhitarea vàvịtrí, khôngápsoheightmáymóc. Testexport/import,save/share vàin vẫn hoạtđộng sau markup/CSSfix.

Tại lúc viết, BA chưa nhận kết quả saufixbackup/toànform nên **không ghi PASS toàn dự án**. Đóng cácP1 khi sourcefix đãtíchhợp, geometry đúng vàregressionchức năng trêncùngbuild; lỗiasset/PWA padding vàdeploydoRoot xửlýriêng, khôngngầmđóng từauditform.
