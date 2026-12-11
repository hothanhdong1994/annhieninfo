import type { APIRoute } from "astro";
import articles from "../data/culture.json";
import book from "../data/phap-cu.json";
import tetGuides from "../data/tet-guides.json";
import prayers from "../data/prayers.json";
import prayerGuides from "../data/prayer-guides.json";
import verified from "../data/verified-sutras.json";
import practical from "../data/practical-guides.json";
import { todayVietnam } from "../lib/calendar";
import phatPhap from "../data/phat-phap.json";
import chua from "../data/chua.json";
import { festivalPages } from "../lib/le-hoi";
import { planMonths, purposePages, monthSlug, purposeSlug, goodDays } from "../lib/ngay-tot-thang";
export const GET: APIRoute = ({ site }) => {
  const paths = [
    "/",
    "/huong-dan/",
    ...practical.map(g=>`/huong-dan/${g.id}/`),
    "/lich-viet/",
    "/doi-am-duong/",
    "/ngay-tot/",
    ...planMonths.flatMap(({ year: y, month: m }) => { const s = monthSlug(y, m); return ["/ngay-tot/" + s + "/", ...purposePages.filter((p) => goodDays(y, m, p.purpose).matches.length > 0).map((p) => "/ngay-tot/" + purposeSlug(p.slug, y, m) + "/")]; }),
    "/tuoi-con-giap/",
    ...["ty","suu","dan","mao","thin","ty-ran","ngo","mui","than","dau","tuat","hoi"].map((animal) => "/tuoi-con-giap/" + animal + "/"),
    "/tu-vi/",
    "/tu-vi-2027/",
    ...["ty","suu","dan","mao","thin","ty-ran","ngo","mui","than","dau","tuat","hoi"].map((a) => "/tu-vi-2027/" + a + "/"),
    "/tet-2027/",
    "/xem-tuoi-lam-nha-cuoi-hoi-2027/",
    "/le-hoi/",
    ...festivalPages.map((f) => `/le-hoi/${f.id}/`),
    "/lich-phat-giao/",
    "/phat-phap/",
    ...phatPhap.map((a) => `/phat-phap/${a.id}/`),
    "/chua/",
    ...chua.map((c) => `/chua/${c.id}/`),
    "/van-hoa/",
    "/van-khan/",
    ...prayers.map((prayer) => `/van-khan/${prayer.id}/`),
    ...prayerGuides.map((prayer) => `/van-khan/${prayer.id}/`),
    "/tet/",
    ...tetGuides.map((guide) => `/tet/${guide.id}/`),
    "/kinh-phat/",
    ...verified.books.map((book) => `/kinh-phat/${book.id}/`),
    "/nguon-du-lieu/",
    "/quyen-rieng-tu/",
    ...articles
      .filter((a) => !prayers.some((prayer) => prayer.sourceId === a.id))
      .map((a) => `/van-hoa/${a.id}/`),
    ...book.chapters.map((c) => `/kinh-phat/${c.id}/`),
  ];
  const year = Number(todayVietnam().slice(0, 4));
  for (const y of [year - 1, year, year + 1])
    for (let m = 1; m <= 12; m++) paths.push(`/lich-viet/${y}/${m}/`);
  const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${site ? paths.map((p) => `<url><loc>${new URL(p, site).href}</loc></url>`).join("") : ""}</urlset>`;
  return new Response(xml, {
    headers: { "Content-Type": "application/xml;charset=utf-8" },
  });
};
