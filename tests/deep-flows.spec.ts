import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

function silentWave() {
  const samples=16_000,rate=8_000;
  const data=Buffer.alloc(44+samples*2);
  data.write('RIFF',0);data.writeUInt32LE(data.length-8,4);data.write('WAVE',8);
  data.write('fmt ',12);data.writeUInt32LE(16,16);data.writeUInt16LE(1,20);data.writeUInt16LE(1,22);
  data.writeUInt32LE(rate,24);data.writeUInt32LE(rate*2,28);data.writeUInt16LE(2,32);data.writeUInt16LE(16,34);
  data.write('data',36);data.writeUInt32LE(samples*2,40);
  return data;
}

test('User audio persists in IndexedDB and playback controls operate on the actual selected file', async ({page}) => {
  await page.goto('/nghe-kinh/');
  await page.locator('#audio-import').setInputFiles({name:'an-nhien-qa-silence.wav',mimeType:'audio/wav',buffer:silentWave()});
  await expect(page.locator('#audio-library')).toContainText('an-nhien-qa-silence.wav');
  await page.reload();
  await expect(page.locator('#audio-library')).toContainText('an-nhien-qa-silence.wav');
  await page.locator('#audio-library').getByRole('button',{name:'Nghe bản thu'}).click();
  await expect.poll(()=>page.locator('#audio-player').evaluate((node)=>(node as HTMLAudioElement).readyState)).toBeGreaterThanOrEqual(1);
  const duration=await page.locator('#audio-player').evaluate((node)=>(node as HTMLAudioElement).duration);
  expect(duration).toBeCloseTo(2,1);
  await page.locator('#audio-speed').selectOption('1.25');
  expect(await page.locator('#audio-player').evaluate((node)=>(node as HTMLAudioElement).playbackRate)).toBe(1.25);
  await page.locator('#audio-loop').check();
  expect(await page.locator('#audio-player').evaluate((node)=>(node as HTMLAudioElement).loop)).toBe(true);
  await page.locator('#audio-library').getByRole('button',{name:'Xóa bản thu'}).click();
  await expect(page.locator('#audio-library')).not.toContainText('an-nhien-qa-silence.wav');
  expect(await page.locator('#audio-player').evaluate((node)=>(node as HTMLAudioElement).paused)).toBe(true);
});

test('Scripture search works without accents, bookmarks persist, and reading resumes to the actual chapter', async ({page}) => {
  await page.goto('/kinh-phat/');
  await page.locator('#sutra-search').fill('song yeu');
  await expect(page.locator('#sutra-list [data-chapter]:visible')).toHaveCount(1);
  const card=page.locator('#sutra-list [data-chapter="dhp1-20"]');
  await expect(card).toBeVisible();
  await card.getByRole('button',{name:'Đánh dấu phẩm',exact:true}).click();
  await expect(card.getByRole('button',{name:'Bỏ đánh dấu phẩm'})).toHaveAttribute('aria-pressed','true');
  await page.goto('/kinh-phat/dhp1-20/');
  await expect(page.locator('[data-verse="dhp1"]')).toHaveCount(6);
  await expect(page.locator('[data-reading]')).toContainText('Ý dẫn đầu các pháp');
  await page.goto('/kinh-phat/');
  await expect(page.locator('#resume-reading')).toHaveText('Đọc tiếp');
  await expect(page.locator('#resume-reading')).toHaveAttribute('href','/kinh-phat/dhp1-20/');
  await page.locator('#sutra-saved').check();
  await expect(page.locator('#sutra-list [data-chapter]:visible')).toHaveCount(1);
});

test('Backup export contains the saved profile and import restores a validated user file', async ({page}) => {
  await page.goto('/ca-nhan/');
  await page.locator('#profile-form [name="name"]').fill('Minh An QA');
  await page.locator('#profile-form [name="birthday"]').fill('1990-01-01');
  await page.locator('#profile-form').getByRole('button',{name:'Lưu thông tin'}).click();
  const downloadEvent=page.waitForEvent('download');
  await page.locator('#export-data').click();
  const download=await downloadEvent;
  expect(download.suggestedFilename()).toMatch(/^an-nhien-.*\.json$/);
  const data=JSON.parse(await readFile((await download.path())!,'utf8'));
  expect(data.schema).toBe(1);
  expect(data.profile.name).toBe('Minh An QA');
  data.profile.name='Hồ sơ khôi phục';
  page.once('dialog',dialog=>dialog.accept());
  await page.locator('#import-data').setInputFiles({name:'qa-restore.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});
  await expect(page.locator('#profile-form [name="name"]')).toHaveValue('Hồ sơ khôi phục');
  await page.reload();
  await expect(page.locator('#profile-form [name="name"]')).toHaveValue('Hồ sơ khôi phục');
});

test('Invalid backup does not overwrite previously saved data', async ({page}) => {
  await page.goto('/ca-nhan/');
  await page.locator('#profile-form [name="name"]').fill('Hồ sơ cần giữ');
  await page.locator('#profile-form').getByRole('button',{name:'Lưu thông tin'}).click();
  await page.locator('#import-data').setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{"schema":999}')});
  await expect(page.locator('#toast')).toContainText(/không đúng|không hợp lệ/i);
  await page.reload();
  await expect(page.locator('#profile-form [name="name"]')).toHaveValue('Hồ sơ cần giữ');
});

