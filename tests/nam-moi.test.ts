import test from 'node:test';
import assert from 'node:assert/strict';
import { branches } from '../src/lib/calendar';
import { relationsToYear, isThaiTue, isTamTai, isKimLau, lunarAge, newYearDates, birthYears, yearBranchIndex, TARGET_YEAR } from '../src/lib/nam-moi';

const yb = yearBranchIndex();
const names = (pred: (i: number) => boolean) => branches.filter((_, i) => pred(i));

test('2027 là năm Mùi', () => {
  assert.equal(TARGET_YEAR, 2027);
  assert.equal(branches[yb], 'Mùi');
});

test('Tuổi phạm Thái Tuế 2027 là Mùi, Sửu, Tuất, Tý', () => {
  const list = names((i) => isThaiTue(relationsToYear(i, yb)));
  assert.deepEqual(new Set(list), new Set(['Mùi', 'Sửu', 'Tuất', 'Tý']));
});

test('Quan hệ thuận 2027: tam hợp Hợi Mão, lục hợp Ngọ', () => {
  const key = (b: string, k: string) => relationsToYear(branches.indexOf(b), yb).some((r) => r.key === k);
  assert.ok(key('Hợi', 'tamhop') && key('Mão', 'tamhop') && key('Ngọ', 'lucHop'));
});

test('Tam tai 2027 gồm Hợi, Mão, Mùi', () => {
  const list = names((i) => isTamTai(i, yb));
  assert.deepEqual(new Set(list), new Set(['Hợi', 'Mão', 'Mùi']));
});

test('Tam tai các năm khác theo nhóm tam hợp', () => {
  // Năm Dần: Thân Tý Thìn tam tai; năm Tuất: Dần Ngọ Tuất; năm Sửu: Tỵ Dậu Sửu
  const at = (year: number) => names((i) => isTamTai(i, yearBranchIndex(year)));
  assert.deepEqual(new Set(at(2022)), new Set(['Thân', 'Tý', 'Thìn']));
  assert.deepEqual(new Set(at(2030)), new Set(['Dần', 'Ngọ', 'Tuất']));
  assert.deepEqual(new Set(at(2021)), new Set(['Tỵ', 'Dậu', 'Sửu']));
});

test('Tuổi mụ và Kim Lâu', () => {
  assert.equal(lunarAge(2000, 2027), 28);
  assert.equal(isKimLau(28), true); // 28 % 9 = 1
  assert.equal(isKimLau(27), false);
  const rows = birthYears(branches.indexOf('Ngọ'));
  assert.ok(rows.every((r) => r.year % 12 === 2026 % 12));
  assert.equal(rows[0].year, 2026);
});

test('Các mốc Tết 2027', () => {
  const d = newYearDates();
  assert.equal(d.first, '2027-02-06');
  assert.equal(d.eve, '2027-02-05');
  assert.equal(d.kitchenGods, '2027-01-30');
  assert.equal(d.fullMoon, '2027-02-20');
});

import { ageTable, hoangOcOf } from '../src/lib/nam-moi';
test('Bảng tuổi làm nhà 2027', () => {
  const r = ageTable(1990, 1990)[0];
  assert.equal(r.age, 38);
  assert.equal(r.kimLau, false); // 38 % 9 = 2
  assert.equal(r.hoangOc, 'Nhì Nghi'); // 38 % 6 = 2
  assert.equal(r.canChi, 'Canh Ngọ');
  assert.equal(r.tamTai, false);
  assert.equal(hoangOcOf(36), 'Lục Hoang Ốc');
  assert.equal(ageTable(1995, 1995)[0].tamTai, true); // Ất Hợi
});
