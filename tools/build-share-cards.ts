// Render per-page share cards (1200x630) for the 2027 pages. Run: npx tsx tools/build-share-cards.ts
import { chromium } from '@playwright/test';
import { readFile, mkdir } from 'node:fs/promises';
import { branches, animals } from '../src/lib/calendar';
import { zodiacSlugs, relationsToYear, isThaiTue, isTamTai, yearBranchIndex, newYearDates } from '../src/lib/nam-moi';

const data = async (path: string, type: string) => `data:${type};base64,${(await readFile(path)).toString('base64')}`;
const [font, bold, paper, logo] = await Promise.all([
  data('public/assets/fonts/BeVietnamPro-Regular.woff2', 'font/woff2'),
  data('public/assets/fonts/BeVietnamPro-Bold.woff2', 'font/woff2'),
  data('public/assets/design/paper-lotus-v1.webp', 'image/webp'),
  data('public/assets/icons/lotus.svg', 'image/svg+xml'),
]);
interface Card { file: string; eyebrow: string; title: string; sub: string; chips?: string[] }
const yb = yearBranchIndex();
const d = newYearDates();
const [, fm, fd] = d.first.split('-');
const cards: Card[] = [
  { file: 'tet-2027', eyebrow: 'TẾT NGUYÊN ĐÁN ĐINH MÙI', title: 'Tết 2027', sub: `Mùng 1 Tết: thứ Bảy, ${Number(fd)}/${Number(fm)}/2027`, chips: ['Giao thừa 5/2', 'Ông Táo 30/1', 'Rằm 20/2'] },
  { file: 'tu-vi-2027', eyebrow: 'NĂM ĐINH MÙI · 2027', title: 'Tử vi 2027', sub: '12 con giáp: tuổi nào phạm Thái Tuế, tam tai?' },
  { file: 'lam-nha-2027', eyebrow: 'NĂM ĐINH MÙI · 2027', title: 'Tuổi làm nhà, cưới hỏi', sub: 'Kim Lâu · Hoang Ốc · Tam Tai theo năm sinh' },
  { file: 'ngay-tot-2027', eyebrow: 'NGÀY TỐT THAM KHẢO', title: 'Ngày tốt 2027', sub: 'Khai trương · Cưới hỏi · Nhập trạch · Xuất hành' },
  { file: 'le-hoi-2027', eyebrow: 'LỄ HỘI · NGÀY LỄ', title: 'Lịch lễ hội 2027', sub: 'Phật Đản · Đoan Ngọ · Vu Lan · hội chùa Hương, Yên Tử', chips: ['Ngày dương lịch', 'Ý nghĩa', 'Cách chuẩn bị'] },
  { file: 'lich-phat-giao-2027', eyebrow: 'LỊCH PHẬT GIÁO · ĐINH MÙI', title: 'Lịch Phật giáo 2027', sub: 'Mùng 1, ngày rằm và các ngày vía Phật, Bồ Tát' },
  { file: 'phat-phap', eyebrow: 'TÌM HIỂU PHẬT PHÁP', title: 'Phật pháp cơ bản', sub: 'Quy y, ngũ giới, đi chùa, niệm Phật cho người mới' },
  { file: 'chua', eyebrow: 'ĐI CHÙA, HÀNH HƯƠNG', title: 'Danh bạ chùa', sub: 'Chùa Hương · Yên Tử · Thiên Mụ · Bái Đính và nhiều nơi khác' },
  ...zodiacSlugs.map((slug, i) => {
    const rel = relationsToYear(i, yb);
    const chips = [isThaiTue(rel) ? 'Phạm Thái Tuế' : 'Không phạm Thái Tuế'];
    if (isTamTai(i, yb)) chips.push('Tam tai');
    return { file: `tu-vi-2027-${slug}`, eyebrow: `TỬ VI 2027 · CON ${animals[i].toUpperCase()}`, title: `Tuổi ${branches[i]} năm 2027`, sub: 'Năm Đinh Mùi: Thái Tuế, tam tai, tuổi mụ', chips } as Card;
  }),
];
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
try {
  await mkdir('public/assets/social/cards', { recursive: true });
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  for (const c of cards) {
    await page.setContent(`<!doctype html><html lang="vi"><meta charset="utf-8"><style>
 @font-face{font-family:Be;src:url('${font}')}@font-face{font-family:Be;src:url('${bold}');font-weight:700}
 *{box-sizing:border-box}body{margin:0;width:1200px;height:630px;color:#713d2c;font-family:Be;position:relative;overflow:hidden;background:#f3e8d2 url('${paper}') right bottom/1200px 1800px no-repeat}
 .wash{position:absolute;inset:0;background:linear-gradient(90deg,#fff8e9ee 0%,#fff8e9d0 55%,#fff8e900 90%)}
 main{position:absolute;inset:48px 62px 110px;z-index:1}.eyebrow{display:flex;align-items:center;gap:16px;font-size:24px;letter-spacing:2px}.eyebrow img{width:64px;height:64px}
 h1{font-size:92px;letter-spacing:-2px;line-height:1.2;margin:26px 0 10px;font-weight:700;max-width:1000px}.rule{width:82px;height:4px;background:#a33d32;margin:18px 0}
 .sub{font-size:34px;line-height:1.5;margin:0;max-width:900px}.chips{display:flex;gap:14px;margin-top:26px}.chips span{background:#713d2c;color:#fff4dd;border-radius:999px;padding:8px 22px;font-size:26px}
 footer{position:absolute;bottom:0;left:0;right:0;height:82px;background:#713d2c;color:#fff4dd;display:flex;align-items:center;justify-content:center;gap:28px;font-size:26px}
 </style><div class="wash"></div><main><div class="eyebrow"><img src="${logo}" alt="">${esc(c.eyebrow)}</div><h1>${esc(c.title)}</h1><div class="rule"></div><p class="sub">${esc(c.sub)}</p>${c.chips ? `<div class="chips">${c.chips.map((x) => `<span>${esc(x)}</span>`).join('')}</div>` : ''}</main><footer><span>AN NHIÊN</span><span>·</span><span>annhien.info.vn</span></footer></html>`);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: `public/assets/social/cards/${c.file}.jpg`, type: 'jpeg', quality: 82 });
  }
  console.log('Created', cards.length, 'share cards');
} finally { await browser.close(); }
