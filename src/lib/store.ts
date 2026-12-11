import { parseDate, todayVietnam } from "./calendar";
export interface SavedDay {
  date: string;
  title: string;
  note: string;
}
export interface ChatMessage {
  text: string;
  isUser: boolean;
}
export interface UserData {
  schema: 1;
  profile: { name: string; birthday: string };
  settings: { scale: number; paper: boolean; guide: boolean; quote: boolean };
  days: SavedDay[];
  bookmarks: string[];
  favorites: string[];
  messages: ChatMessage[];
  lastChapter: string;
  readerSize: number;
}
const key = "anNhien.web.v1";
export const emptyData = (): UserData => ({
  schema: 1,
  profile: { name: "", birthday: "" },
  settings: { scale: 1, paper: true, guide: true, quote: true },
  days: [],
  bookmarks: [],
  favorites: [],
  messages: [],
  lastChapter: "",
  readerSize: 20,
});
export function validateData(raw: unknown): UserData {
  if (
    !raw ||
    typeof raw !== "object" ||
    (raw as { schema?: number }).schema !== 1
  )
    throw new Error("Bản sao lưu không đúng định dạng An Nhiên.");
  const r = raw as Record<string, unknown>,
    out = emptyData();
  const text = (v: unknown, max: number) =>
    typeof v === "string" && v.length <= max ? v : "";
  const profile = r.profile as Record<string, unknown> | undefined;
  if (profile) {
    out.profile.name = text(profile.name, 60);
    const d = text(profile.birthday, 10);
    out.profile.birthday =
      d && parseDate(d) && d >= "1900-01-01" && d <= todayVietnam() ? d : "";
  }
  const s = r.settings as Record<string, unknown> | undefined;
  if (s) {
    out.settings.scale =
      typeof s.scale === "number" && Number.isFinite(s.scale)
        ? Math.min(1.3, Math.max(0.9, s.scale))
        : 1;
    for (const p of ["paper", "guide", "quote"] as const)
      if (typeof s[p] === "boolean") out.settings[p] = s[p];
  }
  if (Array.isArray(r.days))
    out.days = r.days.slice(0, 500).flatMap((d: unknown) => {
      if (!d || typeof d !== "object") return [];
      const v = d as SavedDay;
      return typeof v.date === "string" &&
        parseDate(v.date) &&
        v.date >= "1900-01-01" &&
        v.date <= "2100-12-31" &&
        text(v.title, 80)
        ? [{ date: v.date, title: text(v.title, 80), note: text(v.note, 1000) }]
        : [];
    });
  out.days = [...new Map(out.days.map((d) => [d.date, d])).values()];
  if (Array.isArray(r.bookmarks))
    out.bookmarks = [
      ...new Set(
        r.bookmarks.filter(
          (v: unknown): v is string =>
            typeof v === "string" && /^(?:dhp\d+-\d+|sutra-(?:a-di-da|pho-mon))$/.test(v),
        ),
      ),
    ];
  if (Array.isArray(r.favorites))
    out.favorites = [
      ...new Set(
        r.favorites.filter(
          (v: unknown): v is string =>
            typeof v === "string" && /^[a-zA-Z0-9_-]{11}$/.test(v),
        ),
      ),
    ];
  if (Array.isArray(r.messages))
    out.messages = r.messages.slice(-60).flatMap((v: unknown) => {
      if (!v || typeof v !== "object") return [];
      const m = v as ChatMessage;
      return text(m.text, 8000) && typeof m.isUser === "boolean"
        ? [{ text: m.text, isUser: m.isUser }]
        : [];
    });
  out.lastChapter = text(r.lastChapter, 30);
  if (typeof r.readerSize === "number" && Number.isFinite(r.readerSize))
    out.readerSize = Math.min(32, Math.max(16, r.readerSize));
  return out;
}
export function loadData(): UserData {
  try {
    const raw = localStorage.getItem(key);
    return raw ? validateData(JSON.parse(raw)) : emptyData();
  } catch {
    return emptyData();
  }
}
export function saveData(data: UserData) {
  const valid = validateData(data);
  localStorage.setItem(key, JSON.stringify(valid));
  window.dispatchEvent(new Event("an-nhien-data"));
}
export function updateData(fn: (data: UserData) => void) {
  const data = loadData();
  fn(data);
  saveData(data);
  return data;
}
