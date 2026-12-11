import {spawnSync} from 'node:child_process';
import {resolve} from 'node:path';
const root=resolve(import.meta.dirname,'..');
for(const [script,args,env] of [
 ['node_modules/astro/bin/astro.mjs',['build','--outDir','.qa-production'],{...process.env,PUBLIC_SITE_URL:'https://qa.an-nhien.invalid'}],
 ['tools/build-offline.mjs',['.qa-production'],process.env],
 ['tools/check-production-seo.mjs',[],process.env],
]){
 const result=spawnSync(process.execPath,[resolve(root,script),...args],{cwd:root,env,stdio:'inherit'});
 if(result.status!==0)process.exit(result.status??1);
}
