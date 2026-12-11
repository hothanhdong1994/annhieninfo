import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('Only approved scripture is bundled; unverified references stay external and non-offline', async () => {
  const data=JSON.parse(await readFile(new URL('../src/data/extra-sutras.json',import.meta.url),'utf8'));
  assert.equal(data.books.length,0,'No added legacy translation currently has verified redistribution permission');
  assert.equal(data.externalReferences.length,10);
  const ids=new Set<string>();
  for(const item of data.externalReferences){
    assert.ok(item.title && item.translator && item.originalTitle);
    assert.equal(item.language,'vi');
    assert.equal(item.availableOffline,false);
    assert.equal(item.readingMode,'external-source');
    assert.equal(item.rightsStatus,'unverified-redistribution');
    assert.match(item.sourceUrl,/^https:\/\/suttacentral\.net\/[^/]+\/vi\/minh_chau$/);
    assert.equal(ids.has(item.id),false);ids.add(item.id);
    assert.equal(typeof item.body,'undefined');
    assert.equal(typeof item.text,'undefined');
  }
});

test('Bundled Phap Cu has 26 chapters, all 423 distinct verses, and attribution',async()=>{
  const book=JSON.parse(await readFile(new URL('../src/data/phap-cu.json',import.meta.url),'utf8'));
  assert.equal(book.chapters.length,26);
  assert.match(book.license,/CC0/);
  assert.ok(book.source && book.sourceUrl && book.translator);
  const verses=new Map<number,string[]>();
  for(const chapter of book.chapters){
    assert.match(chapter.sourceUrl,/^https:\/\/suttacentral\.net\//);
    for(const segment of chapter.segments){
      if(segment.id.includes(':0'))continue;
      const number=Number(/^dhp(\d+):/.exec(segment.id)?.[1]);
      assert.ok(number>=1 && number<=423);
      const lines=verses.get(number)||[];lines.push(segment.text);verses.set(number,lines);
    }
  }
  assert.equal(verses.size,423);
  for(let i=1;i<=423;i++)assert.ok((verses.get(i)||[]).join('').trim().length>0,`verse ${i}`);
});
