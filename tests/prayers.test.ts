import test from 'node:test';
import assert from 'node:assert/strict';
import prayers from '../src/data/prayers.json';
import culture from '../src/data/culture.json';
import tet from '../src/data/tet-guides.json';
test('Prayer hub has three authored originals and six canonical Tet references, without duplicate publications', () => {
  assert.equal(prayers.length, 3);
  assert.equal(tet.length, 6);
  const urls = [...prayers.map(p => `/van-khan/${p.id}/`), ...tet.map(p => `/tet/${p.id}/#tet-prayer`)];
  assert.equal(new Set(urls).size, 9);
  assert.deepEqual(prayers.map(p => p.group), ['Hằng tháng', 'Hằng tháng', 'Đầu năm']);
  for (const prayer of prayers) {
    const source = culture.find(item => item.id === prayer.sourceId);
    assert.ok(source);
    assert.match(source.sourceTitle, /An Nhiên tự biên soạn/);
    const paragraphs = source.body.split(/\n\s*\n/);
    assert.equal(paragraphs.slice(0, 4).length, 4);
    assert.ok(paragraphs.slice(0, 4).every(line => line.length > 15));
    assert.doesNotMatch(paragraphs.slice(0, 4).join(' '), /Cách dùng:|Bài này do|Bài do An Nhiên/);
  }
});
