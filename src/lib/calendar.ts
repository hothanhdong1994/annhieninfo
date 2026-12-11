import lunarData from "../data/lunar-months.json" with { type: "json" };
import terms from "../data/sectional-terms.json" with { type: "json" };
export const stems = [
  "Giáp",
  "Ất",
  "Bính",
  "Đinh",
  "Mậu",
  "Kỷ",
  "Canh",
  "Tân",
  "Nhâm",
  "Quý",
];
export const branches = [
  "Tý",
  "Sửu",
  "Dần",
  "Mão",
  "Thìn",
  "Tỵ",
  "Ngọ",
  "Mùi",
  "Thân",
  "Dậu",
  "Tuất",
  "Hợi",
];
export const animals = [
  "Chuột",
  "Trâu",
  "Hổ",
  "Mèo",
  "Rồng",
  "Rắn",
  "Ngựa",
  "Dê",
  "Khỉ",
  "Gà",
  "Chó",
  "Lợn",
];
export const weekdays = [
  "Chủ Nhật",
  "Thứ Hai",
  "Thứ Ba",
  "Thứ Tư",
  "Thứ Năm",
  "Thứ Sáu",
  "Thứ Bảy",
];
const months = lunarData.months;
const DAY = 86_400_000;
export const mod = (value: number, base: number) =>
  ((value % base) + base) % base;
export function parseDate(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [y, m, d] = value.split("-").map(Number);
  if (y < 100 || m < 1 || m > 12 || d < 1 || d > 31) return null;
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y &&
    date.getUTCMonth() === m - 1 &&
    date.getUTCDate() === d
    ? date
    : null;
}
export function dateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}
export function todayVietnam(now = new Date()): string {
  return dateKey(new Date(now.getTime() + 7 * 3_600_000));
}
export function plusDays(key: string, days: number): string {
  const d = parseDate(key);
  if (!d) throw new Error("Ngày không hợp lệ");
  return dateKey(new Date(d.getTime() + days * DAY));
}
export function label(key: string): string {
  const d = parseDate(key);
  return d
    ? `${d.getUTCDate()}/${d.getUTCMonth() + 1}/${d.getUTCFullYear()}`
    : key;
}
export const yearCanChi = (year: number) =>
  `${stems[mod(year + 6, 10)]} ${branches[mod(year + 8, 12)]}`;
const good = new Set([0, 1, 4, 5, 7, 10]);
const spirits = [
  "Thanh Long",
  "Minh Đường",
  "Thiên Hình",
  "Chu Tước",
  "Kim Quỹ",
  "Kim Đường",
  "Bạch Hổ",
  "Ngọc Đường",
  "Thiên Lao",
  "Huyền Vũ",
  "Tư Mệnh",
  "Câu Trần",
];
const lunarHolidays: Record<string, string> = {
  "1/1": "Tết Nguyên Đán",
  "2/1": "Mùng Hai Tết",
  "3/1": "Mùng Ba Tết",
  "15/1": "Tết Nguyên Tiêu",
  "10/3": "Giỗ Tổ Hùng Vương",
  "15/4": "Phật Đản (truyền thống)",
  "5/5": "Tết Đoan Ngọ",
  "15/7": "Vu Lan – Rằm tháng Bảy",
  "15/8": "Tết Trung Thu",
  "23/12": "Ông Công Ông Táo",
};
const solarHolidays: Record<string, string> = {
  "1/1": "Tết Dương lịch",
  "30/4": "Ngày Thống nhất",
  "1/5": "Quốc tế Lao động",
  "2/9": "Quốc khánh",
};
export interface CalendarEntry {
  date: string;
  day: number;
  month: number;
  year: number;
  weekday: string;
  lunarDay: number;
  lunarMonth: number;
  lunarYear: number;
  leap: boolean;
  yearName: string;
  dayCanChi: string;
  monthCanChi: string;
  dayBranch: number;
  holiday: string | null;
  isAuspicious: boolean;
  spirit: string;
  luckyHours: string[];
  lunarLabel: string;
}
function beforeOrEqual(rows: number[][], epoch: number): number {
  let a = 0,
    b = rows.length;
  while (a < b) {
    const m = (a + b) >>> 1;
    if (rows[m][0] <= epoch) a = m + 1;
    else b = m;
  }
  return a - 1;
}
export function solarToLunar(input: Date | string): CalendarEntry | null {
  const d =
    typeof input === "string"
      ? parseDate(input)
      : Number.isFinite(input.getTime())
        ? parseDate(dateKey(input))
        : null;
  if (!d || d.getUTCFullYear() < 1900 || d.getUTCFullYear() > 2100) return null;
  const epoch = Math.floor(d.getTime() / DAY),
    row = months[beforeOrEqual(months, epoch)];
  if (!row) return null;
  const lunarDay = epoch - row[0] + 1,
    lunarYear = row[1],
    lunarMonth = row[2],
    leap = row[3] === 1,
    jd = epoch + 2440588;
  const dayBranch = mod(jd + 1, 12),
    spiritIndex = mod(dayBranch - (lunarMonth - 1) * 2, 12);
  const year = d.getUTCFullYear(),
    month = d.getUTCMonth() + 1,
    day = d.getUTCDate();
  const holiday =
    [
      !leap ? lunarHolidays[`${lunarDay}/${lunarMonth}`] : null,
      solarHolidays[`${day}/${month}`],
    ]
      .filter(Boolean)
      .join(" · ") || null;
  const luckyHours = branches.flatMap((name, h) =>
    good.has(mod(h - (dayBranch * 2 + 8), 12))
      ? [
          `${name} (${h === 0 ? "23:00–01:00" : `${String(h * 2 - 1).padStart(2, "0")}:00–${String(h * 2 + 1).padStart(2, "0")}:00`})`,
        ]
      : [],
  );
  return {
    date: dateKey(d),
    year,
    month,
    day,
    weekday: weekdays[d.getUTCDay()],
    lunarDay,
    lunarMonth,
    lunarYear,
    leap,
    yearName: yearCanChi(lunarYear),
    dayCanChi: `${stems[mod(jd + 9, 10)]} ${branches[dayBranch]}`,
    monthCanChi: `${stems[mod(lunarYear * 12 + lunarMonth + 3, 10)]} ${branches[mod(lunarMonth + 1, 12)]}`,
    dayBranch,
    holiday,
    isAuspicious: good.has(spiritIndex),
    spirit: spirits[spiritIndex],
    luckyHours,
    lunarLabel: `${lunarDay === 1 ? "Mùng 1" : `Ngày ${lunarDay}`} tháng ${lunarMonth}${leap ? " nhuận" : ""} năm ${lunarYear} âm lịch`,
  };
}
const monthLookup = new Map(
  months.map((row, i) => [`${row[1]}-${row[2]}-${row[3]}`, i]),
);
export function lunarToSolar(
  day: number,
  month: number,
  year: number,
  leap = false,
): string | null {
  if (
    ![day, month, year].every(Number.isInteger) ||
    day < 1 ||
    day > 30 ||
    month < 1 ||
    month > 12
  )
    return null;
  const i = monthLookup.get(`${year}-${month}-${leap ? 1 : 0}`);
  if (
    i === undefined ||
    i + 1 >= months.length ||
    day > months[i + 1][0] - months[i][0]
  )
    return null;
  const d = new Date((months[i][0] + day - 1) * DAY);
  return d.getUTCFullYear() < 1900 || d.getUTCFullYear() > 2100
    ? null
    : dateKey(d);
}
const officers = [
  "Kiến",
  "Trừ",
  "Mãn",
  "Bình",
  "Định",
  "Chấp",
  "Phá",
  "Nguy",
  "Thành",
  "Thu",
  "Khai",
  "Bế",
];
const activities: [string[], string[]][] = [
  [["Đính hôn", "Nhập học", "Giao dịch"], ["Tang lễ"]],
  [
    ["Dọn dẹp", "Sửa nhà", "Tháo dỡ"],
    ["Cưới hỏi", "Khai trương", "Xuất hành"],
  ],
  [
    ["Khai trương", "Tân gia", "Lắp thiết bị"],
    ["Cưới hỏi", "Nhận việc"],
  ],
  [["Cưới hỏi", "Xuất hành"], ["Kiện tụng"]],
  [["Cưới hỏi"], ["Việc cần hoàn tất gấp"]],
  [["Khởi sự công việc"], ["Xuất hành", "Chuyển nhà"]],
  [["Tháo dỡ nhà cũ"], []],
  [[], ["Việc trọng đại"]],
  [["Cưới hỏi", "Nhập trạch", "Xây nhà", "Khai trương"], ["Kiện tụng"]],
  [["Thu hoạch", "Tiếp nhận thành quả"], []],
  [["Khai trương", "Tân gia", "Cưới hỏi", "Nhập học"], ["Động thổ"]],
  [[], ["Việc trọng đại"]],
];
export function activityForDate(input: Date | string) {
  const e = solarToLunar(input);
  if (!e) return null;
  const term = terms[beforeOrEqual(terms, parseDate(e.date)!.getTime() / DAY)];
  if (!term) return null;
  const index = mod(e.dayBranch - term[1], 12);
  return {
    officerName: officers[index],
    officerIndex: index,
    solarMonthBranch: term[1],
    termStart: dateKey(new Date(term[0] * DAY)),
    recommended: [...activities[index][0]],
    avoid: [...activities[index][1]],
  };
}
export function candidates(
  start: string,
  end: string,
  options: { birthday?: string; excludeTaboo?: boolean } = {},
): CalendarEntry[] {
  const a = parseDate(start),
    b = parseDate(end);
  if (!a || !b || a > b || (b.getTime() - a.getTime()) / DAY > 366)
    throw new Error("Chọn khoảng tối đa 366 ngày hợp lệ.");
  const birth = options.birthday ? solarToLunar(options.birthday) : null;
  if (options.birthday && !birth) throw new Error("Ngày sinh không hợp lệ.");
  const taboo = new Set([3, 7, 13, 18, 22, 27, 5, 14, 23]);
  const results: CalendarEntry[] = [];
  for (let t = a.getTime(); t <= b.getTime(); t += DAY) {
    const e = solarToLunar(new Date(t));
    if (!e || !e.isAuspicious) continue;
    if (options.excludeTaboo !== false && taboo.has(e.lunarDay)) continue;
    if (birth && e.dayBranch === mod(birth.lunarYear + 8 + 6, 12)) continue;
    results.push(e);
  }
  return results;
}
