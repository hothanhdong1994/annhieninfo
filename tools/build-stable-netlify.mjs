import {spawnSync} from 'node:child_process';
import {resolve} from 'node:path';
import {existsSync,readFileSync} from 'node:fs';
const root=resolve(import.meta.dirname,'..');
const snapshot=resolve(root,'review/source');
const output=resolve(root,'release/netlify-stable');
if(!output.startsWith(root+'/') && !output.startsWith(root+'\\')) throw Error('Output outside project');
if(!existsSync(resolve(snapshot,'src/pages/tet/index.astro'))) throw Error('Stable reviewed source missing');
const result=spawnSync(process.execPath,[resolve(root,'node_modules/astro/bin/astro.mjs'),'build','--outDir',output],{
 cwd:snapshot,env:{...process.env,PUBLIC_SITE_URL:'https://annhien.info.vn'},stdio:'inherit',
});
if(result.status!==0) process.exit(result.status??1);
if(existsSync(resolve(snapshot,'src/pages/offline.astro'))){
 const offline=spawnSync(process.execPath,[resolve(root,'tools/build-offline.mjs'),output],{cwd:snapshot,stdio:'inherit'});
 if(offline.status!==0)process.exit(offline.status??1);
}
const html=readFileSync(resolve(output,'index.html'),'utf8');
if(!html.includes('https://annhien.info.vn/')) throw Error('Missing canonical');
if(!html.includes('content="index,follow"')) throw Error('Unexpected preview noindex');
console.log('Stable Netlify build verified:',output);
