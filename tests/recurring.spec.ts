import {test,expect,type Page} from '@playwright/test';
import {readFile} from 'node:fs/promises';
const key='anNhien.recurring.v1';
async function add(page:Page,title:string,day='1'){
 await page.locator('#recurring-editor').evaluate((e:HTMLDetailsElement)=>e.open=true);
 await page.locator('#recurring-title').fill(title);await page.locator('#recurring-day').fill(day);await page.locator('#recurring-save').click();
 await expect(page.locator('#recurring-message')).toContainText('Đã lưu');
}
const cards=(p:Page)=>p.locator('[data-recurring-id]');
async function backupPanel(page:Page){await page.getByText('Sao lưu và khôi phục ngày âm',{exact:true}).click();}
async function importJson(page:Page,value:unknown){await page.locator('#recurring-import-json').setInputFiles({name:'qa-events.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(value))});}
test('Separate events on one lunar date survive edit, reload and selective deletion',async({page})=>{
 await page.goto('/ca-nhan/');await add(page,'Giỗ ông');await add(page,'Sinh nhật mẹ');await expect(cards(page)).toHaveCount(2);
 const first=cards(page).filter({hasText:'Giỗ ông'});await first.getByRole('button',{name:'Sửa chuỗi',exact:true}).click();await page.locator('#recurring-title').fill('Giỗ ông nội');await page.locator('#recurring-save').click();await page.reload();await expect(cards(page)).toHaveCount(2);await expect(cards(page).filter({hasText:'Giỗ ông nội'})).toHaveCount(1);
 page.once('dialog',d=>d.accept());await cards(page).filter({hasText:'Sinh nhật mẹ'}).getByRole('button',{name:'Xóa chuỗi',exact:true}).click();await page.reload();await expect(cards(page)).toHaveCount(1);await expect(cards(page)).toContainText('Giỗ ông nội');
});
test('Presets require saving and monthly/leap/day30 policies are persisted explicitly',async({page})=>{
 await page.goto('/ca-nhan/');await page.locator('#recurring-preset-one').click();await expect(cards(page)).toHaveCount(0);await expect(page.locator('#recurring-frequency')).toHaveValue('monthly');await expect(page.locator('#recurring-month-field')).toBeHidden();await expect(page.locator('#recurring-leap')).toHaveValue('both');await page.locator('#recurring-save').click();
 await page.locator('#recurring-preset-full').click();await expect(page.locator('#recurring-day')).toHaveValue('15');await page.locator('#recurring-save').click();
 await page.locator('#recurring-editor').evaluate((e:HTMLDetailsElement)=>e.open=true);await page.locator('#recurring-title').fill('Ngày 30 có nhuận');await page.locator('#recurring-day').fill('30');await page.locator('#recurring-leap').selectOption('leap');await page.locator('#recurring-missing').selectOption('last-day');await page.locator('#recurring-save').click();
 const data=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)!),key);expect(data.events).toHaveLength(3);expect(data.events[0]).toMatchObject({frequency:'monthly',lunarDay:1,lunarMonth:null,leapPolicy:'both'});expect(data.events[1]).toMatchObject({frequency:'monthly',lunarDay:15});expect(data.events[2]).toMatchObject({frequency:'annual',lunarDay:30,leapPolicy:'leap',missingDayPolicy:'last-day'});
 await expect(cards(page).filter({hasText:'Ngày 30 có nhuận'})).toContainText('Dùng ngày cuối tháng');
});
test('JSON export/import roundtrip and invalid backup preserves saved records',async({page})=>{
 await page.goto('/ca-nhan/');await add(page,'Gia đình QA');await backupPanel(page);
 const downloaded=page.waitForEvent('download');await page.locator('#recurring-export-json').click();const dl=await downloaded;expect(dl.suggestedFilename()).toMatch(/^an-nhien-ngay-am-\d{4}-\d{2}-\d{2}\.json$/);const value=JSON.parse(await readFile((await dl.path())!,'utf8'));expect(value.events[0].title).toBe('Gia đình QA');
 await importJson(page,{schema:1,events:[{...value.events[0],lunarDay:31}]});await expect(page.locator('#recurring-message')).not.toContainText('Đã khôi phục');await expect(cards(page)).toHaveCount(1);expect(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)!).events[0].title,key)).toBe('Gia đình QA');
 page.once('dialog',d=>d.accept());await importJson(page,{schema:1,events:[{...value.events[0],title:'Đã khôi phục QA'}]});await expect(cards(page)).toContainText('Đã khôi phục QA');await page.reload();await expect(cards(page)).toContainText('Đã khôi phục QA');
});
test('ICS exports the next concrete Gregorian date without an incorrect solar recurrence',async({page})=>{
 await page.goto('/ca-nhan/');await add(page,'Giỗ bà QA');const card=cards(page).first();const href=await card.locator('a').getAttribute('href');const day=new URL(href!,'http://localhost').searchParams.get('date')!.replaceAll('-','');
 const pending=page.waitForEvent('download');await card.getByRole('button',{name:'Tải lịch lần tới (.ics)',exact:true}).click();const dl=await pending;expect(dl.suggestedFilename()).toMatch(/\.ics$/);const text=await readFile((await dl.path())!,'utf8');expect(text).toContain('BEGIN:VCALENDAR');expect(text).toContain('DTSTART;VALUE=DATE:'+day);expect(text).not.toContain('RRULE');expect(text).toContain('Giỗ bà QA');
});
test('Blocked storage disables saving and never reports a successful save',async({page})=>{
 await page.addInitScript(()=>{const get=Storage.prototype.getItem,set=Storage.prototype.setItem;Storage.prototype.getItem=function(k){if(k==='anNhien.recurring.v1')throw new DOMException('Denied','SecurityError');return get.call(this,k);};Storage.prototype.setItem=function(k,v){if(k==='anNhien.recurring.v1')throw new DOMException('Denied','SecurityError');return set.call(this,k,v);};});
 await page.goto('/ca-nhan/');await expect(page.locator('#recurring-fields')).toHaveAttribute('disabled','');await expect(page.locator('#recurring-save')).toBeDisabled();await expect(page.locator('#recurring-preset-one')).toBeDisabled();await expect(page.locator('#recurring-message')).not.toContainText('Đã lưu');await expect(page.locator('#recurring-list')).toContainText('Chưa đọc được');
});
for(const width of [320,390])test(`Recurring editor and saved card fit ${width}px with doubled text`,async({page},info)=>{
 await page.setViewportSize({width,height:900});await page.goto('/ca-nhan/');await add(page,'Ngày giỗ và sinh nhật gia đình');await cards(page).first().getByRole('button',{name:'Sửa chuỗi',exact:true}).click();await backupPanel(page);
 for(const scale of [1,2]){await page.evaluate(n=>document.documentElement.style.fontSize=`${n*100}%`,scale);expect(await page.evaluate(()=>Math.max(document.body.scrollWidth,document.documentElement.scrollWidth)-innerWidth)).toBeLessThanOrEqual(1);}
 await page.screenshot({path:info.outputPath(`recurring-${width}.png`),fullPage:true});
});

