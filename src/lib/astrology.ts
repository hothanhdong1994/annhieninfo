import { astro, version } from "iztro";
import { parseDate, plusDays, solarToLunar, todayVietnam } from "./calendar";

export const ASTROLOGY_VERSION = version;
export const ASTROLOGY_KEY = "anNhien.astrology.v1";
export interface BirthInput {
  date: string;
  time: string;
  gender: "male" | "female";
  leapRule: "same-month" | "split";
  lateZi: "current" | "next";
}
export const MAJOR_DEFINITIONS: Record<string, string> = {
  "Tử Vi": "Biểu tượng điều phối.",
  "Thiên Cơ": "Biểu tượng cơ trí.",
  "Thái Dương": "Biểu tượng ánh sáng.",
  "Vũ Khúc": "Biểu tượng tài vụ.",
  "Thiên Đồng": "Biểu tượng hòa dịu.",
  "Liêm Trinh": "Biểu tượng kỷ luật.",
  "Thiên Phủ": "Biểu tượng kho tàng.",
  "Thái Âm": "Biểu tượng mặt trăng.",
  "Tham Lang": "Biểu tượng ham thích.",
  "Cự Môn": "Biểu tượng lời nói.",
  "Thiên Tướng": "Biểu tượng phụ tá.",
  "Thiên Lương": "Biểu tượng che chở.",
  "Thất Sát": "Biểu tượng quyết liệt.",
  "Phá Quân": "Biểu tượng đổi thay.",
};
export function validateBirthInput(
  raw: unknown,
  today = todayVietnam(),
): BirthInput {
  if (!raw || typeof raw !== "object" || Array.isArray(raw))
    throw Error("Thông tin sinh không đúng định dạng.");
  const r = raw as Record<string, unknown>;
  if (
    typeof r.date !== "string" ||
    !parseDate(r.date) ||
    !solarToLunar(r.date) ||
    r.date > today
  )
    throw Error("Chọn ngày sinh dương lịch hợp lệ từ năm 1900 đến hôm nay.");
  if (typeof r.time !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(r.time))
    throw Error("Nhập giờ sinh theo định dạng 00:00–23:59.");
  if (r.gender !== "male" && r.gender !== "female")
    throw Error("Chọn Nam hoặc Nữ theo quy tắc an sao của thư viện.");
  if (r.leapRule !== "same-month" && r.leapRule !== "split")
    throw Error("Chọn quy ước tháng nhuận.");
  if (r.lateZi !== "current" && r.lateZi !== "next")
    throw Error("Chọn quy ước giờ Tý muộn.");
  return {
    date: r.date,
    time: r.time,
    gender: r.gender,
    leapRule: r.leapRule,
    lateZi: r.lateZi,
  };
}
export function birthContext(raw: unknown, today = todayVietnam()) {
  const input = validateBirthInput(raw, today),
    hour = Number(input.time.slice(0, 2));
  const effectiveDate =
    hour === 23 && input.lateZi === "next"
      ? plusDays(input.date, 1)
      : input.date;
  const lunar = solarToLunar(effectiveDate);
  if (!lunar)
    throw Error("Ngày dùng để an sao nằm ngoài phạm vi lịch Việt được hỗ trợ.");
  const timeIndex = hour === 23 ? 0 : Math.floor((hour + 1) / 2);
  return { input, effectiveDate, lunar, timeIndex };
}
export function createBirthChart(raw: unknown, today = todayVietnam()) {
  const context = birthContext(raw, today),
    { input, lunar, timeIndex } = context;
  let chart: ReturnType<typeof astro.withOptions>;
  try {
    chart = astro.withOptions({
      type: "lunar",
      dateStr: `${lunar.lunarYear}-${lunar.lunarMonth}-${lunar.lunarDay}`,
      timeIndex,
      gender: input.gender === "male" ? "男" : "女",
      isLeapMonth: lunar.leap,
      fixLeap: input.leapRule === "split",
      language: "vi-VN",
      config: {
        yearDivide: "normal",
        horoscopeDivide: "normal",
        ageDivide: "normal",
        dayDivide: "current",
        algorithm: "default",
      },
    });
  } catch {
    throw Error(
      "Thư viện an sao chưa biểu diễn được ngày âm Việt Nam này. Ngày/tháng nhuận hoặc độ dài tháng có thể khác lịch của thư viện; không tạo lá số để tránh sai ngày.",
    );
  }
  const actual = chart.rawDates.lunarDate;
  if (
    actual.lunarYear !== lunar.lunarYear ||
    actual.lunarMonth !== lunar.lunarMonth ||
    actual.lunarDay !== lunar.lunarDay ||
    actual.isLeap !== lunar.leap
  )
    throw Error(
      "Ngày âm sau khi an sao không khớp lịch Việt UTC+7. Chưa thể lập lá số cho ngày này; không tự đổi tháng hoặc bỏ cờ tháng nhuận.",
    );
  const major = chart.palaces
    .flatMap((p) => p.majorStars)
    .filter((star) => star.type === "major");
  if (
    chart.palaces.length !== 12 ||
    major.length !== 14 ||
    new Set(major.map((s) => s.name)).size !== 14
  )
    throw Error(
      "Kết quả an sao không đủ 12 cung và 14 chính tinh. Vui lòng thử lại.",
    );
  const yearYang = lunar.lunarYear % 2 === 0;
  return {
    ...context,
    chart,
    polarity: `${yearYang ? "Dương" : "Âm"} ${input.gender === "male" ? "nam" : "nữ"}`,
    direction: yearYang === (input.gender === "male") ? "Thuận" : "Nghịch",
  };
}
export function parseBirthBackup(text: string, today = todayVietnam()) {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw Error("Hồ sơ sinh đã lưu không đọc được; dữ liệu cũ chưa bị ghi đè.");
  }
  if (
    !raw ||
    typeof raw !== "object" ||
    !("schema" in raw) ||
    raw.schema !== 1 ||
    !("birth" in raw)
  )
    throw Error("Hồ sơ sinh không đúng phiên bản 1.");
  return validateBirthInput(raw.birth, today);
}
