// Owner-supported switch documented at docs.netlify.com/manage/projects/powered-by-netlify-badge/.
// Edge-injected HTML changes bytes after build and invalidates the offline integrity manifest.
import {spawnSync} from 'node:child_process';
const cli=process.argv[2];
if(!cli?.replaceAll('\\','/').endsWith('/netlify-cli/bin/run.js'))throw Error('Provide the official installed Netlify CLI entrypoint.');
const site='bb43c329-846c-4667-a0ec-78d69630b59f';
const result=spawnSync(process.execPath,[cli,'api','updateSite','--data',JSON.stringify({site_id:site,body:{built_with_badge_enabled:false}})],{encoding:'utf8',maxBuffer:2_000_000});
if(result.status!==0)throw Error(`Netlify update failed: ${result.stderr.slice(0,400)}`);
const updated=JSON.parse(result.stdout);
if(updated.id!==site||updated.name!=='annhieninfo'||updated.built_with_badge_enabled!==false)throw Error('Unexpected site configuration response');
console.log(JSON.stringify({site:updated.name,siteId:updated.id,badgeEnabled:updated.built_with_badge_enabled,hudEnabled:updated.hud_enabled}));
