import {
  label,
  lunarToSolar,
  plusDays,
  solarToLunar,
  todayVietnam,
} from "./calendar";

export const RECURRING_KEY = "anNhien.recurring.v1";
export const MAX_RECURRING_EVENTS = 100;
export type RecurringKind = "anniversary" | "birthday" | "other";
export type RecurringFrequency = "annual" | "monthly";
export type LeapMonthPolicy = "ordinary" | "leap" | "both";
export type MissingDayPolicy = "skip" | "last-day";

export interface RecurringEvent {
  id: string;
  title: string;
  kind: RecurringKind;
  frequency: RecurringFrequency;
  lunarDay: number;
  lunarMonth: number | null;
  startYear: number | null;
  leapPolicy: LeapMonthPolicy;
  missingDayPolicy: MissingDayPolicy;
  note: string;
}
export interface RecurringData {
  schema: 1;
  events: RecurringEvent[];
}
export interface LunarOccurrence {
  date: string;
  lunarDay: number;
  lunarMonth: number;
  lunarYear: number;
  leap: boolean;
  adjusted: boolean;
}
export interface RecurringStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

const object = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === "object" && !Array.isArray(value);
const integer = (value: unknown, min: number, max: number): value is number =>
  typeof value === "number" &&
  Number.isInteger(value) &&
  value >= min &&
  value <= max;

export function validateRecurringEvent(raw: unknown): RecurringEvent {
  if (!object(raw))
    throw new Error(
      "Một lịch âm không đúng định dạng. Danh sách chưa được thay đổi.",
    );
  if (typeof raw.id !== "string" || !/^[a-zA-Z0-9_-]{1,80}$/.test(raw.id))
    throw new Error("Mã lịch âm không hợp lệ.");
  if (
    typeof raw.title !== "string" ||
    !raw.title.trim() ||
    raw.title.trim().length > 80 ||
    /[\r\n\u0000]/.test(raw.title)
  )
    throw new Error("Tên ngày cần nhớ phải có 1–80 ký tự trên một dòng.");
  if (!["anniversary", "birthday", "other"].includes(String(raw.kind)))
    throw new Error("Chọn loại ngày giỗ, sinh nhật hoặc kỷ niệm.");
  if (raw.frequency !== "annual" && raw.frequency !== "monthly")
    throw new Error("Chọn lặp theo năm âm hoặc tháng âm.");
  if (!integer(raw.lunarDay, 1, 30))
    throw new Error("Ngày âm phải là số nguyên từ 1 đến 30.");
  if (raw.frequency === "annual" && !integer(raw.lunarMonth, 1, 12))
    throw new Error("Tháng âm phải là số nguyên từ 1 đến 12.");
  if (raw.frequency === "monthly" && raw.lunarMonth !== null)
    throw new Error("Lịch lặp mỗi tháng không được gắn với một tháng riêng.");
  if (raw.startYear !== null && !integer(raw.startYear, 1900, 2100))
    throw new Error("Năm âm bắt đầu phải từ 1900 đến 2100 hoặc để trống.");
  if (!["ordinary", "leap", "both"].includes(String(raw.leapPolicy)))
    throw new Error("Chọn quy ước tháng thường, tháng nhuận hoặc cả hai.");
  if (raw.missingDayPolicy !== "skip" && raw.missingDayPolicy !== "last-day")
    throw new Error("Chọn cách xử lý khi tháng không có ngày 30.");
  if (
    typeof raw.note !== "string" ||
    raw.note.length > 1000 ||
    raw.note.includes("\u0000")
  )
    throw new Error("Ghi chú tối đa 1.000 ký tự.");
  return {
    id: raw.id,
    title: raw.title.trim(),
    kind: raw.kind as RecurringKind,
    frequency: raw.frequency,
    lunarDay: raw.lunarDay,
    lunarMonth: raw.lunarMonth as number | null,
    startYear: raw.startYear as number | null,
    leapPolicy: raw.leapPolicy as LeapMonthPolicy,
    missingDayPolicy: raw.missingDayPolicy,
    note: raw.note,
  };
}

export function validateRecurringData(raw: unknown): RecurringData {
  if (!object(raw) || raw.schema !== 1 || !Array.isArray(raw.events))
    throw new Error(
      "Đây không phải bản sao lưu ngày âm lặp lại phiên bản 1 của An Nhiên.",
    );
  if (raw.events.length > MAX_RECURRING_EVENTS)
    throw new Error(
      `Danh sách vượt quá ${MAX_RECURRING_EVENTS} lịch âm. Dữ liệu hiện tại chưa bị thay đổi.`,
    );
  const events = raw.events.map(validateRecurringEvent);
  if (new Set(events.map((event) => event.id)).size !== events.length)
    throw new Error(
      "Tệp có mã lịch âm trùng nhau. Không khôi phục để tránh ghi đè chuỗi.",
    );
  return { schema: 1, events };
}

function storageOrThrow(storage?: RecurringStorage): RecurringStorage {
  try {
    const target = storage ?? globalThis.localStorage;
    if (!target) throw new Error("unavailable");
    return target;
  } catch {
    throw new Error(
      "Trình duyệt chưa cho phép lưu dữ liệu. Kiểm tra quyền lưu của website hoặc dùng trình duyệt khác.",
    );
  }
}

export function loadRecurring(storage?: RecurringStorage): RecurringData {
  let raw: string | null;
  try {
    raw = storageOrThrow(storage).getItem(RECURRING_KEY);
  } catch {
    throw new Error(
      "Chưa đọc được ngày âm đã lưu. Kiểm tra quyền lưu dữ liệu rồi thử lại.",
    );
  }
  if (raw === null) return { schema: 1, events: [] };
  try {
    return validateRecurringData(JSON.parse(raw));
  } catch {
    throw new Error(
      "Dữ liệu ngày âm đã lưu không đọc được. Danh sách cũ chưa bị ghi đè. Bạn có thể khôi phục từ bản sao lưu ngày âm hợp lệ.",
    );
  }
}

export function saveRecurring(
  data: RecurringData,
  storage?: RecurringStorage,
): RecurringData {
  const valid = validateRecurringData(data);
  try {
    storageOrThrow(storage).setItem(RECURRING_KEY, JSON.stringify(valid));
  } catch {
    throw new Error(
      "Chưa lưu được lịch âm. Kiểm tra dung lượng hoặc quyền lưu của trình duyệt rồi thử lại.",
    );
  }
  return valid;
}

export function parseRecurringBackup(text: string): RecurringData {
  if (new TextEncoder().encode(text).length > 2_000_000)
    throw new Error("Tệp ngày âm quá lớn. Chọn bản JSON dưới 2 MB.");
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    throw new Error(
      "Tệp ngày âm không phải JSON hợp lệ. Dữ liệu hiện tại chưa bị thay đổi.",
    );
  }
  return validateRecurringData(value);
}

export function nextOccurrence(
  event: RecurringEvent,
  from = todayVietnam(),
): LunarOccurrence | null {
  const record = validateRecurringEvent(event),
    current = solarToLunar(from);
  if (!current) return null;
  const firstYear = Math.max(
    current.lunarYear,
    record.startYear ?? current.lunarYear,
  );
  const leaps =
    record.leapPolicy === "ordinary"
      ? [false]
      : record.leapPolicy === "leap"
        ? [true]
        : [false, true];
  for (let year = firstYear; year <= 2100; year++) {
    const firstMonth = record.frequency === "annual" ? record.lunarMonth! : 1;
    const lastMonth = record.frequency === "annual" ? record.lunarMonth! : 12;
    for (let month = firstMonth; month <= lastMonth; month++) {
      for (const leap of leaps) {
        let day = record.lunarDay,
          date = lunarToSolar(day, month, year, leap),
          adjusted = false;
        if (!date && day === 30 && record.missingDayPolicy === "last-day") {
          day = 29;
          date = lunarToSolar(day, month, year, leap);
          adjusted = date !== null;
        }
        if (!date || date < from) continue;
        return {
          date,
          lunarDay: day,
          lunarMonth: month,
          lunarYear: year,
          leap,
          adjusted,
        };
      }
    }
  }
  return null;
}

export const kindLabel = (kind: RecurringKind) =>
  ({
    anniversary: "Ngày giỗ",
    birthday: "Sinh nhật âm lịch",
    other: "Ngày cần nhớ",
  })[kind];
export const leapLabel = (policy: LeapMonthPolicy) =>
  ({
    ordinary: "Chỉ tháng thường",
    leap: "Chỉ tháng nhuận",
    both: "Cả tháng thường và tháng nhuận",
  })[policy];
export const missingDayLabel = (policy: MissingDayPolicy) =>
  policy === "skip"
    ? "Bỏ lần không có ngày 30"
    : "Dùng ngày cuối tháng nếu thiếu ngày 30";
export function recurrenceLabel(event: RecurringEvent): string {
  return `${event.frequency === "annual" ? `Hằng năm · ${event.lunarDay}/${event.lunarMonth} âm lịch` : `Hằng tháng âm · Ngày ${event.lunarDay}`} · ${leapLabel(event.leapPolicy)}`;
}

const escapeIcs = (text: string) =>
  text
    .replace(/\\/g, "\\\\")
    .replace(/\r\n|\r|\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
function foldIcs(line: string): string {
  const encoder = new TextEncoder(),
    parts: string[] = [];
  let part = "",
    bytes = 0;
  for (const character of line) {
    const size = encoder.encode(character).length;
    if (bytes + size > 75) {
      parts.push(part);
      part = " ";
      bytes = 1;
    }
    part += character;
    bytes += size;
  }
  parts.push(part);
  return parts.join("\r\n");
}

/** Export exactly one calculated solar occurrence. Never a Gregorian yearly RRULE. */
export function recurringIcs(
  event: RecurringEvent,
  from = todayVietnam(),
  now = new Date(),
): { filename: string; content: string; date: string } | null {
  const record = validateRecurringEvent(event),
    next = nextOccurrence(record, from);
  if (!next) return null;
  if (!Number.isFinite(now.getTime()))
    throw new Error("Thời điểm tạo tệp lịch không hợp lệ.");
  const stamp = now
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}Z/, "Z");
  const description = [
    `${kindLabel(record.kind)} · ${recurrenceLabel(record)}`,
    `Lần xuất: ${label(next.date)} dương lịch; ${next.lunarDay}/${next.lunarMonth}${next.leap ? " nhuận" : ""}/${next.lunarYear} âm lịch, UTC+7.`,
    ...(next.adjusted
      ? ["Tháng này không có ngày 30; dùng ngày 29 theo quy ước bạn đã chọn."]
      : []),
    "Tệp chỉ có lần tới đã tính, không tự lặp theo năm dương. Thiết lập lời nhắc trong ứng dụng lịch của bạn.",
    ...(record.note ? [record.note] : []),
  ].join("\n");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//An Nhien//Lunar Occurrence//VI",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${record.id}-${next.date}@annhien.local`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${next.date.replace(/-/g, "")}`,
    `DTEND;VALUE=DATE:${plusDays(next.date, 1).replace(/-/g, "")}`,
    `SUMMARY:${escapeIcs(record.title)}`,
    `DESCRIPTION:${escapeIcs(description)}`,
    "TRANSP:TRANSPARENT",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return {
    filename: `an-nhien-ngay-am-${record.id}-${next.date}.ics`,
    content: `${lines.map(foldIcs).join("\r\n")}\r\n`,
    date: next.date,
  };
}
