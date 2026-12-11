import{test,expect}from'@playwright/test';
test('The approved library mini player uses real audio and never autoplays',async({page})=>{
 await page.goto('/kinh-phat/');const player=page.locator('#library-sound'),button=page.locator('#library-sound-toggle');expect(await player.evaluate(n=>(n as HTMLAudioElement).paused)).toBe(true);await button.click();await expect(button).toHaveAttribute('aria-pressed','true');await expect.poll(()=>player.evaluate(n=>(n as HTMLAudioElement).currentTime)).toBeGreaterThan(.05);await button.click();expect(await player.evaluate(n=>(n as HTMLAudioElement).paused)).toBe(true);await expect(button).toHaveAttribute('aria-pressed','false');
});
