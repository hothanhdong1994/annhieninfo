import test from'node:test';import assert from'node:assert/strict';
import {yearOverview}from'../src/lib/year-overview';
test('Year-only lookup returns grounded general information without fabricating a natal chart',()=>{
 const r=yearOverview('1990','','2026-11-13');assert.equal(r.canChi,'Canh Ngọ');assert.equal(r.animal,'Ngựa');assert.equal(r.element,'Thổ');assert.equal(r.lunarAge,37);assert.equal(r.direction,'');assert.deepEqual(r.triad,['Ngọ','Tuất','Dần']);assert.equal(r.pair,'Mùi');assert.equal(r.opposite,'Tý');assert.ok(!('palaces'in r));
});
test('Gender adds declared polarity/direction without changing year-only zodiac or element',()=>{
 const m=yearOverview(1990,'male','2026-11-13'),f=yearOverview(1990,'female','2026-11-13');assert.equal(m.genderLabel,'Dương nam');assert.equal(m.direction,'Thuận');assert.equal(f.genderLabel,'Dương nữ');assert.equal(f.direction,'Nghịch');assert.equal(m.element,f.element);
});
test('Year cycles, Vietnam cat and lunar-age year boundary stay consistent',()=>{
 for(let year=1900;year<=1966;year++){const a=yearOverview(year,'','2026-11-13'),b=yearOverview(year+60,'','2026-11-13');assert.equal(a.canChi,b.canChi);assert.equal(a.element,b.element);}
 assert.equal(yearOverview(2023,'','2026-11-13').animal,'Mèo');assert.equal(yearOverview(1990,'','2026-02-16').lunarAge,36);assert.equal(yearOverview(1990,'','2026-02-17').lunarAge,37);
});
test('Year-only input rejects missing, malformed and unsupported years',()=>{
 for(const value of['','90','1990.1','1e3','1899','2027','NaN'])assert.throws(()=>yearOverview(value,'','2026-11-13'));assert.throws(()=>yearOverview(1990,'unknown','2026-11-13'));
});
