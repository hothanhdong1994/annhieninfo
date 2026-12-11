import {writeFileSync} from 'node:fs';
const origin='https://annhien.info.vn';
const sitemap=await fetch(`${origin}/sitemap.xml`).then(r=>r.text());
const urls=[...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
const rows=[];
for(let i=0;i<urls.length;i+=6) await Promise.all(urls.slice(i,i+6).map(async url=>{
 const r=await fetch(url); const html=await r.text();
 const tag=(re)=>html.match(re)?.[1]||'';
 const row={url,status:r.status,title:tag(/<title>(.*?)<\/title>/s),description:tag(/<meta name="description" content="([^"]*)"/),canonical:tag(/<link rel="canonical" href="([^"]*)"/),robots:tag(/<meta name="robots" content="([^"]*)"/),h1:(html.match(/<h1[ >]/g)||[]).length,lang:tag(/<html[^>]*lang="([^"]*)"/),schemaValid:true};
 for(const m of html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs))try{JSON.parse(m[1])}catch{row.schemaValid=false}
 rows.push(row);
}));
const issues=rows.filter(r=>r.status!==200||r.canonical!==r.url||!r.description||!r.title||r.h1!==1||r.lang!=='vi'||!r.schemaValid||r.robots.includes('noindex'));
const duplicateTitles=rows.filter((r,i)=>rows.findIndex(x=>x.title===r.title)!==i).map(r=>r.url);
const redirects=[];
for(const url of ['http://annhien.info.vn/','https://www.annhien.info.vn/','https://annhieninfo.netlify.app/'])try{const r=await fetch(url,{redirect:'manual'});redirects.push({url,status:r.status,location:r.headers.get('location')})}catch(e){redirects.push({url,error:String(e)})}
const result={checkedAt:new Date().toISOString(),pages:rows.length,issues,duplicateTitles,redirects,rows};
writeFileSync('artifacts/live-seo-crawl.json',JSON.stringify(result,null,2));
console.log(JSON.stringify({...result,rows:undefined},null,2));
