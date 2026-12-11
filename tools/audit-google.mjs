import {spawnSync} from 'node:child_process';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
const phase=process.argv[2]||'before';
mkdirSync('artifacts',{recursive:true});
const results=[];
for(const [name,path] of [['calendar','lich-viet/'],['prayers','van-khan/'],['astrology','tu-vi/'],['planner','ngay-tot/']]) {
 const file=`artifacts/seo-${name}-mobile-${phase}.json`;
 const run=spawnSync('npx.cmd',['--yes','lighthouse@12.8.2',`https://annhien.info.vn/${path}`,'--chrome-flags=--headless --no-sandbox','--output=json',`--output-path=${file}`,'--quiet'],{shell:true,stdio:'inherit',env:{...process.env,CHROME_PATH:'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'}});
 if(run.status!==0)throw Error(`Lighthouse failed: ${name}`);
 const r=JSON.parse(readFileSync(file,'utf8'));
 const row={name,url:r.finalDisplayedUrl,at:r.fetchTime,version:r.lighthouseVersion,scores:Object.fromEntries(Object.entries(r.categories).map(([k,v])=>[k,Math.round(v.score*100)])),lcp:r.audits['largest-contentful-paint'].numericValue,cls:r.audits['cumulative-layout-shift'].numericValue,tbt:r.audits['total-blocking-time'].numericValue,issues:Object.values(r.audits).filter(a=>a.score!==null&&a.score<0.9).map(a=>({id:a.id,title:a.title,value:a.displayValue}))};
 results.push(row); console.log(JSON.stringify(row));
 writeFileSync(`artifacts/google-audit-${phase}.json`,JSON.stringify(results,null,2));
}
