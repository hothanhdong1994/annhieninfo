import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import books from '../src/data/verified-sutras.json';
import guides from '../src/data/prayer-guides.json';
import astrology from '../src/data/astrology-guide.json';
import listening from '../src/data/listening.json';
import {searchContent}from'../src/lib/search';
test('Additional scriptures retain source checksums, distinct grants and complete readable text',()=>{
 assert.equal(books.books.length,2);
 for(const book of books.books){assert.equal(book.license,'CC BY-SA 4.0');assert.match(book.revisionUrl,/oldid=\d+/);assert.ok(book.paragraphs.length>30);assert.ok(book.paragraphs.every(p=>p.trim()&&!/<\/?(?:script|div|p)\b/.test(p)));assert.equal(createHash('sha256').update(JSON.stringify(book.paragraphs)).digest('hex'),book.paragraphsSha256);assert.ok(searchContent(book.title).some(r=>r.url===`/kinh-phat/${book.id}/`));}
});
test('New prayer guides are complete distinct authored guides, not historical text claims',()=>{
 assert.equal(guides.length,7);assert.equal(new Set(guides.map(g=>g.prayer.join(' '))).size,7);
 for(const guide of guides){assert.ok(guide.sections.length>=2);assert.ok(guide.offerings.length>=5);assert.ok(guide.regionalNotes.length>=2);assert.ok(guide.prayer.length>=4);assert.ok(guide.faqs.length>=2);assert.ok(guide.sources.some(s=>s.url==='/nguon-du-lieu/'));assert.ok(searchContent(guide.title,{category:'Văn khấn'}).some(r=>r.url===`/van-khan/${guide.id}/`));}
});
test('Recording payload exactly matches the licensed source',()=>{
 const r=listening.recordings[0];const bytes=readFileSync('public'+r.src);assert.equal(bytes.length,r.bytes);assert.equal(createHash('sha256').update(bytes).digest('hex'),r.sha256);assert.equal(r.license,'CC BY 4.0');
});
test('Astrology reference covers twelve distinct palaces and fourteen major stars with sources',()=>{
 assert.equal(new Set(astrology.palaces.map(p=>p.name)).size,12);assert.equal(new Set(astrology.stars.map(p=>p.name)).size,14);assert.ok(astrology.inputNotes.length>=5);assert.match(astrology.sectionSources.palaces.url,/iztro/);
});
