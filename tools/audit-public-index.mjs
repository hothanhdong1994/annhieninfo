const site = 'https://annhien.info.vn';
const sitemap = await (await fetch(site + '/sitemap.xml')).text();
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
const reports = await Promise.all(urls.map(async (url) => {
  try {
    const response = await fetch(url);
    const html = await response.text();
    const robots = html.match(/<meta name="robots" content="([^"]+)"/i)?.[1] ?? '';
    return { url, status: response.status, robots };
  } catch (error) {
    return { url, status: 'error', robots: String(error) };
  }
}));
console.log(JSON.stringify({
  sitemapUrls: urls.length,
  nonIndexableInSitemap: reports.filter((report) => report.status !== 200 || report.robots.includes('noindex')),
}, null, 2));

for (const path of ['/khong-gian-chua/', '/video/', '/ca-nhan/', '/offline/']) {
  const response = await fetch(site + path);
  const html = await response.text();
  console.log(path, response.status, html.match(/<meta name="robots" content="([^"]+)"/i)?.[1] ?? '');
}

const home = await (await fetch(site + '/')).text();
console.log('favicon tags:', home.match(/<link rel="(?:icon|apple-touch-icon)"[^>]+>/g));
for (const path of ['/favicon-48.png', '/favicon-96.png', '/favicon-512.png']) {
  const response = await fetch(site + path);
  console.log(path, response.status, response.headers.get('content-type'), response.headers.get('x-robots-tag'));
}
