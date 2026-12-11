import { test, expect } from '@playwright/test';

const routes = [
  '/', '/lich-viet/', '/doi-am-duong/', '/ngay-tot/', '/tuoi-con-giap/',
  '/van-hoa/', '/kinh-phat/', '/tro-ly/', '/video/', '/ca-nhan/',
];

test('All principal routes render readable HTML without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await context.newPage();
  const titles = new Set<string>();
  for (const route of routes) {
    const response = await page.goto(route);
    expect(response?.status(), route).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', /^vi/);
    await expect(page.locator('main')).toBeVisible();
    await expect(page.locator('h1'), route).toHaveCount(1);
    expect((await page.locator('h1').innerText()).trim().length, route).toBeGreaterThan(3);
    const title = await page.title();
    expect(title.length, route).toBeGreaterThan(8);
    expect(titles.has(title), `duplicate page title: ${title}`).toBe(false);
    titles.add(title);
    expect(await page.locator('meta[name="description"]').getAttribute('content'), route).toBeTruthy();
    const html = await response!.text();
    expect(html, route).not.toContain('flutter_bootstrap.js');
    expect(html, route).not.toMatch(/<canvas\b/);
  }
  await context.close();
});

for (const width of [320, 390, 768, 1440]) {
  test(`Home and calendar fit ${width}px without horizontal scrolling`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: 900 });
    for (const route of ['/', '/lich-viet/']) {
      await page.goto(route);
      await expect(page.locator('h1')).toBeVisible();
      const sizes = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        scroll: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth),
      }));
      expect(sizes.scroll - sizes.viewport, route).toBeLessThanOrEqual(1);
      await page.screenshot({ path: testInfo.outputPath(`${route === '/' ? 'home' : 'calendar'}-${width}.png`), fullPage: true });
    }
    if (width === 1440) {
      const mainWidth = await page.locator('main').evaluate(element => element.getBoundingClientRect().width);
      expect(mainWidth, 'desktop content must not remain in a phone frame').toBeGreaterThan(800);
    }
  });
}

test('Home exposes date-based recommended and avoided work without opening a modal', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText(/^Nên:/).first()).toBeVisible();
  await expect(page.getByText(/^Nên tránh:/).first()).toBeVisible();
  const body = await page.locator('main').innerText();
  expect(body).not.toContain('Dữ liệu ngày mẫu');
  expect(body).not.toContain('tháng mẫu');
});

test('Keyboard navigation reaches a visible interactive element', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  const active = await page.evaluate(() => {
    const element = document.activeElement as HTMLElement | null;
    if (!element) return null;
    const style = getComputedStyle(element);
    return { tag: element.tagName, text: element.textContent?.trim(), outline: style.outlineStyle, shadow: style.boxShadow };
  });
  expect(active).toBeTruthy();
  expect(['A', 'BUTTON', 'INPUT']).toContain(active!.tag);
  expect(active!.outline !== 'none' || active!.shadow !== 'none', 'focus indicator must be visible').toBe(true);
});

test('Desktop navigation offers real URLs, not placeholder or JavaScript-only links', async ({ page }) => {
  await page.goto('/');
  const links = await page.locator('header a[href]').evaluateAll(elements => elements.map(element => element.getAttribute('href') || ''));
  expect(links.length).toBeGreaterThanOrEqual(5);
  expect(links.some(href => href === '#' || href.startsWith('javascript:'))).toBe(false);
  for (const expected of ['/lich-viet/', '/kinh-phat/', '/tro-ly/']) expect(links).toContain(expected);
});

test('Selecting a civil date updates lunar date, month grid and activities together', async ({ page }) => {
  await page.goto('/lich-viet/');
  const date = page.locator('#calendar-date');
  await date.fill('2026-02-17');
  await expect(page.locator('#month-title')).toHaveText('Tháng 2 năm 2026');
  await expect(page.locator('[data-date-card] [data-field="lunarDay"]')).toHaveText('Ngày 1');
  await expect(page.locator('[data-date-card] [data-field="lunarMonth"]')).toContainText('Tháng 1');
  await expect(page.locator('[data-detail] [data-field="holiday"]')).toContainText('Tết Nguyên Đán');
  await expect(page.locator('.day-cell[data-date="2026-02-17"]')).toHaveAttribute('aria-pressed', 'true');
  await date.fill('2026-11-11');
  await expect(page.locator('[data-activities] [data-field="officer"]')).toContainText('Trực Mãn');
  await expect(page.locator('[data-activities] [data-field="recommended"]')).toContainText('Khai trương');
  await expect(page.locator('[data-activities] [data-field="avoid"]')).toContainText('Cưới hỏi');
  await date.fill('2026-11-12');
  await expect(page.locator('[data-activities] [data-field="officer"]')).toContainText('Trực Bình');
  await expect(page.locator('[data-activities] [data-field="recommended"]')).toContainText('Cưới hỏi');
});

test('Month controls clamp end-of-month and stop at supported years', async ({ page }) => {
  await page.goto('/lich-viet/');
  await page.locator('#calendar-date').fill('2025-01-31');
  await page.getByRole('button', { name: 'Tháng sau', exact: true }).click();
  await expect(page.locator('#month-title')).toHaveText('Tháng 2 năm 2025');
  await expect(page.locator('#calendar-date')).toHaveValue('2025-02-28');
  await page.reload();
  await expect(page.locator('#calendar-date')).toHaveValue('2025-02-28');
  await page.locator('#calendar-date').fill('1900-01-01');
  const previous = page.getByRole('button', { name: 'Tháng trước', exact: true });
  if (!(await previous.isDisabled())) await previous.click();
  await expect(page.locator('#calendar-date')).toHaveValue('1900-01-01');
  await page.locator('#calendar-date').fill('2100-12-31');
  const next = page.getByRole('button', { name: 'Tháng sau', exact: true });
  if (!(await next.isDisabled())) await next.click();
  await expect(page.locator('#calendar-date')).toHaveValue('2100-12-31');
});

test('Culture and scripture links lead to actual readable documents', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await context.newPage();
  for (const route of ['/van-hoa/', '/kinh-phat/']) {
    await page.goto(route);
    const hrefs = await page.locator(`main a[href^="${route}"]`).evaluateAll(elements => elements.map(element => element.getAttribute('href') || ''));
    const href = hrefs.find(value => new RegExp(`^${route}[^/?#]+/$`).test(value));
    expect(href).toBeTruthy();
    const response = await page.goto(href!);
    expect(response?.status()).toBe(200);
    await expect(page.locator('h1')).toBeVisible();
    const text = await page.locator('main').innerText();
    expect(text.length, href!).toBeGreaterThan(300);
    expect(text, href!).not.toContain('Lorem ipsum');
  }
  await context.close();
});


test('Converter handles Tet, leap months and invalid civil dates through the real form', async ({ page }) => {
  await page.goto('/doi-am-duong/');
  const form = page.locator('#converter-form');
  await form.getByRole('button', { name: 'Chuyển đổi', exact: true }).click();
  await expect(page.locator('#converter-result')).toContainText(/17\/0?2\/2026/);
  await form.locator('[name="month"]').fill('2');
  await form.locator('[name="year"]').fill('2023');
  await form.locator('[name="leap"]').check();
  await form.getByRole('button', { name: 'Chuyển đổi', exact: true }).click();
  await expect(page.locator('#converter-result')).toContainText(/22\/0?3\/2023/);
  await form.locator('[name="direction"]').selectOption('solar');
  await form.locator('[name="day"]').fill('31');
  await form.locator('[name="year"]').fill('2026');
  await expect(form.locator('[name="leap"]')).not.toBeChecked();
  await form.getByRole('button', { name: 'Chuyển đổi', exact: true }).click();
  await expect(page.locator('#converter-result')).toContainText(/không hợp lệ|không tồn tại/i);
});

test('Profile and home visibility choices survive reload and route changes', async ({ page }) => {
  await page.goto('/ca-nhan/');
  await page.locator('#profile-form [name="name"]').fill('Minh An QA');
  await page.locator('#profile-form [name="birthday"]').fill('1990-01-01');
  await page.locator('#profile-form').getByRole('button', { name: 'Lưu thông tin' }).click();
  await page.reload();
  await expect(page.locator('#profile-form [name="name"]')).toHaveValue('Minh An QA');
  await expect(page.locator('#profile-form [name="birthday"]')).toHaveValue('1990-01-01');
  await page.locator('#settings-form [name="guide"]').uncheck();
  await page.locator('#settings-form').getByRole('button', { name: 'Lưu tùy chỉnh' }).click();
  await page.goto('/');
  await expect(page.locator('[data-greeting]')).toContainText('Minh An QA');
  await expect(page.locator('[data-activities]')).toBeHidden();
  await page.reload();
  await expect(page.locator('[data-activities]')).toBeHidden();
});

test('Saved dates retain the user title and note after reopening the website', async ({ page }) => {
  await page.goto('/lich-viet/');
  await page.locator('#calendar-date').fill('2026-12-01');
  await page.locator('[data-action="save-date"]').click();
  const dialog = page.locator('#save-dialog');
  await expect(dialog).toBeVisible();
  await dialog.locator('[name="title"]').fill('Hẹn gia đình QA');
  await dialog.locator('[name="note"]').fill('Ăn tối cùng nhau, không phải dữ liệu mẫu.');
  await dialog.getByRole('button', { name: 'Lưu ngày', exact: true }).click();
  await expect(dialog).not.toBeVisible();
  await page.goto('/ca-nhan/');
  await expect(page.locator('#saved-days')).toContainText('Hẹn gia đình QA');
  await expect(page.locator('#saved-days')).toContainText('Ăn tối cùng nhau');
  await page.reload();
  await expect(page.locator('#saved-days')).toContainText('Hẹn gia đình QA');
});

test('Offline assistant gives a real lookup and retains conversation after reload', async ({ page }) => {
  await page.goto('/tro-ly/');
  await page.locator('#chat-form [name="question"]').fill('Ngày 17/2/2026 âm lịch?');
  await page.locator('#chat-form').getByRole('button', { name: 'Gửi câu hỏi' }).click();
  await expect(page.locator('#chat-list')).toContainText('Mùng 1 tháng 1 năm 2026');
  await page.reload();
  await expect(page.locator('#chat-list')).toContainText('Ngày 17/2/2026 âm lịch?');
  await expect(page.locator('#chat-list')).toContainText('Mùng 1 tháng 1 năm 2026');
});

test('Every main tool remains within the viewport at narrow mobile width', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  for (const route of routes) {
    await page.goto(route);
    await expect(page.locator('h1')).toBeVisible();
    const overflow = await page.evaluate(() => Math.max(document.body.scrollWidth, document.documentElement.scrollWidth) - document.documentElement.clientWidth);
    expect(overflow, route).toBeLessThanOrEqual(1);
  }
});

test('Planner renders actual filtered dates and rejects a very large date range', async ({ page }) => {
  await page.goto('/ngay-tot/');
  const form = page.locator('#planning-form');
  await form.locator('[name="start"]').fill('2026-11-01');
  await form.locator('[name="end"]').fill('2026-12-31');
  await form.locator('[name="birthday"]').fill('1990-01-01');
  await form.getByRole('button', { name: 'Tìm ngày phù hợp bộ lọc' }).click();
  await expect(page.locator('#planning-results')).toContainText(/6\/11\/2026/);
  await expect(page.locator('#planning-results')).toContainText(/hoàng đạo/i);
  await form.locator('[name="start"]').fill('2026-01-01');
  await form.locator('[name="end"]').fill('2028-01-01');
  await form.getByRole('button', { name: 'Tìm ngày phù hợp bộ lọc' }).click();
  await expect(page.locator('#planning-results')).toContainText(/366|tối đa|hợp lệ/i);
});

test('Calendar without query follows current Vietnam date instead of the build-day snapshot', async ({ page }) => {
  await page.clock.install({ time: new Date('2027-01-10T03:00:00Z') });
  await page.goto('/lich-viet/');
  await expect(page.locator('#calendar-date')).toHaveValue('2027-01-10');
  await expect(page.locator('#month-title')).toHaveText('Tháng 1 năm 2027');
  await page.goto('/lich-viet/?date=2026-02-17');
  await expect(page.locator('#calendar-date')).toHaveValue('2026-02-17');
  await expect(page.locator('#month-title')).toHaveText('Tháng 2 năm 2026');
});

test('Unavailable local storage does not report profile-save success or prevent scripture reading', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => {
    Object.defineProperty(Storage.prototype, 'getItem', { configurable: true, value() { throw new DOMException('Storage blocked for test', 'SecurityError'); } });
    Object.defineProperty(Storage.prototype, 'setItem', { configurable: true, value() { throw new DOMException('Storage blocked for test', 'SecurityError'); } });
  });
  await page.goto('/ca-nhan/');
  await page.locator('#profile-form [name="name"]').fill('Tên chưa lưu');
  await page.locator('#profile-form').getByRole('button', { name: 'Lưu thông tin' }).click();
  await expect(page.locator('#toast')).toContainText(/Chưa lưu|không lưu/i);
  await expect(page.locator('#toast')).not.toContainText('Đã lưu');
  await page.goto('/kinh-phat/dhp1-20/');
  await expect(page.locator('[data-reading]')).toBeVisible();
  await page.waitForTimeout(300);
  expect(errors).toEqual([]);
});

test('Video favorite updates metadata without replacing the active official player', async ({ page }) => {
  await page.route('https://www.youtube-nocookie.com/**', route => route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Player lifecycle test double</title>' }));
  await page.goto('/video/');
  await page.getByRole('button', { name: 'Phát video', exact: true }).click();
  const frame = page.locator('#video-player iframe');
  await expect(frame).toHaveCount(1);
  expect(await frame.getAttribute('src')).toMatch(/^https:\/\/www\.youtube-nocookie\.com\/embed\//);
  const element = await frame.elementHandle();
  const before = await frame.getAttribute('src');
  await page.locator('#video-favorite').click();
  await expect(page.locator('#video-favorite')).toHaveAttribute('aria-pressed', 'true');
  expect(await element!.evaluate(node => node.isConnected), 'saving a favorite must not restart the player').toBe(true);
  await expect(frame).toHaveAttribute('src', before!);
  await page.goto('/ca-nhan/');
  await expect(page.locator('#favorite-videos a')).toHaveCount(1);
});

test('Scripture aliases find verified external Vietnamese references without claiming offline availability', async ({ page }) => {
  await page.goto('/kinh-phat/');
  await page.locator('#sutra-search').fill('chuyen phap luan');
  const reference=page.locator('[data-external-ref="sn56.11"]');
  await expect(reference).toBeVisible();
  await expect(reference).toHaveAttribute('href','https://suttacentral.net/sn56.11/vi/minh_chau');
  await expect(reference).toHaveAttribute('target','_blank');
  await expect(page.locator('#external-sutras')).toContainText(/cần mạng/i);
  await expect(page.locator('#sutra-list [data-chapter]:visible')).toHaveCount(0);
  await page.locator('#sutra-saved').check();
  await expect(page.locator('#external-sutras')).toBeHidden();
  await page.locator('#sutra-saved').uncheck();
  await page.locator('#sutra-search').fill('khongcobainaophuhopqa');
  await expect(page.locator('#external-sutras')).toBeHidden();
  await expect(page.locator('#sutra-empty')).toBeVisible();
});

test('Core pages remain readable without horizontal overflow at 200% text size', async ({ page }) => {
  await page.setViewportSize({width:320,height:900});
  for(const route of ['/','/lich-viet/','/doi-am-duong/','/ca-nhan/']){
    await page.goto(route);
    await page.addStyleTag({content:'html { font-size: 200% !important; }'});
    const overflow=await page.evaluate(()=>Math.max(document.body.scrollWidth,document.documentElement.scrollWidth)-document.documentElement.clientWidth);
    expect(overflow,route).toBeLessThanOrEqual(1);
    await expect(page.locator('h1')).toBeVisible();
  }
});

test('SSG month page leaves its old month route when the user chooses the next month', async ({ page }) => {
  await page.goto('/lich-viet/2026/11/');
  await expect(page.locator('h1')).toHaveText('Lịch âm tháng 11 năm 2026');
  await expect(page.locator('#month-title')).toHaveText('Tháng 11 năm 2026');
  await page.getByRole('button', { name: 'Tháng sau', exact: true }).click();
  await expect(page).toHaveURL(/\/lich-viet\/\?date=2026-12-01$/);
  await expect(page.locator('#month-title')).toHaveText('Tháng 12 năm 2026');
  await expect(page.locator('h1')).not.toContainText('tháng 11');
  await page.reload();
  await expect(page.locator('#calendar-date')).toHaveValue('2026-12-01');
  await expect(page.locator('#month-title')).toHaveText('Tháng 12 năm 2026');
});

test('A mismatched date query on a monthly URL redirects to a matching interactive calendar', async ({ page }) => {
  await page.goto('/lich-viet/2026/11/?date=2026-12-17');
  await expect(page).toHaveURL(/\/lich-viet\/\?date=2026-12-17$/);
  await expect(page.locator('#calendar-date')).toHaveValue('2026-12-17');
  await expect(page.locator('#month-title')).toHaveText('Tháng 12 năm 2026');
  await expect(page.locator('h1')).not.toContainText('tháng 11');
});

test('Static month content remains correctly dated and readable without JavaScript', async ({ browser, baseURL }) => {
  const context=await browser.newContext({javaScriptEnabled:false,baseURL});
  const page=await context.newPage();
  const response=await page.goto('/lich-viet/2026/11/');
  expect(response?.status()).toBe(200);
  await expect(page.locator('h1')).toHaveText('Lịch âm tháng 11 năm 2026');
  await expect(page.locator('#month-title')).toHaveText('Tháng 11 năm 2026');
  await expect(page.locator('#calendar-date')).toHaveValue('2026-11-01');
  await expect(page.locator('main')).toContainText('Ngày lễ và dịp kỷ niệm trong tháng');
  expect((await page.title())).toContain('Lịch âm tháng 11 năm 2026');
  await context.close();
});

