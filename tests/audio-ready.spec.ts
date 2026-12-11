import {test,expect,type Page} from '@playwright/test';

async function playBuiltin(page:Page){
  await page.locator('[data-builtin-audio]').click();
  await expect.poll(()=>page.locator('#audio-player').evaluate(node=>{
    const audio=node as HTMLAudioElement;
    return Number.isFinite(audio.duration)&&audio.duration>0&&audio.readyState>=2&&!audio.paused;
  })).toBe(true);
  await expect.poll(()=>page.locator('#audio-player').evaluate(node=>(node as HTMLAudioElement).currentTime)).toBeGreaterThan(.05);
}
async function mockChant(page:Page){
  await page.route('https://www.youtube-nocookie.com/**',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><title>YouTube lifecycle test double</title>'}));
}
function silentWave(){
  const samples=16000,rate=8000,data=Buffer.alloc(44+samples*2);
  data.write('RIFF',0);data.writeUInt32LE(data.length-8,4);data.write('WAVE',8);
  data.write('fmt ',12);data.writeUInt32LE(16,16);data.writeUInt16LE(1,20);data.writeUInt16LE(1,22);
  data.writeUInt32LE(rate,24);data.writeUInt32LE(rate*2,28);data.writeUInt16LE(2,32);data.writeUInt16LE(16,34);
  data.write('data',36);data.writeUInt32LE(samples*2,40);return data;
}

test('Ready wooden-fish recording decodes and plays immediately without any imported file',async({page},testInfo)=>{
  await page.goto('/nghe-kinh/');
  await expect(page.locator('#audio-import')).toHaveValue('');
  expect(await page.locator('#audio-player').evaluate(node=>(node as HTMLAudioElement).paused)).toBe(true);
  await expect(page.locator('#chant-player iframe')).toHaveCount(0);
  await playBuiltin(page);
  const media=await page.locator('#audio-player').evaluate(node=>{
    const audio=node as HTMLAudioElement;
    return {source:audio.currentSrc,duration:audio.duration,currentTime:audio.currentTime,paused:audio.paused,loop:audio.loop,readyState:audio.readyState,error:audio.error?.message??null};
  });
  expect(media.source).toContain('/assets/audio/mokugyo-jonopodmore-607215.mp3');
  expect(media.duration).toBeGreaterThan(0);
  expect(media.duration).toBeLessThan(300);
  expect(media.error).toBeNull();expect(media.loop).toBe(true);
  await expect(page.locator('#audio-loop')).toBeChecked();
  await expect(page.locator('#audio-status')).toContainText('Tiếng mõ');
  await testInfo.attach('decoded-builtin-media.json',{body:JSON.stringify(media,null,2),contentType:'application/json'});
});

test('Ready recording respects loop, playback speed and pause controls',async({page})=>{
  await page.goto('/nghe-kinh/');await playBuiltin(page);
  await page.locator('#audio-loop').uncheck();
  expect(await page.locator('#audio-player').evaluate(node=>(node as HTMLAudioElement).loop)).toBe(false);
  await page.locator('#audio-loop').check();
  await page.locator('#audio-speed').selectOption('1.25');
  expect(await page.locator('#audio-player').evaluate(node=>(node as HTMLAudioElement).playbackRate)).toBe(1.25);
  await page.locator('#audio-player').evaluate(node=>(node as HTMLAudioElement).pause());
  const pausedAt=await page.locator('#audio-player').evaluate(node=>(node as HTMLAudioElement).currentTime);
  await page.waitForTimeout(250);
  expect(await page.locator('#audio-player').evaluate(node=>(node as HTMLAudioElement).paused)).toBe(true);
  expect(await page.locator('#audio-player').evaluate(node=>(node as HTMLAudioElement).currentTime)).toBeCloseTo(pausedAt,1);
});

test('Builtin audio still plays when personal browser storage is unavailable',async({page})=>{
  const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));
  await page.addInitScript(()=>{
    Object.defineProperty(Storage.prototype,'getItem',{configurable:true,value(){throw new DOMException('Storage blocked by QA','SecurityError');}});
    Object.defineProperty(Storage.prototype,'setItem',{configurable:true,value(){throw new DOMException('Storage blocked by QA','SecurityError');}});
    Object.defineProperty(window,'indexedDB',{configurable:true,get(){throw new DOMException('IndexedDB blocked by QA','SecurityError');}});
  });
  await page.goto('/nghe-kinh/');
  await playBuiltin(page);
  await expect(page.locator('#audio-loop')).toBeChecked();
  expect(errors).toEqual([]);
});

test('Switching between ready native audio and chants keeps only one player active',async({page})=>{
  await mockChant(page);await page.goto('/nghe-kinh/');
  const choices=page.locator('[data-chant-youtube]');
  await expect(choices).toHaveCount(3);
  await playBuiltin(page);
  await choices.first().click();
  await expect(page.locator('#chant-player iframe')).toHaveCount(1);
  expect(await page.locator('#audio-player').evaluate(node=>(node as HTMLAudioElement).paused)).toBe(true);
  const oldFrame=await page.locator('#chant-player iframe').elementHandle();
  await choices.nth(1).click();
  await expect(page.locator('#chant-player iframe')).toHaveCount(1);
  expect(await oldFrame!.evaluate(node=>node.isConnected)).toBe(false);
  await playBuiltin(page);
  await expect(page.locator('#chant-player iframe')).toHaveCount(0);
  await choices.nth(2).click();
  await expect(page.locator('#chant-player iframe')).toHaveCount(1);
  expect(await page.locator('#audio-player').evaluate(node=>(node as HTMLAudioElement).paused)).toBe(true);
  await page.getByRole('button',{name:'Đóng bản tụng',exact:true}).click();
  await expect(page.locator('#chant-player iframe')).toHaveCount(0);
});

test('Choosing a personal recording stops the previous chant and uses the imported media',async({page})=>{
  await mockChant(page);await page.goto('/nghe-kinh/');
  await page.locator('#audio-import').setInputFiles({name:'qa-private-clip.wav',mimeType:'audio/wav',buffer:silentWave()});
  await expect(page.locator('#audio-library')).toContainText('qa-private-clip.wav');
  await page.locator('[data-chant-youtube]').first().click();
  await expect(page.locator('#chant-player iframe')).toHaveCount(1);
  await page.locator('#audio-library').getByRole('button',{name:'Nghe bản thu',exact:true}).click();
  await expect(page.locator('#chant-player iframe')).toHaveCount(0);
  await expect.poll(()=>page.locator('#audio-player').evaluate(node=>!(node as HTMLAudioElement).paused)).toBe(true);
  const media=await page.locator('#audio-player').evaluate(node=>({source:(node as HTMLAudioElement).currentSrc,duration:(node as HTMLAudioElement).duration}));
  expect(media.source).toMatch(/^blob:/);expect(media.duration).toBeCloseTo(2,1);
});

test('Pagehide pauses native playback and removes a chant iframe',async({page})=>{
  await mockChant(page);await page.goto('/nghe-kinh/');await playBuiltin(page);
  await page.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:false})));
  expect(await page.locator('#audio-player').evaluate(node=>(node as HTMLAudioElement).paused)).toBe(true);
  await page.locator('[data-chant-youtube]').first().click();
  await expect(page.locator('#chant-player iframe')).toHaveCount(1);
  await page.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:false})));
  await expect(page.locator('#chant-player iframe')).toHaveCount(0);
});

for(const width of [320,390]){
  test(`Ready listening cards and selected YouTube embed fit ${width}px`,async({page},testInfo)=>{
    await mockChant(page);await page.setViewportSize({width,height:900});await page.goto('/nghe-kinh/');
    for(const scale of [1,2]){
      await page.evaluate(value=>document.documentElement.style.fontSize=`${value*100}%`,scale);
      const overflow=await page.evaluate(()=>Math.max(document.body.scrollWidth,document.documentElement.scrollWidth)-document.documentElement.clientWidth);
      expect(overflow,`${width}px, text${scale*100}%`).toBeLessThanOrEqual(1);
    }
    await page.locator('[data-chant-youtube]').first().click();
    const overflow=await page.evaluate(()=>Math.max(document.body.scrollWidth,document.documentElement.scrollWidth)-document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(1);
    await page.screenshot({path:testInfo.outputPath(`ready-listening-${width}.png`),fullPage:true});
  });
}

test('Sleep timer pauses a playing ready recording after the selected 15 minutes',async({page})=>{
 await page.clock.install();await page.goto('/nghe-kinh/');await playBuiltin(page);
 await page.locator('#audio-sleep').selectOption('15');
 await page.clock.fastForward(14*60*1000);expect(await page.locator('#audio-player').evaluate(node=>(node as HTMLAudioElement).paused)).toBe(false);
 await page.clock.fastForward(60*1000+100);expect(await page.locator('#audio-player').evaluate(node=>(node as HTMLAudioElement).paused)).toBe(true);
});
