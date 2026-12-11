import { lunarToSolar, solarToLunar, todayVietnam, plusDays } from "./calendar";

/** Keep the current Tet through the first lunar fortnight, then show next season. */
export function tetSeason(from = todayVietnam()) {
  const lunar = solarToLunar(from);
  if (!lunar) return null;
  const year =
    lunar.lunarMonth === 1 && lunar.lunarDay <= 15
      ? lunar.lunarYear
      : lunar.lunarYear + 1;
  const firstDay = lunarToSolar(1, 1, year);
  if (!firstDay) return null;
  return {
    year,
    firstDay,
    lastDay: plusDays(firstDay, -1),
    secondDay: plusDays(firstDay, 1),
    kitchenGodsDay: lunarToSolar(23, 12, year - 1),
  };
}
