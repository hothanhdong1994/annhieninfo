import festivals from "../data/le-hoi.json";
import terms from "../data/solar-terms.json";
import { lunarToSolar, solarToLunar, todayVietnam } from "./calendar";

export interface Festival {
  id: string;
  name: string;
  kind: "le" | "phat" | "hoi" | "via";
  lunarDay?: number;
  lunarMonth?: number;
  solarTerm?: number;
  short: string;
  page: boolean;
  href?: string;
  place?: string;
  span?: string;
  about?: string[];
  todo?: string[];
  related?: { label: string; url: string }[];
  extraDates?: { label: string; lunarDay: number; lunarMonth: number }[];
}

export const allFestivals = festivals as Festival[];
export const festivalPages = allFestivals.filter((f) => f.page);
export const kindLabel: Record<Festival["kind"], string> = {
  le: "Lễ, tết dân gian",
  phat: "Lễ Phật giáo",
  hoi: "Lễ hội",
  via: "Ngày vía",
};

/** Ngày dương (UTC+7) của tiết khí có kinh độ `longitude` trong năm dương `year`. */
export function solarTermDate(longitude: number, year: number): string | null {
  const hit = (terms as { terms: { date: string; longitude: number }[] }).terms.find(
    (t) => t.longitude === longitude && t.date.startsWith(`${year}-`),
  );
  return hit ? hit.date.slice(0, 10) : null;
}

export interface Occurrence {
  date: string;
  lunarYear: number;
  /** Ngày 30 âm lịch không tồn tại nên dùng ngày cuối tháng (29). */
  adjusted: boolean;
}

/** Ngày dương của lễ rơi vào năm dương `year` (tra theo lịch Việt Nam UTC+7). */
export function occurrenceInYear(f: Festival, year: number): Occurrence | null {
  if (f.solarTerm !== undefined) {
    const date = solarTermDate(f.solarTerm, year);
    return date ? { date, lunarYear: year, adjusted: false } : null;
  }
  if (!f.lunarDay || !f.lunarMonth) return null;
  for (const lunarYear of [year, year - 1]) {
    let date = lunarToSolar(f.lunarDay, f.lunarMonth, lunarYear);
    let adjusted = false;
    if (!date && f.lunarDay === 30) {
      date = lunarToSolar(29, f.lunarMonth, lunarYear);
      adjusted = !!date;
    }
    if (date && date.startsWith(`${year}-`)) return { date, lunarYear, adjusted };
  }
  return null;
}

export function lunarText(f: Festival): string {
  if (f.solarTerm !== undefined) return "Tiết khí (khoảng 4–5/4 dương)";
  return `${f.lunarDay}/${f.lunarMonth} âm lịch`;
}

export function weekdayOf(key: string): string {
  return solarToLunar(key)?.weekday ?? "";
}

export function fmtDate(key: string): string {
  const [y, m, d] = key.split("-").map(Number);
  return `${weekdayOf(key)}, ${d}/${m}/${y}`;
}

export interface Upcoming {
  festival: Festival;
  date: string;
  adjusted: boolean;
}

/** Các dịp sắp tới kể từ `from`, sắp theo ngày. */
export function upcomingFestivals(limit = 6, from = todayVietnam()): Upcoming[] {
  const year = Number(from.slice(0, 4));
  const out: Upcoming[] = [];
  for (const f of allFestivals) {
    if (f.kind === "via") continue;
    for (const y of [year, year + 1]) {
      const occ = occurrenceInYear(f, y);
      if (occ && occ.date >= from) {
        out.push({ festival: f, date: occ.date, adjusted: occ.adjusted });
        break;
      }
    }
  }
  return out.sort((a, b) => a.date.localeCompare(b.date)).slice(0, limit);
}

export interface MonthRow {
  lunarYear: number;
  lunarMonth: number;
  leap: boolean;
  first: string;
  full: string;
}

/** Mùng 1 và rằm của các tháng âm lịch rơi trong năm dương `year`. */
export function newAndFullMoons(year: number): MonthRow[] {
  const rows: MonthRow[] = [];
  for (const lunarYear of [year - 1, year]) {
    for (let m = 1; m <= 12; m++) {
      for (const leap of [false, true]) {
        const first = lunarToSolar(1, m, lunarYear, leap);
        const full = lunarToSolar(15, m, lunarYear, leap);
        if (!first || !full) continue;
        if (!first.startsWith(`${year}-`) && !full.startsWith(`${year}-`)) continue;
        rows.push({ lunarYear, lunarMonth: m, leap, first, full });
      }
    }
  }
  return rows.sort((a, b) => a.first.localeCompare(b.first));
}
