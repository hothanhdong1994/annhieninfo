import {test,expect} from '@playwright/test';
import guides from '../src/data/practical-guides.json' with {type:'json'};

test('Share metadata is present in raw HTML for Facebook without JavaScript',async({request})=>{
 for(const path of ['/','/lich-viet/','/van-khan/','/tu-vi/','/ngay-tot/']){
  const r=await request.get(path);expect(r.status()).toBe(200);const html=await r.text();
  expect(html).toContain('property="og:site_name" content="AN NHIÊN"');
  expect(html).toMatch(/property="og:image" content="https:\/\/annhien.info.vn\/assets\/social\/an-nhien-v2.jpg"/);
  expect(html).toContain('property="og:image:width" content="1200"');
  expect(html).toContain('name="twitter:card" content="summary_large_image"');
 }
 const image=await request.get('/assets/social/an-nhien-v2.jpg');expect(image.status()).toBe(200);expect(image.headers()['content-type']).toContain('image/jpeg');
 const bytes=await image.body();expect(bytes[0]).toBe(255);expect(bytes[1]).toBe(216);expect(bytes.length).toBeGreaterThan(10000);
});

test('Original guides are discoverable, readable without JS and linked to working tools',async({browser,request})=>{
 const context=await browser.newContext({javaScriptEnabled:false,viewport:{width:360,height:850}});
 const page=await context.newPage();
 try{
  for(const guide of guides){
   const path=`/huong-dan/${guide.id}/`;await page.goto(new URL(path,process.env.AN_NHIEN_BASE_URL||'http://localhost:8888').href);
   await expect(page.locator('h1')).toHaveText(guide.title);await expect(page.locator('article section[id^=phan-]')).toHaveCount(guide.sections.length);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(1);
   await page.locator('#giai-dap summary').first().click();await expect(page.locator('#giai-dap details').first()).toHaveAttribute('open','');
   for(const link of [guide.tool,...guide.related])expect((await request.get(link.url)).status()).toBe(200);
   const raw=await request.get(path).then(r=>r.text());expect(raw).toContain('"@type":"Article"');expect(raw).not.toContain('FAQPage');
  }
 }finally{await context.close()}
 const xml=await request.get('/sitemap.xml').then(r=>r.text());for(const g of guides)expect(xml).toContain(`/huong-dan/${g.id}/`);
});

test('Guide entry points and accent-insensitive internal search reach the new content',async({page})=>{
 for(const [path,id] of [['/lich-viet/',guides[0].id],['/ngay-tot/',guides[1].id],['/van-khan/',guides[2].id],['/tu-vi/',guides[3].id]]){
  await page.goto(path);await expect(page.locator(`a[href="/huong-dan/${id}/"]`)).toHaveCount(1);
 }
 await page.goto('/ngay-tot/?purpose=khai-truong');await expect(page.locator('[name=purpose]')).toHaveValue('Khai trương');
 await page.goto('/tim-kiem/');await page.locator('#site-search-input').fill('khong biet gio sinh');await page.locator('#site-search-category').selectOption('Hướng dẫn');await page.locator('#site-search-form').getByRole('button',{name:'Tìm kiếm',exact:true}).click();await expect(page.locator('#site-search-results a[href="/huong-dan/tu-vi-khong-biet-gio-sinh/"]')).toBeVisible();
});
