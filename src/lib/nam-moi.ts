import { branches, animals, mod, yearCanChi, lunarToSolar, plusDays } from "./calendar";
import elements from "../data/year-elements.json";

/** Năm âm lịch được làm trang riêng (Đinh Mùi). Đổi một chỗ này để làm năm sau. */
export const TARGET_YEAR = 2027;

export const zodiacSlugs = [
  "ty", "suu", "dan", "mao", "thin", "ty-ran",
  "ngo", "mui", "than", "dau", "tuat", "hoi",
] as const;

export type Relation = { key: string; label: string; note: string };

const pairs = (list: [number, number][]) => list.flatMap(([a, b]) => [[a, b], [b, a]] as const);
// Chỉ số theo thứ tự Tý=0 … Hợi=11
const hinhPairs = pairs([[1, 10], [10, 7], [1, 7], [2, 5], [5, 8], [2, 8], [0, 3]]);
const haiPairs = pairs([[0, 7], [1, 6], [2, 5], [3, 4], [8, 11], [9, 10]]);
const phaPairs = pairs([[0, 9], [1, 4], [2, 11], [3, 6], [5, 8], [7, 10]]);
const tamHoi = [[2, 3, 4], [5, 6, 7], [8, 9, 10], [11, 0, 1]];

/** Các quan hệ của một tuổi (chi) với chi của năm, theo quy ước dân gian. */
export function relationsToYear(branch: number, yearBranch: number): Relation[] {
  const out: Relation[] = [];
  if (branch === yearBranch)
    out.push({ key: "tri", label: "Trực Thái Tuế", note: "Trùng với chi của năm, dân gian gọi là “trị Thái Tuế”." });
  if (mod(branch - yearBranch, 12) === 6)
    out.push({ key: "xung", label: "Xung Thái Tuế", note: "Đối xung với chi của năm." });
  if (hinhPairs.some(([a, b]) => a === branch && b === yearBranch))
    out.push({ key: "hinh", label: "Hình Thái Tuế", note: "Nằm trong nhóm tương hình với chi của năm." });
  if (haiPairs.some(([a, b]) => a === branch && b === yearBranch))
    out.push({ key: "hai", label: "Hại Thái Tuế", note: "Là cặp lục hại với chi của năm." });
  if (phaPairs.some(([a, b]) => a === branch && b === yearBranch))
    out.push({ key: "pha", label: "Phá Thái Tuế", note: "Là cặp lục phá với chi của năm." });
  if (branch !== yearBranch && mod(branch - yearBranch, 4) === 0)
    out.push({ key: "tamhop", label: "Tam hợp với năm", note: "Cùng nhóm tam hợp với chi của năm." });
  if (branch !== yearBranch && mod(1 - branch, 12) === yearBranch)
    out.push({ key: "lucHop", label: "Lục hợp với năm", note: "Là cặp lục hợp với chi của năm." });
  if (branch !== yearBranch && tamHoi.some((g) => g.includes(branch) && g.includes(yearBranch)))
    out.push({ key: "tamhoi", label: "Tam hội với năm", note: "Cùng nhóm tam hội theo mùa với chi của năm." });
  return out;
}

/** Tuổi phạm Thái Tuế = trị, xung, hình, hại, phá. */
export const isThaiTue = (relations: Relation[]) =>
  relations.some((r) => ["tri", "xung", "hinh", "hai", "pha"].includes(r.key));

/** Tam tai: ba năm liên tiếp theo nhóm tam hợp của tuổi. */
export function isTamTai(branch: number, yearBranch: number) {
  const k = mod(yearBranch - 2, 12); // Dần = 0
  const last = (2 + Math.floor(k / 3) * 3 + 2) % 12;
  return mod(branch, 4) === mod(last, 4);
}

/** Tuổi mụ (âm lịch) của người sinh năm `birthYear` trong năm `year`. */
export const lunarAge = (birthYear: number, year = TARGET_YEAR) => year - birthYear + 1;

/** Kim Lâu theo tuổi mụ: chia 9 dư 1, 3, 6 hoặc 8. */
export const isKimLau = (age: number) => [1, 3, 6, 8].includes(age % 9);

export const elementOfYear = (year: number) =>
  elements.values[mod(year - elements.cycleStartsAt, 60)].element;

export interface BirthYearRow {
  year: number;
  canChi: string;
  element: string;
  age: number;
  kimLau: boolean;
}

/** Các năm sinh của một con giáp từ 1936 đến năm trước năm mục tiêu. */
export function birthYears(branch: number, target = TARGET_YEAR): BirthYearRow[] {
  const rows: BirthYearRow[] = [];
  for (let y = target - 1; y >= 1936; y--) {
    if (mod(y - 4, 12) !== branch) continue;
    const age = lunarAge(y, target);
    rows.push({ year: y, canChi: yearCanChi(y), element: elementOfYear(y), age, kimLau: isKimLau(age) });
  }
  return rows;
}

export const yearBranchIndex = (year = TARGET_YEAR) => mod(year - 4, 12);

export function newYearDates(year = TARGET_YEAR) {
  const first = lunarToSolar(1, 1, year);
  if (!first) throw Error("Không tính được mùng Một Tết " + year);
  return {
    kitchenGods: lunarToSolar(23, 12, year - 1),
    eve: plusDays(first, -1),
    first,
    second: plusDays(first, 1),
    third: plusDays(first, 2),
    fullMoon: lunarToSolar(15, 1, year),
  };
}

export const animalOf = (branch: number) => animals[branch];
export const branchName = (i: number) => branches[i];

/** Hoang Ốc theo tuổi mụ chia 6: dư 1..5, dư 0 là Lục Hoang Ốc. */
export const hoangOcNames = ["Lục Hoang Ốc", "Nhất Cát", "Nhì Nghi", "Tam Địa Sát", "Tứ Tấn Tài", "Ngũ Thọ Tử"] as const;
export const hoangOcOf = (age: number) => hoangOcNames[age % 6];
export const isHoangOcBad = (age: number) => [0, 3, 5].includes(age % 6);

export interface AgeRow {
  year: number;
  canChi: string;
  animal: string;
  age: number;
  kimLau: boolean;
  hoangOc: string;
  hoangOcBad: boolean;
  tamTai: boolean;
}

/** Bảng tuổi theo năm sinh cho việc làm nhà, cưới hỏi trong năm `target`. */
export function ageTable(from: number, to: number, target = TARGET_YEAR): AgeRow[] {
  const rows: AgeRow[] = [];
  for (let y = from; y <= to; y++) {
    const b = mod(y - 4, 12);
    const age = lunarAge(y, target);
    rows.push({
      year: y, canChi: yearCanChi(y), animal: animals[b], age,
      kimLau: isKimLau(age), hoangOc: hoangOcOf(age), hoangOcBad: isHoangOcBad(age),
      tamTai: isTamTai(b, yearBranchIndex(target)),
    });
  }
  return rows;
}
