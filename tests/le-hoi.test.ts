import test from 'node:test';
import assert from 'node:assert/strict';
import { allFestivals, festivalPages, occurrenceInYear, newAndFullMoons, upcomingFestivals, solarTermDate } from '../src/lib/le-hoi';
import { solarToLunar, lunarToSolar } from '../src/lib/calendar';
import phatPhap from '../src/data/phat-phap.json';
import chua from '../src/data/chua.json';

const get = (id: string) => allFestivals.find((f) => f.id === id)!;

test('mốc 2027 khớp lịch Tết đã biết', () => {
  assert.equal(occurrenceInYear(get('mung-mot-tet'), 2027)?.date, '2027-02-06');
  assert.equal(occurrenceInYear(get('ong-cong-ong-tao'), 2027)?.date, '2027-01-30');
  assert.equal(occurrenceInYear(get('ram-thang-gieng'), 2027)?.date, '2027-02-20');
});

test('mỗi lễ âm lịch quy đổi ngược đúng ngày âm', () => {
  for (const f of allFestivals) {
    if (f.solarTerm !== undefined) continue;
    for (const y of [2026, 2027, 2028]) {
      const occ = occurrenceInYear(f, y);
      if (!occ) {
        // Năm nhuận có thể không có ngày này trong năm dương đó: kiểm tra đúng là không có.
        for (const ly of [y - 1, y]) assert.ok(!(lunarToSolar(f.lunarDay!, f.lunarMonth!, ly) ?? '').startsWith(`${y}-`), `${f.id} ${y}`);
        continue;
      }
      assert.ok(occ.date.startsWith(`${y}-`), `${f.id} ${y} ngày ${occ.date}`);
      const lunar = solarToLunar(occ.date)!;
      assert.equal(lunar.lunarMonth, f.lunarMonth, `${f.id} ${y}`);
      assert.equal(lunar.lunarDay, occ.adjusted ? 29 : f.lunarDay, `${f.id} ${y}`);
    }
  }
});

test('Thanh minh rơi vào 4–5/4 dương', () => {
  for (const y of [2026, 2027, 2028]) {
    const d = solarTermDate(15, y)!;
    assert.match(d, new RegExp(`^${y}-04-0[45]$`));
  }
});

test('mùng 1 là ngày 1 âm, rằm là ngày 15 âm', () => {
  const rows = newAndFullMoons(2027);
  assert.ok(rows.length >= 12);
  for (const r of rows) {
    assert.equal(solarToLunar(r.first)!.lunarDay, 1);
    assert.equal(solarToLunar(r.full)!.lunarDay, 15);
  }
});

test('sự kiện sắp tới sắp theo ngày và không nằm trong quá khứ', () => {
  const list = upcomingFestivals(5, '2026-12-11');
  assert.equal(list.length, 5);
  assert.ok(list.every((u) => u.date >= '2026-12-11'));
  assert.deepEqual(list.map((u) => u.date), [...list.map((u) => u.date)].sort());
  assert.equal(list[0].festival.id, 'ong-cong-ong-tao');
});

test('dữ liệu trang đầy đủ và mã không trùng', () => {
  for (const f of festivalPages) assert.ok(f.about?.length && f.todo?.length && f.related?.length, f.id);
  for (const list of [allFestivals.map((f) => f.id), phatPhap.map((a) => a.id), chua.map((c) => c.id)])
    assert.equal(new Set(list).size, list.length);
  for (const a of phatPhap) assert.ok(a.sections.length && a.faq.length, a.id);
});
