import {test,expect} from '@playwright/test';
const reader='/kinh-phat/dhp1-20/';
async function openShare(page:any){await page.goto(reader);await page.getByText('Chia sẻ một bài kệ',{exact:true}).click();await page.locator('#share-verse').selectOption('dhp2');}
test('Native share points exactly at the first line of the selected verse; reload retains selection',async({page})=>{
 await page.addInitScript(()=>Object.defineProperty(navigator,'share',{configurable:true,value:async(data:any)=>{(window as any).__shared=data;}}));
 await openShare(page);const anchor=await page.locator('[data-verse="dhp2"]').first().getAttribute('id');
 await page.locator('#share-verse-button').click();
 const shared=await page.evaluate(()=>(window as any).__shared);
 expect(new URL(shared.url).hash).toBe('#'+anchor);expect(shared.title).toContain('Kệ 2');expect(shared.text).toContain('Thích Minh Châu');
 await expect(page.locator('#verse-share-link')).toHaveValue(shared.url);
 await page.goto(shared.url);await expect(page.locator('#share-verse')).toHaveValue('dhp2');
});
test('Clipboard-only sharing copies the exact verse link',async({page})=>{
 await page.addInitScript(()=>{Object.defineProperty(navigator,'share',{configurable:true,value:undefined});Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async(text:string)=>{(window as any).__copied=text;}}});});
 await openShare(page);await page.locator('#share-verse-button').click();
 await expect(page.locator('#verse-share-status')).toContainText('Đã sao chép');
 expect(await page.evaluate(()=>(window as any).__copied)).toBe(await page.locator('#verse-share-link').inputValue());
});
test('Denied clipboard exposes a selectable fallback without falsely claiming success',async({page})=>{
 await page.addInitScript(()=>{Object.defineProperty(navigator,'share',{configurable:true,value:undefined});Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw new DOMException('Denied','NotAllowedError');}}});});
 await openShare(page);await page.locator('#share-verse-button').click();
 await expect(page.locator('#verse-share-status')).toContainText('ở ô bên dưới');await expect(page.locator('#verse-share-link')).toBeVisible();await expect(page.locator('#verse-share-link')).toBeFocused();
});
test('Cancelling native share leaves a usable link and says it was cancelled',async({page})=>{
 await page.addInitScript(()=>Object.defineProperty(navigator,'share',{configurable:true,value:async()=>{throw new DOMException('Cancel','AbortError');}}));
 await openShare(page);await page.locator('#share-verse-button').click();await expect(page.locator('#verse-share-status')).toContainText('Đã đóng chia sẻ');await expect(page.locator('#verse-share-link')).toBeVisible();
});
test('Expanded verse sharing fits 320px at normal and doubled text size',async({page},info)=>{
 await page.setViewportSize({width:320,height:900});await openShare(page);
 for(const scale of [1,2]){await page.evaluate(value=>document.documentElement.style.fontSize=`${value*100}%`,scale);expect(await page.evaluate(()=>Math.max(document.body.scrollWidth,document.documentElement.scrollWidth)-innerWidth)).toBeLessThanOrEqual(1);}
 await page.evaluate(()=>document.documentElement.style.fontSize='100%');await page.screenshot({path:info.outputPath('reader-share-320.png'),fullPage:true});
});
