import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const ids=['ong-cong-ong-tao','tat-nien','giao-thua','mung-mot-tet','mung-hai-tet','hoa-vang'];
test('Six Tet guides contain original attributed prayers, substantive preparation and sources',async()=>{
 const guides=JSON.parse(await readFile(new URL('../src/data/tet-guides.json',import.meta.url),'utf8'));
 assert.equal(Array.isArray(guides),true);assert.deepEqual(guides.map((g:any)=>g.id).sort(),[...ids].sort());
 const urls=new Set();for(const g of guides){urls.add(`/tet/${g.id}/`);assert.ok(g.title.length>5&&g.description.length>30&&g.intro.length>60);assert.ok(g.sections.length>=2);for(const s of g.sections){assert.ok(s.heading&&s.paragraphs.length);assert.ok(s.paragraphs.join(' ').length>100);}
 assert.ok(g.offerings.length>=4);assert.equal(new Set(g.offerings.map((o:any)=>o.id)).size,g.offerings.length);for(const o of g.offerings)assert.ok(o.id&&o.label.length>3);
 assert.ok(g.regionalNotes.length&&g.prayer.length>=4&&g.faqs.length>=2&&g.sources.length);assert.match(g.prayer.join(' '),/\{ten\}/);assert.match(g.prayer.join(' '),/\{diaChi\}/);for(const s of g.sources){assert.ok(s.title);assert.match(s.url,/^https:\/\//);}assert.match(g.updatedAt,/^\d{4}-\d{2}-\d{2}$/);
 const serialized=JSON.stringify(g);assert.doesNotMatch(serialized,/TODO|lorem ipsum|đang cập nhật/i);
 }assert.equal(urls.size,6);
 const component=await readFile(new URL('../src/components/TetGuideContent.astro',import.meta.url),'utf8');assert.match(component,/tự biên soạn/);assert.match(component,/không phải bản văn cổ/);
});
