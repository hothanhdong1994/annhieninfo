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
