import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyData, validateData } from '../src/lib/store';

test('Backup validation rejects unrelated or future schema versions', () => {
  for (const value of [null, [], 'data', {}, {schema: 2}]) assert.throws(() => validateData(value));
});

test('Restored data keeps valid user records and removes invalid dates and duplicate day keys', () => {
  const data = validateData({ ...emptyData(), profile: {name:'Minh An',birthday:'1990-01-01'}, days: [
    {date:'2026-12-01',title:'Hẹn đầu',note:'Một'},
    {date:'2026-12-01',title:'Hẹn đã sửa',note:'Hai'},
    {date:'2026-02-31',title:'Ngày sai',note:''},
    {date:'1800-01-01',title:'Ngoài phạm vi',note:''},
    {date:'2026-12-02',title:'',note:'Không có tên'},
  ] });
  assert.deepEqual(data.profile,{name:'Minh An',birthday:'1990-01-01'});
  assert.deepEqual(data.days,[{date:'2026-12-01',title:'Hẹn đã sửa',note:'Hai'}]);
});

test('Restored settings and reading controls remain in their supported ranges', () => {
  const data=validateData({ ...emptyData(),settings:{scale:100,paper:false,guide:false,quote:false},readerSize:100 });
  assert.equal(data.settings.scale,1.3);
  assert.equal(data.readerSize,32);
  assert.equal(data.settings.paper,false);
  assert.equal(data.settings.guide,false);
  assert.equal(data.settings.quote,false);
  const nonFinite=validateData({ ...emptyData(),settings:{scale:NaN},readerSize:NaN });
  assert.equal(nonFinite.settings.scale,1);
  assert.equal(nonFinite.readerSize,20);
});

test('Chat retention is bounded and identifiers are validated without inventing records', () => {
  const data=validateData({ ...emptyData(),messages:Array.from({length:80},(_,i)=>({text:`Tin ${i}`,isUser:i%2===0})),
    bookmarks:['dhp1-20','dhp1-20','../../../bad',''],favorites:['b5vRXgNmpwY','b5vRXgNmpwY','not a video'] });
  assert.equal(data.messages.length,60);
  assert.equal(data.messages[0].text,'Tin 20');
  assert.deepEqual(data.bookmarks,['dhp1-20']);
  assert.deepEqual(data.favorites,['b5vRXgNmpwY']);
});
