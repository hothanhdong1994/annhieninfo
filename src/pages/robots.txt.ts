import type { APIRoute } from "astro";
export const GET: APIRoute = ({ site }) =>
  new Response(
    site
      ? `User-agent: *\nAllow: /\nSitemap: ${new URL("/sitemap.xml", site)}\n`
      : "User-agent: *\nDisallow: /\n# Preview: configure PUBLIC_SITE_URL before public launch.\n",
    { headers: { "Content-Type": "text/plain;charset=utf-8" } },
  );
