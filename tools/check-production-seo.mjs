import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
const root = ".qa-production";
const host = "https://qa.an-nhien.invalid";
const home = await readFile(`${root}/index.html`, "utf8");
assert.ok(
  home.includes(`href="${host}/"`),
  "canonical uses configured HTTPS domain",
);
assert.match(home, /<meta name="robots" content="index,follow"/);
const json = home.match(
  /<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/s,
)?.[1];
assert.ok(json, "production has structured data");
const schema = JSON.parse(json);
assert.equal(schema["@context"], "https://schema.org");
assert.equal(schema["@graph"][0].url, `${host}/`);
const privatePage = await readFile(`${root}/ca-nhan/index.html`, "utf8");
assert.match(privatePage, /<meta name="robots" content="noindex,follow"/);
const robots = await readFile(`${root}/robots.txt`, "utf8");
assert.match(robots, /Allow: \//);
assert.ok(
  !robots.includes("Disallow:"),
  "crawler must see noindex on tool shells",
);
const sitemap = await readFile(`${root}/sitemap.xml`, "utf8");
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
const tetGuides = JSON.parse(
  await readFile("src/data/tet-guides.json", "utf8"),
);
const extraPrayers = JSON.parse(await readFile('src/data/prayer-guides.json','utf8'));
const extraBooks = JSON.parse(await readFile('src/data/verified-sutras.json','utf8'));
const practical = JSON.parse(await readFile('src/data/practical-guides.json','utf8'));
const expectedURLs = 82 + 1 + tetGuides.length + 1 + 1 + extraPrayers.length + extraBooks.books.length + 1 + practical.length;
assert.equal(urls.length, expectedURLs);
assert.equal(new Set(urls).size, expectedURLs);
assert.ok(urls.includes(`${host}/tet/`));
assert.ok(urls.includes(`${host}/tu-vi/`));
assert.ok(urls.includes(`${host}/van-khan/`));
const prayers = JSON.parse(await readFile("src/data/prayers.json", "utf8"));
for (const prayer of prayers) {
  assert.ok(urls.includes(`${host}/van-khan/${prayer.id}/`));
  assert.ok(!urls.includes(`${host}/van-hoa/${prayer.sourceId}/`));
  const old = await readFile(
    `${root}/van-hoa/${prayer.sourceId}/index.html`,
    "utf8",
  );
  assert.ok(old.includes(`href="${host}/van-khan/${prayer.id}/"`));
}
assert.ok(!urls.includes(`${host}/offline/`));
const offlinePage = await readFile(`${root}/offline/index.html`, "utf8");
assert.match(offlinePage, /<meta name="robots" content="noindex,follow"/);
assert.ok(!urls.includes(`${host}/tim-kiem/`));
const searchPage = await readFile(`${root}/tim-kiem/index.html`, "utf8");
assert.match(searchPage, /<meta name="robots" content="noindex,follow"/);
const worker = await readFile(`${root}/sw.js`, "utf8");
assert.ok(worker.includes("annhien-offline-"));
for (const guide of tetGuides) {
  const path = `/tet/${guide.id}/`;
  assert.ok(urls.includes(`${host}${path}`));
  const html = await readFile(`${root}${path}index.html`, "utf8");
  assert.ok(
    html.includes(`href="${host}${path}"`),
    "guide canonical matches its own stable URL",
  );
  assert.match(html, /<meta name="robots" content="index,follow"/);
  assert.equal([...html.matchAll(/<h1(?:\s[^>]*)?>/g)].length, 1);
  const raw = html.match(
    /<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/s,
  )?.[1];
  const data = JSON.parse(raw);
  assert.equal(data["@graph"][1].mainEntity["@type"], "Article");
  assert.equal(data["@graph"][1].mainEntity.headline, guide.title);
  assert.equal(data["@graph"][1].mainEntity.dateModified, guide.updatedAt);
  assert.equal(data["@graph"][1].mainEntity.mainEntityOfPage, `${host}${path}`);
  assert.ok(
    !raw.includes("FAQPage"),
    "No promise of FAQ rich results for this general cultural site",
  );
}
assert.ok(urls.every((u) => u.startsWith(`${host}/`)));
assert.ok(
  urls.every(
    (u) =>
      !["ca-nhan", "tro-ly", "video", "nghe-kinh"].some(
        (p) => u === `${host}/${p}/`,
      ),
  ),
);
console.log(
  JSON.stringify(
    {
      productionSEO: "PASS",
      indexableURLs: urls.length,
      canonical: true,
      structuredData: true,
      privateNoindex: true,
      domain: "reserved .invalid test only; not deployed",
    },
    null,
    2,
  ),
);
