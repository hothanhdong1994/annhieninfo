import { planDays, purposeRules, type PlanningPurpose } from "./planning";

export const purposePages = [
  { slug: "khai-truong", purpose: "Khai trương" as PlanningPurpose, short: "khai trương", intro: "mở cửa hàng, văn phòng hoặc cơ sở kinh doanh mới" },
  { slug: "cuoi-hoi", purpose: "Cưới hỏi" as PlanningPurpose, short: "cưới hỏi", intro: "tổ chức lễ cưới" },
  { slug: "nhap-trach", purpose: "Nhập trạch" as PlanningPurpose, short: "nhập trạch", intro: "chuyển vào ở nhà mới" },
  { slug: "xuat-hanh", purpose: "Xuất hành" as PlanningPurpose, short: "xuất hành", intro: "bắt đầu một chuyến đi" },
] as const;

/** Các tháng dương lịch được tạo trang (tháng 12/2026 đến 6/2027). */
export const planMonths = [
  { year: 2026, month: 12 }, { year: 2027, month: 1 }, { year: 2027, month: 2 },
  { year: 2027, month: 3 }, { year: 2027, month: 4 }, { year: 2027, month: 5 },
  { year: 2027, month: 6 },
] as const;

export const monthSlug = (year: number, month: number) => `thang-${month}-${year}`;
export const purposeSlug = (p: string, year: number, month: number) => `${p}-${monthSlug(year, month)}`;

export function monthRange(year: number, month: number) {
  const pad = (n: number) => String(n).padStart(2, "0");
  const last = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return { start: `${year}-${pad(month)}-01`, end: `${year}-${pad(month)}-${pad(last)}` };
}

export function goodDays(year: number, month: number, purpose: PlanningPurpose) {
  const { start, end } = monthRange(year, month);
  return planDays(start, end, purpose);
}

export { purposeRules };
