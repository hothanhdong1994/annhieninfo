import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
const root=path.resolve('dist');
async function files(dir){const out=[];for(const e of await readdir(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory())out.push(...await files(p));else if(e.name.endsWith('.html'))out.push(p);}return out;}
const html=await files(root),missing=[];
let checked=0;
for(const file of html){
 const body=await readFile(file,'utf8');
 for(const [,href] of body.matchAll(/\bhref=["']([^"']+)["']/g)){
  if(!href.startsWith('/')||href.startsWith('//'))continue;
  const pathname=decodeURIComponent(href.split(/[?#]/)[0]);
  if(!pathname)continue;
  const target=path.join(root,pathname);
  let found=false;
  for(const candidate of [target,path.join(target,'index.html')]){try{if((await stat(candidate)).isFile()){found=true;break;}}catch{}}
  checked++;if(!found)missing.push({from:path.relative(root,file),href});
 }
}
console.log(JSON.stringify({pages:html.length,internalHrefChecks:checked,missing},null,2));
if(missing.length)process.exitCode=1;
