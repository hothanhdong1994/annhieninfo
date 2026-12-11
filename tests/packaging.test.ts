import test from 'node:test';
import assert from 'node:assert/strict';
import{spawnSync}from'node:child_process';
import{resolve}from'node:path';
import{existsSync}from'node:fs';
const archive=resolve(process.env.AN_NHIEN_DEPLOY_ZIP||'review/AN-NHIEN-Netlify-FIX.zip');
test('Netlify deployment archive uses portable paths and contains every referenced local HTML/CSS asset and route',{skip:!existsSync(archive)&&'Không có file ZIP deploy (không nằm trong repo)'},()=>{
 const source=String.raw`
import zipfile,re,json,sys,posixpath
from urllib.parse import urlsplit,unquote
z=zipfile.ZipFile(sys.argv[1]); names=z.namelist(); available=set(names); problems=[]
for name in [entry.orig_filename for entry in z.infolist()]:
 if chr(92) in name or name.startswith('/') or '..' in name.split('/') or not name.isascii(): problems.append('Nonportable entry: '+name)
if len(names)!=len(available): problems.append('Duplicate entries')
if z.testzip(): problems.append('CRC failure')
for required in ['index.html','assets/icons/lotus.svg','tet/index.html','tet/giao-thua/index.html','lich-viet/index.html','tim-kiem/index.html','sw.js','offline-manifest.json']:
 if required not in available: problems.append('Missing required file: '+required)
def check(origin,target):
 u=urlsplit(target)
 if u.scheme or u.netloc or not u.path: return
 path=unquote(u.path)
 path=path.lstrip('/') if path.startswith('/') else posixpath.normpath(posixpath.join(posixpath.dirname(origin),path))
 if path in ('','.'): path='index.html'
 if path.endswith('/'): path+='index.html'
 if path not in available and path+'/index.html' not in available: problems.append(origin+' -> '+target)
for name in names:
 if name.endswith('.html'):
  text=z.read(name).decode('utf-8')
  for url in re.findall(r'(?:href|src)=["\x27]([^"\x27]+)',text): check(name,url)
 if name.endswith('.css'):
  for url in re.findall(r'url\(["\x27]?([^\)"\x27]+)',z.read(name).decode('utf-8')): check(name,url)
print(json.dumps({'entries':len(names),'html':sum(n.endswith('.html') for n in names),'problems':problems},ensure_ascii=False))
`;
 const python=process.env.AN_NHIEN_PYTHON || 'py';
 const pythonArgs=process.env.AN_NHIEN_PYTHON ? ['-c',source,archive] : ['-3','-c',source,archive];
 const result=spawnSync(python,pythonArgs,{encoding:'utf8'});assert.equal(result.status,0,result.stderr);const output=JSON.parse(result.stdout);assert.deepEqual(output.problems,[]);assert.ok(output.entries>140);assert.ok(output.html>90);
});




