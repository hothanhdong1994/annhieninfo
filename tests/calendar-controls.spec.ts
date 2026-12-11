import { test, expect } from '@playwright/test';
test.use({locale:'en-US'});

const parts = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: 'numeric',
}).formatToParts(new Date());
const year = parts.find((p) => p.type === 'year')!.value;
const month = Number(parts.find((p) => p.type === 'month')!.value);
const routes = ['/lich-viet/', `/lich-viet/${year}/${month}/`];

for (const route of routes) {
  for (const width of [320, 390, 768, 1183, 1440]) {
    for (const scale of [1, 2]) {
      test(`Date controls align at ${width}px and ${scale * 100}% text: ${route}`, async ({ page },testInfo) => {
        await page.setViewportSize({ width, height: 1000 });
        const response = await page.goto(route);
        expect(response?.status()).toBe(200);
        await page.evaluate((factor) => {
          document.documentElement.style.fontSize = `${factor * 100}%`;
        }, scale);
        await page.evaluate(() => document.fonts.ready);
        const controls = page.locator('.calendar-date-controls');
        await expect(controls).toHaveCount(1);
        await expect(controls.locator('#calendar-date')).toBeVisible();
        const selectors = ['#calendar-date', '[data-action="today"]', 'a[href="/doi-am-duong/"]'];
        const boxes = await Promise.all(selectors.map((selector) => controls.locator(selector).boundingBox()));
        for (const box of boxes) {
          expect(box).not.toBeNull();
          expect(box!.x).toBeGreaterThanOrEqual(0);
          expect(box!.x + box!.width).toBeLessThanOrEqual(width + 1);
          expect(box!.height).toBeGreaterThanOrEqual(44);
          expect(Math.abs(box!.height - boxes[0]!.height)).toBeLessThanOrEqual(1);
        }
        if(width===1183 && scale===1){
          const bottoms=boxes.map(box=>box!.y+box!.height);
          expect(Math.max(...bottoms)-Math.min(...bottoms),'All three desktop controls must share the same row and bottom edge').toBeLessThanOrEqual(2);
          await page.screenshot({path:testInfo.outputPath(route==='/lich-viet/'?'calendar-controls-root-1183.png':'calendar-controls-month-1183.png')});
        }
        // Different responsive rows may start at different y. Controls that
        // occupy the same visual row must share both top and bottom edges.
        for (let a = 0; a < boxes.length; a++) {
          for (let b = a + 1; b < boxes.length; b++) {
            const first = boxes[a]!, second = boxes[b]!;
            const overlap = Math.min(first.y + first.height, second.y + second.height) - Math.max(first.y, second.y);
            if (overlap > 1) {
              expect(Math.abs(first.y - second.y)).toBeLessThanOrEqual(1);
              expect(Math.abs(first.y + first.height - second.y - second.height)).toBeLessThanOrEqual(1);
            }
          }
        }
        const hint = page.locator('.calendar-date-hint');
        await expect(hint).toBeVisible();
        expect(await hint.evaluate((node) => !!node.closest('.calendar-date-controls'))).toBe(false);
        const descriptionId = await controls.locator('#calendar-date').getAttribute('aria-describedby');
        expect(descriptionId).toBeTruthy();
        await expect(page.locator(`#${descriptionId}`)).toHaveCount(1);
        const sizes = await page.evaluate(() => ({ viewport: innerWidth, scroll: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) }));
        expect(sizes.scroll - sizes.viewport).toBeLessThanOrEqual(1);
      });
    }
  }
}

test('Vietnamese date hint follows the ISO selection even when the native browser locale is US',async({page})=>{
  for(const route of routes){
    await page.goto(route);
    const input=page.locator('#calendar-date');
    const value=await input.inputValue();
    const [year,month,day]=value.split('-').map(Number);
    await expect(page.locator('#calendar-date-hint')).toContainText(`${day}/${month}/${year}`);
    await expect(page.locator('#calendar-date-hint')).toContainText('ngày/tháng/năm');
    await input.fill('2026-02-17');
    await expect(page.locator('#calendar-date')).toHaveValue('2026-02-17');
    await expect(page.locator('#calendar-date-hint')).toContainText('17/2/2026');
    await expect(page.locator('[data-date-card] [data-field="lunarDay"]')).toHaveText('Ngày 1');
  }
});
