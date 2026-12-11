import { parseDate, plusDays, todayVietnam, label } from "./calendar";
import { nextOccurrence, kindLabel, type RecurringEvent } from "./recurring";
import type { SavedDay } from "./store";
export interface UpcomingItem {
  id: string;
  title: string;
  date: string;
  kind: string;
  detail: string;
  href: string;
}
export function upcomingItems(
  days: SavedDay[],
  recurring: RecurringEvent[],
  from = todayVietnam(),
  horizon = 60,
): UpcomingItem[] {
  if (
    !parseDate(from) ||
    !Number.isInteger(horizon) ||
    horizon < 1 ||
    horizon > 366
  )
    throw Error("Khoảng xem việc sắp tới không hợp lệ.");
  const until = plusDays(from, horizon),
    items: UpcomingItem[] = [];
  for (const day of days) {
    if (
      !parseDate(day.date) ||
      day.date < from ||
      day.date > until ||
      !day.title.trim()
    )
      continue;
    items.push({
      id: `saved:${day.date}`,
      title: day.title,
      date: day.date,
      kind: "Ngày đã lưu",
      detail: day.note ? day.note.slice(0, 120) : "Ghi chú ngày trên lịch",
      href: `/lich-viet/?date=${day.date}`,
    });
  }
  for (const event of recurring) {
    const next = nextOccurrence(event, from);
    if (!next || next.date > until) continue;
    items.push({
      id: `recurring:${event.id}`,
      title: event.title,
      date: next.date,
      kind: kindLabel(event.kind),
      detail: `Lần tới: ${next.lunarDay}/${next.lunarMonth}${next.leap ? " nhuận" : ""}/${next.lunarYear} âm${next.adjusted ? " · dùng ngày 29 theo lựa chọn của bạn" : ""}`,
      href: "/lich-viet/",
    });
  }
  return items.sort(
    (a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id),
  );
}
export function upcomingDateText(date: string, today = todayVietnam()) {
  return date === today
    ? `Hôm nay · ${label(date)}`
    : date === plusDays(today, 1)
      ? `Ngày mai · ${label(date)}`
      : label(date);
}
