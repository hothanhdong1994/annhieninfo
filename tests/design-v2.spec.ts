import {test,expect} from '@playwright/test';
import verified from '../src/data/verified-sutras.json' with {type:'json'};
import guides from '../src/data/prayer-guides.json' with {type:'json'};
import listening from '../src/data/listening.json' with {type:'json'};

test('Astrology works with only a year, optionally adds gender and never invents missing date/time',async({page})=>{
 await page.goto('/tu-vi/');await page.locator('#quick-birth-year').fill('1990');await page.getByRole('button',{name:'Xem tổng quan',exact:true}).click();await expect(page.locator('#quick-astrology-result')).toContainText('Canh Ngọ');await expect(page.locator('#quick-astrology-result')).toContainText('Thổ');await expect(page.locator('#birth-date')).toHaveValue('');await expect(page.locator('#birth-time')).toHaveValue('');await expect(page.locator('#astrology-result')).toBeHidden();
 await page.locator('#quick-gender').selectOption('female');await page.getByRole('button',{name:'Xem tổng quan',exact:true}).click();await expect(page.locator('#quick-astrology-result')).toContainText('Dương nữ');await expect(page.locator('#quick-astrology-result')).toContainText('Nghịch');expect(page.url()).not.toContain('1990');expect(await page.evaluate(()=>localStorage.getItem('anNhien.astrology.v1'))).toBeNull();
});
test('Primary navigation replaces culture with astrology and keeps its learning references available',async({page})=>{
 await page.goto('/');await expect(page.locator('.site-nav a[href="/tu-vi/"]')).toHaveCount(1);await expect(page.locator('.site-nav a[href="/van-hoa/"]')).toHaveCount(0);await expect(page.locator('#home-culture-heading')).toHaveText('Khám phá tử vi');await page.goto('/tu-vi/');await expect(page.locator('#muoi-hai-cung details')).toHaveCount(12);await expect(page.locator('#chinh-tinh article')).toHaveCount(14);await expect(page.locator('a[href="/tuoi-con-giap/"]').first()).toBeVisible();
});
for(const width of[320,390])test(`Year-only results remain readable at ${width}px with doubled text`,async({page})=>{
 await page.setViewportSize({width,height:1000});await page.goto('/tu-vi/');await page.locator('#quick-birth-year').fill('1990');await page.locator('#quick-gender').selectOption('female');await page.getByRole('button',{name:'Xem tổng quan',exact:true}).click();await expect(page.locator('#quick-astrology-result')).toBeVisible();for(const scale of[1,2]){await page.evaluate(n=>document.documentElement.style.fontSize=`${n*100}%`,scale);expect(await page.evaluate(()=>Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)-innerWidth)).toBeLessThanOrEqual(1);}
});

for(const width of[320,390])test(`Mobile navigation opens every core tool, dismisses and restores focus at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:900});await page.goto('/van-hoa/');
 for(const href of['/','/lich-viet/','/kinh-phat/','/van-khan/'])await expect(page.locator(`.mobile-nav a[href="${href}"]`)).toBeVisible();
 await expect(page.locator('.mobile-nav a[href="/video/"]')).toHaveCount(0);
 const open=page.locator('#open-navigation');await open.click();await expect(page.locator('#navigation-dialog')).toBeVisible();
 await expect(page.locator('#navigation-dialog a[href="/ngay-tot/"]')).toBeVisible();
 await page.keyboard.press('Escape');await expect(page.locator('#navigation-dialog')).not.toBeVisible();await expect(open).toBeFocused();
 await open.click();await page.locator('#navigation-dialog a[href="/ca-nhan/"]').click();await expect(page).toHaveURL(/ca-nhan/);
});
test('Prayer library searches without accents, combines groups and exposes a useful empty state',async({page})=>{
 await page.goto('/van-khan/');await expect(page.locator('[data-prayer-entry]:visible')).toHaveCount(13);
 await page.locator('[data-prayer-group="Gia đình"]').click();await expect(page.locator('[data-prayer-entry]:visible')).toHaveCount(2);
 await page.locator('#prayer-search').fill('gio gia tien');await expect(page.locator('[data-prayer-entry]:visible')).toHaveCount(1);
 await page.locator('#prayer-search').fill('zzznothing');await expect(page.locator('#prayer-empty')).toBeVisible();await page.locator('#prayer-clear').click();await expect(page.locator('[data-prayer-entry]:visible')).toHaveCount(13);
});
test('New prayer guides retain distinct text, safe personalization and useful A4 print regions',async({page})=>{
 await page.addInitScript(()=>window.print=()=>{});
 for(const guide of guides){await page.goto(`/van-khan/${guide.id}/`);await expect(page.locator('[data-tet-prayer-line]')).toHaveCount(guide.prayer.length);await page.locator('[data-tet-person="ten"]').fill('<img src=x onerror=alert(1)>');
  if(guide.id==='gio-gia-tien'){await page.locator('[data-tet-person="nguoiMat"]').fill('Nguyễn Văn An');await expect(page.locator('[data-tet-prayer-print]')).toContainText('Nguyễn Văn An');}
  await expect(page.locator('[data-tet-prayer-print] img')).toHaveCount(0);await page.locator('[data-tet-print="prayer"]').click();await expect(page.locator('body>.tet-print-document')).toContainText('<img src=x onerror=alert(1)>');await page.evaluate(()=>dispatchEvent(new Event('afterprint')));
 }
});
test('Licensed scripture readers preserve every source paragraph and download attribution',async({page,request})=>{
 for(const book of verified.books){await page.goto(`/kinh-phat/${book.id}/`);const paragraphs=await page.locator('.sutra-paragraph').allTextContents();expect(paragraphs).toEqual(book.paragraphs);const response=await request.get(`/data/sutras/${book.id}.txt`);expect(response.ok()).toBe(true);const text=await response.text();expect(text).toContain(book.revisionUrl);expect(text).toContain(book.license);expect(text).toContain(book.paragraphs.at(-1)!);}
});
test('New scripture bookmarks and resume survive reload and point to the correct book',async({page})=>{
 await page.goto('/kinh-phat/a-di-da/');await page.locator('[data-bookmark="sutra-a-di-da"]').click();await page.reload();await expect(page.locator('[data-bookmark="sutra-a-di-da"]')).toHaveAttribute('aria-pressed','true');await page.goto('/kinh-phat/');await expect(page.locator('#resume-reading')).toHaveAttribute('href',/\/kinh-phat\/a-di-da\//);await expect(page.locator('#resume-title')).toHaveText('Kinh A Di Đà');await expect(page.locator('#resume-summary')).not.toContainText('423');await page.locator('#sutra-saved').check();await expect(page.locator('[data-verified-book]:visible')).toHaveCount(1);
});
test('A licensed recording downloads on demand, survives offline navigation and keeps attribution',async({page,context})=>{
 test.setTimeout(90000);await page.goto('/nghe-kinh/');await page.locator('[data-download-recording]').click();await expect(page.locator('[data-recording-status]')).toContainText('Đã lưu',{timeout:45000});await expect(page.locator('#audio-library')).toContainText('Kevin Luce');
 await page.reload();await expect(page.locator('#audio-library')).toContainText('Kevin Luce');await context.setOffline(true);await page.locator('#audio-library button').filter({hasText:'Nghe bản thu'}).click();await expect.poll(()=>page.locator('#audio-player').evaluate(n=>(n as HTMLAudioElement).currentTime)).toBeGreaterThan(.05);expect(await page.locator('#audio-player').getAttribute('src')).toMatch(/^blob:/);await expect(page.locator('#audio-status')).toContainText('CC BY 4.0');
});
test('Tampered recording is refused without overwriting local audio',async({page})=>{
 await page.route('**'+listening.recordings[0].src,route=>route.fulfill({status:200,contentType:'audio/mpeg',body:'not a valid recording'}));await page.goto('/nghe-kinh/');await page.locator('[data-download-recording]').click();await expect(page.locator('[data-recording-status]')).toContainText('chưa được tải đủ');await expect(page.locator('#audio-library')).not.toContainText(listening.recordings[0].title);
});
for(const width of[320,390,768,1440])test(`Approved design stays within viewport and has no browser exceptions at ${width}px`,async({page})=>{
 test.setTimeout(60000);await page.setViewportSize({width,height:1000});const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 for(const route of['/','/van-khan/','/van-khan/gio-gia-tien/','/kinh-phat/','/kinh-phat/pho-mon/','/nghe-kinh/','/ca-nhan/','/tro-ly/','/ngay-tot/','/tu-vi/']){await page.goto(route);await page.evaluate(()=>document.fonts.ready);if(width<400)await page.evaluate(()=>document.documentElement.style.fontSize='200%');expect(await page.evaluate(()=>Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)-innerWidth),route).toBeLessThanOrEqual(1);}
 expect(errors).toEqual([]);
});
