import {writeFileSync} from 'node:fs';
const base=process.argv[2]||'https://annhien.info.vn';
const sitemap=await fetch(`${base}/sitemap.xml`).then(r=>r.text());
const urls=[...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
const rows=[];
for(let i=0;i<urls.length;i+=5)await Promise.all(urls.slice(i,i+5).map(async url=>{
 const response=await fetch(url);const html=await response.text();const head=html.match(/<head\b[^>]*>(.*?)<\/head>/s)?.[1]||'';
 const tags=[...head.matchAll(/<(meta|link)\b[^>]*>/g)].map(m=>Object.fromEntries([...m[0].matchAll(/([\w:-]+)="([^"]*)"/g)].map(a=>[a[1],a[2]])));
 const get=(key,value)=>tags.filter(t=>t[key]===value);
 const issues=[];
 for(const name of ['description','robots','viewport','twitter:card'])if(get('name',name).length!==1)issues.push(`Missing/duplicate ${name}`);
 for(const name of ['og:title','og:description','og:image','og:url','og:type','og:site_name'])if(get('property',name).length!==1)issues.push(`Missing/duplicate ${name}`);
 if((head.match(/<title>/g)||[]).length!==1)issues.push('Missing/duplicate title');
 if(get('rel','canonical').length!==1||get('rel','canonical')[0]?.href!==url)issues.push('Incorrect canonical');
 if(get('name','robots')[0]?.content.includes('noindex'))issues.push('Sitemap URL is noindex');
 if(!get('name','description')[0]?.content.trim())issues.push('Empty description');
 if(!get('property','og:image')[0]?.content.startsWith('https://'))issues.push('Image URL is not absolute HTTPS');
 const scripts=[...head.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)];
 if(!scripts.length)issues.push('Missing JSON-LD');
 for(const s of scripts)try{const schema=JSON.parse(s[1]);if(schema['@graph']?.[1]?.description!==get('name','description')[0]?.content.replace(/&amp;/g,'&').replace(/&quot;/g,'"'))issues.push('Schema description mismatch')}catch{issues.push('Invalid JSON-LD')}
 if(response.status!==200)issues.push(`HTTP ${response.status}`);
 rows.push({url,status:response.status,title:head.match(/<title>(.*?)<\/title>/s)?.[1],description:get('name','description')[0]?.content,issues});
}));
const result={checkedAt:new Date().toISOString(),pages:rows.length,passed:rows.filter(r=>!r.issues.length).length,rows};
writeFileSync('artifacts/head-audit-live.json',JSON.stringify(result,null,2));
console.log(JSON.stringify({pages:result.pages,passed:result.passed,issues:rows.filter(r=>r.issues.length)},null,2));
if(result.passed!==urls.length)process.exitCode=1;
