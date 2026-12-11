import{test,expect}from'@playwright/test';
test('Freshly extracted deployment ZIP serves styled home and every nested feature route',async({page})=>{
 test.skip(!process.env.AN_NHIEN_PACKAGE_URL,'Requires a server serving a freshly extracted ZIP, never original dist');const origin=process.env.AN_NHIEN_PACKAGE_URL!;
 const failures:string[]=[];page.on('pageerror',e=>failures.push('JS '+e.message));page.on('console',m=>{if(m.type()==='error')failures.push('Console '+m.text())});page.on('response',r=>{if(r.url().startsWith(origin)&&r.status()>=400)failures.push(`${r.status()} ${r.url()}`)});
 for(const route of['/','/lich-viet/','/tet/giao-thua/','/tim-kiem/']){const r=await page.goto(origin+route);expect(r?.status()).toBe(200);await expect(page.locator('h1')).toBeVisible();expect(await page.evaluate(()=>document.styleSheets.length)).toBeGreaterThan(0);expect(await page.locator('body').evaluate(n=>getComputedStyle(n).backgroundColor)).not.toBe('rgba(0, 0, 0, 0)');await page.evaluate(()=>document.fonts.ready);expect(await page.evaluate(()=>document.fonts.check('16px "Be Vietnam Pro"'))).toBe(true);expect(await page.locator('img[src="/assets/icons/lotus.svg"]',).first().evaluate(n=>(n as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);}
 expect(failures).toEqual([]);await page.goto(origin+'/tim-kiem/');await page.locator('#site-search-input').fill('giao thua');await page.locator('#site-search-form').getByRole('button',{name:'Tìm kiếm',exact:true}).click();await expect(page.locator('#site-search-results a[href="/tet/giao-thua/"]')).toBeVisible();
});



