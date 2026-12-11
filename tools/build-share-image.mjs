// Render a code-native brand card from existing licensed project assets.
import {chromium} from '@playwright/test';
import {readFile,mkdir} from 'node:fs/promises';
const data=async(path,type)=>`data:${type};base64,${(await readFile(path)).toString('base64')}`;
const [font,bold,paper,logo]=await Promise.all([data('public/assets/fonts/BeVietnamPro-Regular.woff2','font/woff2'),data('public/assets/fonts/BeVietnamPro-Bold.woff2','font/woff2'),data('public/assets/design/paper-lotus-v1.webp','image/webp'),data('public/assets/icons/lotus.svg','image/svg+xml')]);
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try {
 const page=await browser.newPage({viewport:{width:1200,height:630},deviceScaleFactor:1});
 await page.setContent(`<!doctype html><html lang="vi"><meta charset="utf-8"><style>
 @font-face{font-family:Be;src:url('${font}')}@font-face{font-family:Be;src:url('${bold}');font-weight:700}
 *{box-sizing:border-box}body{margin:0;width:1200px;height:630px;color:#713d2c;font-family:Be;position:relative;overflow:hidden;background:#f3e8d2 url('${paper}') right bottom/1200px 1800px no-repeat}
 .wash{position:absolute;inset:0;background:linear-gradient(90deg,#fff8e9e8 0%,#fff8e9c4 45%,#fff8e900 75%)}
 .sun{position:absolute;right:95px;top:55px;width:260px;height:260px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#f5d897a8,#c6a66b12);border:1px solid #c6a66b60}
 main{position:absolute;inset:48px 62px 110px;z-index:1}.eyebrow{display:flex;align-items:center;gap:18px;font-size:21px;letter-spacing:2px}.eyebrow img{width:72px;height:72px}
 h1{font-size:104px;letter-spacing:-3px;line-height:1.3;margin:23px 0 13px;font-weight:700}.rule{width:82px;height:4px;background:#a33d32;margin:24px 0}
 .intro{font-size:30px;line-height:1.65;margin:0;max-width:700px}.domain{font-size:22px;color:#536b50;margin-top:20px}
 footer{position:absolute;bottom:0;left:0;right:0;height:82px;background:#713d2c;color:#fff4dd;display:flex;align-items:center;justify-content:center;gap:28px;font-size:25px}
 footer i{width:5px;height:5px;border-radius:50%;background:#c6a66b}
 </style><div class="wash"></div><div class="sun"></div><main><div class="eyebrow"><img src="${logo}" alt="">GIỮ NÉT XƯA · SỐNG AN NHIÊN</div><h1>AN NHIÊN</h1><div class="rule"></div><p class="intro">Lịch Việt trong tầm tay.<br>Một khoảng an nhiên mỗi ngày.</p><p class="domain">annhien.info.vn</p></main><footer><span>Lịch âm dương</span><i></i><span>Văn khấn</span><i></i><span>Tử vi</span><i></i><span>Xem ngày tốt</span></footer></html>`);
 await page.evaluate(()=>document.fonts.ready);
 await mkdir('public/assets/social',{recursive:true});
 await page.screenshot({path:'public/assets/social/an-nhien-v2.jpg',type:'jpeg',quality:92});
 console.log('Created share card: 1200×630 JPEG');
}finally{await browser.close()}
