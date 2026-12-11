import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseDate, dateKey, todayVietnam, solarToLunar, lunarToSolar,
  activityForDate, candidates,
} from '../src/lib/calendar';

const knownTet = [
  ['1985-01-21', 1985], ['2007-02-17', 2007], ['2024-02-10', 2024],
  ['2025-01-29', 2025], ['2026-02-17', 2026], ['2030-02-02', 2030], ['2053-02-18', 2053],
] as const;

test('Gregorian validation rejects normalized or ambiguous dates', () => {
  for (const value of ['2026-02-31', '2025-02-29', '2026-00-01', '2026-13-01', '2026-01-00', '17/02/2026', '', 'not-a-date']) {
    assert.equal(parseDate(value), null, value);
  }
  assert.equal(dateKey(parseDate('2024-02-29')!), '2024-02-29');
});

test('Vietnam today rolls at UTC 17:00, including the year boundary', () => {
  assert.equal(todayVietnam(new Date('2026-02-16T16:59:59Z')), '2026-02-16');
  assert.equal(todayVietnam(new Date('2026-02-16T17:00:00Z')), '2026-02-17');
  assert.equal(todayVietnam(new Date('2026-12-31T17:00:00Z')), '2027-01-01');
});

test('Vietnam-specific Tet reference dates and pre-Tet birth years', () => {
  for (const [date, year] of knownTet) {
    const result = solarToLunar(date)!;
    assert.deepEqual([result.lunarDay, result.lunarMonth, result.lunarYear, result.leap], [1, 1, year, false], date);
    assert.equal(lunarToSolar(1, 1, year), date);
    const before = parseDate(date)!;
    before.setUTCDate(before.getUTCDate() - 1);
    assert.equal(solarToLunar(before)!.lunarYear, year - 1, `before ${date}`);
  }
  assert.equal(solarToLunar('1990-01-01')!.yearName, 'Kỷ Tỵ');
  assert.equal(solarToLunar('2024-02-10')!.dayCanChi, 'Giáp Thìn');
});

test('Leap February 2023 is distinct from ordinary February', () => {
  const leap = solarToLunar('2023-03-22')!;
  assert.deepEqual([leap.lunarDay, leap.lunarMonth, leap.lunarYear, leap.leap], [1, 2, 2023, true]);
  assert.equal(lunarToSolar(1, 2, 2023, true), '2023-03-22');
  assert.equal(lunarToSolar(1, 2, 2023, false), '2023-02-20');
  assert.equal(lunarToSolar(1, 3, 2023, true), null);
  for (const args of [[0, 1, 2026], [31, 1, 2026], [1, 0, 2026], [1, 13, 2026]] as const) {
    assert.equal(lunarToSolar(args[0], args[1], args[2]), null);
  }
});

test('All supported civil dates round-trip; days outside the range stay unsupported', { timeout: 60_000 }, () => {
  let count = 0;
  for (let time = Date.UTC(1900, 0, 1); time <= Date.UTC(2100, 11, 31); time += 86_400_000) {
    const date = new Date(time);
    const value = solarToLunar(date)!;
    assert.ok(value, date.toISOString());
    assert.ok(value.lunarDay >= 1 && value.lunarDay <= 30);
    assert.ok(value.lunarMonth >= 1 && value.lunarMonth <= 12);
    assert.ok(value.dayBranch >= 0 && value.dayBranch < 12);
    assert.equal(lunarToSolar(value.lunarDay, value.lunarMonth, value.lunarYear, value.leap), dateKey(date));
    assert.equal(value.luckyHours.length, 6);
    assert.equal(new Set(value.luckyHours).size, 6);
    count++;
  }
  assert.equal(count, 73_414);
  assert.equal(solarToLunar('1899-12-31'), null);
  assert.equal(solarToLunar('2101-01-01'), null);
  assert.equal(solarToLunar('2026-02-31'), null);
});

test('Activity calendar uses solar-term boundaries instead of lunar-month number', () => {
  const before = activityForDate('2026-11-06')!;
  const boundary = activityForDate('2026-11-07')!;
  assert.equal(before.solarMonthBranch, 10);
  assert.equal(boundary.solarMonthBranch, 11);
  assert.equal(before.officerName, 'Khai');
  assert.equal(boundary.officerName, 'Khai');
  assert.equal(activityForDate('2023-04-01')!.solarMonthBranch, 3);
  assert.equal(activityForDate('2023-04-07')!.solarMonthBranch, 4);
  assert.equal(solarToLunar('2023-04-01')!.leap, true);
  assert.equal(solarToLunar('2023-04-07')!.leap, true);
});

test('Recommended and avoided work changes by date without inventing missing items', () => {
  const full = activityForDate('2026-11-11')!;
  const balance = activityForDate('2026-11-12')!;
  assert.equal(full.officerName, 'Mãn');
  assert.ok(full.recommended.includes('Khai trương'));
  assert.ok(full.avoid.includes('Cưới hỏi'));
  assert.equal(balance.officerName, 'Bình');
  assert.ok(balance.recommended.includes('Cưới hỏi'));
  const officers = new Set<string>();
  for (let day = 10; day < 22; day++) {
    const value = activityForDate(`2026-11-${day}`)!;
    officers.add(value.officerName);
    assert.equal(value.recommended.filter(item => value.avoid.includes(item)).length, 0);
    if (['Nguy', 'Bế'].includes(value.officerName)) {
      assert.deepEqual(value.recommended, []);
      assert.ok(value.avoid.includes('Việc trọng đại'));
    }
  }
  assert.equal(officers.size, 12);
  assert.equal(activityForDate('1899-12-31'), null);
  assert.equal(activityForDate('2101-01-01'), null);
});

test('Auspicious-day filters only return dates that meet their enabled rules', () => {
  const all = candidates('2026-11-01', '2026-12-31', { excludeTaboo: false });
  const birth = solarToLunar('1990-01-01')!;
  const forbiddenBranch = ((birth.lunarYear + 8) % 12 + 6) % 12;
  const filtered = candidates('2026-11-01', '2026-12-31', { birthday: '1990-01-01' });
  assert.ok(all.length > filtered.length);
  assert.ok(filtered.length > 0);
  for (const value of filtered) {
    assert.ok(value.date >= '2026-11-01' && value.date <= '2026-12-31');
    assert.equal(value.isAuspicious, true);
    assert.equal([3, 7, 13, 18, 22, 27, 5, 14, 23].includes(value.lunarDay), false);
    assert.notEqual(value.dayBranch, forbiddenBranch);
  }
});

test('Lunar festival labels do not repeat in an intercalary month', () => {
  const ordinary = solarToLunar('2020-05-07')!;
  const leap = solarToLunar('2020-06-06')!;
  assert.deepEqual([ordinary.lunarDay, ordinary.lunarMonth, ordinary.leap], [15, 4, false]);
  assert.deepEqual([leap.lunarDay, leap.lunarMonth, leap.leap], [15, 4, true]);
  assert.match(ordinary.holiday || '', /Phật Đản/);
  assert.equal(leap.holiday, null);
});

test('Planner rejects reversed, oversized and invalid-date ranges', () => {
  assert.throws(() => candidates('2026-12-01', '2026-11-01'));
  assert.throws(() => candidates('2026-01-01', '2028-01-01'));
  assert.throws(() => candidates('2026-02-31', '2026-03-15'));
  assert.throws(() => candidates('2026-11-01', '2026-12-01', { birthday: '1990-02-31' }));
});
