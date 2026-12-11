import {spawnSync} from 'node:child_process';
const cli='C:/Users/Admin/AppData/Local/npm-cache/_npx/656bbd58a95685e2/node_modules/netlify-cli/bin/run.js';
const zone='6af6b95718e03c3395179df8';
const value='google-site-verification=ZwzJUPKwX2rWcJihXDZdVGiWmBxKCh-O33nvR-MsaXc';
function api(method,data){const r=spawnSync(process.execPath,[cli,'api',method,'--data',JSON.stringify(data)],{encoding:'utf8'});if(r.status!==0)throw Error(r.stderr||r.stdout);return JSON.parse(r.stdout);}
const records=api('getDnsRecords',{zone_id:zone});
const existing=records.find(r=>r.type==='TXT'&&r.hostname==='annhien.info.vn'&&r.value===value);
const record=existing||api('createDnsRecord',{zone_id:zone,body:{type:'TXT',hostname:'annhien.info.vn',value,ttl:300}});
console.log(JSON.stringify({alreadyPresent:!!existing,record},null,2));
