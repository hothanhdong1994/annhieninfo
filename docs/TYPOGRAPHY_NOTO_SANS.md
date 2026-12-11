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
