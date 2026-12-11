# AN NHIÊN — reading experience, design before implementation

Approved scope from the user: deepen mobile navigation, prayers and Buddhist
reading/listening; retain the palette and avoid adding unrelated modules.
This design specification and reference board precede application changes.

Reference: `artifacts/an-nhien-design-v2-board.png`, generated with the built-in
imagegen tool. Illustration-only text and data on the board are not content
sources. Calendar calculations and religious texts retain their real sources.

## Visual system

- Retain wood #713D2C, paper #F3E8D2, red #A33D32, gold #C6A66B,
  moss #536B50, text #343434. Warm near-white reading surfaces.
- One existing lotus-paper background, softened by a translucent paper wash;
  no competing page backgrounds or decorative borders on every card.
- Noto Sans, self-hosted, 400 body, 500 labels, 600 headings, 700 sparingly.
  Body 16px / 1.75, reader 18px / 1.9; helper 14px / 1.6; compact metadata 12px
  minimum except densely constrained calendar cells. No negative tracking.
- H1 28–36px, H2 21–25px, H3 17–19px. Page titles compact, one-line helper
  where possible. Decorative uppercase reserved for short section labels.
- Spacing scale 4/8/12/16/24/32/48. Mobile gutter 20px, desktop max 1200px.
- Cards 16px radius, subtle border, minimal shadow; lists use dividers and
  compact icon tiles. One main action per content group.

## Navigation

Mobile bottom bar: Trang chủ / Lịch Việt / Kinh Phật / Văn khấn / Thêm.
Thêm opens an accessible modal sheet containing Ngày tốt, Trợ lý, Văn hóa,
Cá nhân, Nghe tụng, Đổi lịch and Offline. Escape/backdrop/close return focus;
no background scrolling, safe areas respected. Desktop nav remains direct.
Video remains outside primary navigation per the user's instruction.

## Screens

Home: compact greeting and date card, actual daily activities, balanced quick
actions, short daily reading and upcoming items; no oversized empty cards.
Prayers: concise introduction, search and group filters, compact Tết feature,
list rows with timing, title, summary and print affordance. Reader includes
purpose, source/editorial status, preparations, regional notes and personal
fill/print. Do not call self-authored prayers historical ceremonial texts.
Buddhist library: reading/listening links, clear Pháp Cú collection, additional
verified texts with their actual translator/license, source-only texts visibly
separate. Listening distinguishes offline recordings from online YouTube.
Reader: bounded line length, adjustable text, unobtrusive tools, provenance
and related reading. Rights/technical details in disclosures where possible.

## Acceptance gates

No overflow at 320/390/768/1440px and doubled text; controls remain tappable;
one active audio source; exact source text preserved; print shows only intended
content; modal keyboard/focus behavior works; search has an accessible empty
state; downloadable files have provenance and checksums. Verify production
after deploying to the existing authenticated Netlify project.
