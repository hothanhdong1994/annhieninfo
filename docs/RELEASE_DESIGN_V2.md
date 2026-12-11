# AN NHIÊN — approved design v2

User approved the generated reference board and requested application throughout
the website. Palette retained; shared typography, surfaces, spacing and navigation
implemented from `DESIGN_V2_READING.md`, then tested and revised for actual
mobile overflow rather than accepting a screenshot-only mockup.

## Delivered scope

- Mobile primary navigation: home, calendar, Buddhist reading, prayers, More.
  Accessible modal sheet exposes the other core tools from every page.
- Culture temporarily removed from primary navigation and home promotion, per
  user steering. Existing content/routes preserved. Astrology replaces its menu.
- Shared quieter paper background, list-based libraries, bounded readers,
  subtler hierarchy and decorative header illustrations.
- Prayer library: thirteen entries, searchable without accents, group filters,
  empty state. Four new authored guides (anniversary, new home, opening a
  business, seventh-month ancestor remembrance), concrete preparations, FAQs,
  regional scope notes, fill/print and deceased-name personalization.
- New Buddhist texts: A Di Đà (34 paragraphs) and Phổ Môn (43 blocks including
  verse). Exact source-revision text retained; CC BY-SA 4.0, translator/community
  attribution and history remain visible and in downloadable text files.
- One Vietnamese temple field recording: Kevin Luce / Freesound 578511,
  CC BY 4.0; 7:20, 10,283,893 bytes. Identity of the specific chant unknown and
  not invented. User-triggered online playback or verified optional download
  to IndexedDB. Large recording excluded from the core PWA download.
- Astrology: year-only overview with optional gender; full date/time required
  only for the natal chart. No missing input fabricated, no claim that extra
  inputs scientifically improve predictions. Year table from lunar-typescript;
  Vietnamese date conversion and existing natal algorithm preserved.
- Twelve palace and fourteen star references with official iztro sources;
  collapsible advanced inputs, quick palace navigation and in-context meanings.

## Verification evidence

Final visual alignment: Be Vietnam Pro is used across the interface at real
400/500/600/700 weights. Static font metadata uses Medium/SemiBold family names;
CDP tests verify both the exact family and PostScript name for each weight.
Home uses separate sage/red daily activity rows and a compact daily reading.
Prayers uses the approved watercolor incense and yellow-mai feature thumbnail.
Buddhist library starts with three compact collection/book rows; Pháp Cú's
26 chapters and source-only references expand on demand or when searched.
The reference art was retained, with web derivatives totalling 90,222 bytes.
Core offline manifest is approximately 4.52 MiB; the 9.8 MiB licensed recording
is an optional separate download. Actual screenshots, not just mockups, are in
`artifacts/approved-design-actual-review.png`.

Initial whole-project gate before the final year-only addition: 162 passed,
one package-only case intentionally skipped. Final current results and deploy
ID will be appended after production verification. Unit checks: 56 passed.

Known limits remain: viewport checks do not replace physical Android testing;
the new community translations are attributed sources, not asserted expert
editions; the field recording is not presented as a named complete liturgy.
