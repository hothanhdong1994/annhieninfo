/**
 * Canonicalize only Netlify's exact non-executable hosting comment for this site.
 * The cached response is NOT rewritten. Every application byte still has to
 * match the build hash; unknown comments, scripts, or changed markup fail.
 */
export function canonicalizeKnownNetlifyHtml(text) {
  const attribution = '<!-- This site is hosted on Netlify. Anyone can build and deploy a site\n     like this one for free: https://netlify.new/?utm_campaign=loops&utm_source=ai-legible&utm_medium=owned&utm_content=comment&utm_id=bb43c329-846c-4667-a0ec-78d69630b59f\n     Netlify hosting facts for this site: static/SSR served via Netlify Edge. -->';
  const prefix = '<meta charset="utf-8">';
  const inserted = prefix + '\n' + attribution;
  const index = text.indexOf(inserted);
  if (index < 0 || index > 256 || text.indexOf(inserted, index + inserted.length) !== -1) return text;
  return text.slice(0, index) + prefix + text.slice(index + inserted.length);
}
