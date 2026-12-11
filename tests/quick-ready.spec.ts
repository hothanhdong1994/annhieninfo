import{test,expect}from'@playwright/test';
test('A delayed quick-lookup module cannot submit the native form or lose an entered year',async({page})=>{
 await page.route('**/quick-astrology.*.js',async route=>{await new Promise(resolve=>setTimeout(resolve,1800));await route.continue();});await page.goto('/tu-vi/');const year=page.locator('#quick-birth-year'),button=page.getByRole('button',{name:'Xem tổng quan',exact:true});await expect(button).toBeDisabled();await year.fill('1990');await year.press('Enter');await expect(year).toHaveValue('1990');await expect(button).toBeEnabled();await button.click();await expect(page.locator('#quick-astrology-result')).toContainText('Canh Ngọ');expect(page.url()).not.toContain('1990');
});
test('Audio download stays disabled until its delayed module can handle the click',async({page})=>{
 await page.route('**/audio.*.js',async route=>{await new Promise(resolve=>setTimeout(resolve,1800));await route.continue();});await page.goto('/nghe-kinh/');const button=page.locator('[data-download-recording]');await expect(button).toBeDisabled();await expect(button).toBeEnabled();await expect(page.locator('#audio-speed')).toBeEnabled();
});
