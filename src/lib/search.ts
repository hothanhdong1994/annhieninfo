import culture from "../data/culture.json";
import tet from "../data/tet-guides.json";
import book from "../data/phap-cu.json";
import extra from "../data/extra-sutras.json";
import prayers from "../data/prayers.json";
import prayerGuides from "../data/prayer-guides.json";
import verified from "../data/verified-sutras.json";
import practical from "../data/practical-guides.json";
import phatPhap from "../data/phat-phap.json";
import chua from "../data/chua.json";
import { festivalPages } from "./le-hoi";

export const searchCategories = [
  "Tất cả",
  "Hướng dẫn",
  "Lịch và công cụ",
  "Văn khấn",
  "Tết",
  "Văn hóa",
  "Kinh Pháp Cú",
  "Kinh Phật",
  "Kinh tại nguồn",
] as const;
export interface SearchResult {
  id: string;
  title: string;
  url: string;
  category: string;
  excerpt: string;
  external?: boolean;
}
interface Entry extends SearchResult {
  body: string;
  aliases?: string;
  verse?: number;
  foldedTitle: string;
  foldedBody: string;
}
const fold = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐðÐ]/g, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
const plain = (value: string) =>
  value
    .replace(/<[^>]*>/g, " ")
    .replace(/\{(?:ten|diaChi|ngayLe)\}/g, "")
    .replace(/\s+/g, " ")
    .trim();
const entries: Entry[] = [];
function add(value: Omit<Entry, "foldedTitle" | "foldedBody" | "excerpt">) {
  value.title = plain(value.title);
  value.body = plain(value.body);
  entries.push({
    ...value,
    excerpt: "",
    foldedTitle: fold(value.title),
    foldedBody: fold(`${value.body} ${value.aliases || ""} ${value.category}`),
  });
}
for (const item of culture) {
  const prayer = prayers.find((prayer) => prayer.sourceId === item.id);
  add({
    id: `culture:${item.id}`,
    title: item.title,
    url: prayer ? `/van-khan/${prayer.id}/` : `/van-hoa/${item.id}/`,
    category: prayer ? "Văn khấn" : "Văn hóa",
    body: `${item.summary} ${item.body}`,
  });
}
for (const item of tet)
  add({
    id: `tet:${item.id}`,
    title: item.title,
    url: `/tet/${item.id}/`,
    category: "Tết",
    body: [
      item.description,
      item.intro,
      ...item.sections.flatMap((section) => [
        section.heading,
        ...section.paragraphs,
      ]),
      ...item.offerings.map((offering) => offering.label),
      ...item.prayer,
      ...item.faqs.flatMap((faq) => [faq.question, faq.answer]),
    ].join(" "),
  });
for (const item of prayerGuides) add({id:`prayer:${item.id}`,title:item.title,url:`/van-khan/${item.id}/`,category:'Văn khấn',body:[item.description,item.intro,...item.sections.flatMap(s=>[s.heading,...s.paragraphs]),...item.offerings.map(o=>o.label),...item.prayer,...item.faqs.flatMap(f=>[f.question,f.answer])].join(' ')});
for(const item of practical) add({id:`guide:${item.id}`,title:item.title,url:`/huong-dan/${item.id}/`,category:'Hướng dẫn',body:[item.description,item.intro,...item.sections.flatMap(s=>[s.heading,...s.paragraphs]),...item.faqs.flatMap(f=>[f.question,f.answer])].join(' ')});
for (const item of phatPhap) add({id:`phatphap:${item.id}`,title:item.title,url:`/phat-phap/${item.id}/`,category:'Văn hóa',body:[item.description,item.intro,...item.sections.flatMap(s=>[s.heading,...s.paragraphs,...(('list' in s&&s.list)?(s.list as string[]):[])]),...item.faq.flatMap(f=>[f.q,f.a])].join(' ')});
for (const item of festivalPages) add({id:`lehoi:${item.id}`,title:item.name,url:`/le-hoi/${item.id}/`,category:'Văn hóa',body:[item.short,item.place||'',...(item.about||[]),...(item.todo||[])].join(' ')});
for (const item of chua) add({id:`chua:${item.id}`,title:item.name,url:`/chua/${item.id}/`,category:'Văn hóa',body:[item.summary,item.place,...item.facts,...item.tips].join(' ')});
for (const item of verified.books) add({id:`sutra:${item.id}`,title:item.title,url:`/kinh-phat/${item.id}/`,category:'Kinh Phật',body:[item.description,item.translator,...item.paragraphs].join(' ')});
for (const chapter of book.chapters) {
  const groups = new Map<number, { text: string[]; first: string }>();
  for (const segment of chapter.segments) {
    const match = /^dhp(\d+):([1-9]\d*)$/.exec(segment.id);
    if (
      !match ||
      !segment.text.trim() ||
      /^Hết (?:phẩm|kinh)(?:\s|$)/i.test(segment.text.trim())
    )
      continue;
    const number = Number(match[1]);
    const group = groups.get(number) || {
      text: [],
      first: segment.id.replace(":", "-"),
    };
    group.text.push(segment.text);
    groups.set(number, group);
  }
  add({
    id: `chapter:${chapter.id}`,
    title: `${chapter.title} · Kinh Pháp Cú`,
    category: "Kinh Pháp Cú",
    url: `/kinh-phat/${chapter.id}/`,
    body: `Kệ ${chapter.id.replace("dhp", "")}. ${book.translator}. ${[...groups.values()].flatMap((group) => group.text).join(" ")}`,
  });
  for (const [number, group] of groups)
    add({
      id: `verse:${number}`,
      title: `Kệ ${number} · ${chapter.title}`,
      category: "Kinh Pháp Cú",
      url: `/kinh-phat/${chapter.id}/#${group.first}`,
      verse: number,
      body: group.text.join(" "),
      aliases: `${book.translator} Kinh Pháp Cú dhp${number}`,
    });
}
for (const item of extra.externalReferences)
  add({
    id: `external:${item.id}`,
    title: item.title,
    category: "Kinh tại nguồn",
    url: item.sourceUrl,
    external: true,
    body: `${item.translator}. Đọc tại SuttaCentral, cần kết nối mạng; chưa có toàn văn offline.`,
    aliases: `${item.id} ${item.originalTitle} ${item.editorialKeywords.join(" ")}`,
  });
const tools = [
  [
    "prayers",
    "Văn khấn",
    "/van-khan/",
    "Mục riêng lời nguyện hằng tháng, đầu năm, tất niên, giao thừa; điền thông tin và in bài khấn tham khảo.",
  ],
  [
    "calendar",
    "Lịch Việt",
    "/lich-viet/",
    "Lịch âm dương hôm nay, lịch tháng, can chi, giờ hoàng đạo.",
  ],
  [
    "convert",
    "Đổi ngày âm dương",
    "/doi-am-duong/",
    "Chuyển ngày âm sang dương, ngày dương sang âm theo lịch Việt UTC+7.",
  ],
  [
    "good-days",
    "Xem ngày tốt",
    "/ngay-tot/",
    "Tra ngày cho khai trương, cưới hỏi, nhập trạch, động thổ, xuất hành theo căn cứ hiển thị.",
  ],
  [
    "astrology",
    "Lá số tử vi",
    "/tu-vi/",
    "Lập lá số từ ngày giờ sinh, xem cung và sao theo phương pháp công bố.",
  ],
  [
    "zodiac",
    "Tuổi và con giáp",
    "/tuoi-con-giap/",
    "Tra tuổi, can chi, con giáp theo ngày sinh.",
  ],
  [
    "assistant",
    "Trợ lý An Nhiên",
    "/tro-ly/",
    "Hỏi lịch Việt và phong tục bằng câu hỏi cơ bản; xử lý ý định nội bộ.",
  ],
  [
    "audio",
    "Nghe tụng kinh và tiếng mõ",
    "/nghe-kinh/",
    "Tiếng mõ có sẵn và tệp âm thanh cá nhân trên thiết bị; bản tụng Làng Mai YouTube cần mạng.",
  ],
  [
    "sources",
    "Nguồn dữ liệu và phương pháp",
    "/nguon-du-lieu/",
    "Căn cứ tính lịch, phương pháp chọn ngày, nguồn kinh và giấy phép.",
  ],
] as const;
for (const [id, title, url, body] of tools)
  add({ id: `tool:${id}`, title, url, body, category: "Lịch và công cụ" });

function snippet(entry: Entry, tokens: string[]): string {
  const text = entry.body;
  const max = entry.verse ? 420 : 220;
  if (text.length <= max) return text;
  // Keep original spelling; search a folded prefix to locate an approximate word boundary.
  let start = 0;
  if (!entry.verse) {
    const words = text.split(" ");
    const hit = words.findIndex((word) =>
      tokens.some((token) => fold(word).includes(token)),
    );
    if (hit > 8) start = words.slice(0, hit - 6).join(" ").length + 1;
  }
  const part = text.slice(start, start + max);
  const end = part.lastIndexOf(" ");
  return `${start ? "… " : ""}${part.slice(0, end > max - 35 ? end : max).trim()}…`;
}

export function searchContent(
  query: string,
  options: { category?: string; limit?: number } = {},
): SearchResult[] {
  if (typeof query !== "string" || query.length > 200) return [];
  const normalized = fold(query);
  if (!normalized) return [];
  const category = options.category || "Tất cả";
  if (!(searchCategories as readonly string[]).includes(category)) return [];
  const limit = Number.isFinite(options.limit)
    ? Math.max(0, Math.min(50, Math.floor(options.limit!)))
    : 20;
  if (!limit) return [];
  const tokens = [...new Set(normalized.split(" "))];
  const verseMatch = /^(?:ke|dhp|phap cu ke)\s*(\d{1,3})$/.exec(normalized);
  const verse = verseMatch ? Number(verseMatch[1]) : undefined;
  if (verse !== undefined && (verse < 1 || verse > 423)) return [];
  return entries
    .filter(
      (entry) =>
        (category === "Tất cả" ||
          entry.category === category ||
          (category === "Văn khấn" && entry.id.startsWith("tet:"))) &&
        (verse !== undefined
          ? entry.verse === verse
          : tokens.every((token) =>
              `${entry.foldedTitle} ${entry.foldedBody}`.includes(token),
            )),
    )
    .map((entry) => {
      const titleTokens = tokens.every((token) =>
        entry.foldedTitle.includes(token),
      );
      const score =
        entry.verse === verse && verse !== undefined
          ? 2000
          : entry.foldedTitle === normalized
            ? 1000
            : entry.foldedTitle.startsWith(normalized)
              ? 800
              : titleTokens
                ? 600
                : entry.foldedTitle.includes(normalized)
                  ? 500
                  : entry.foldedBody.includes(normalized)
                    ? 200
                    : 100;
      return { entry, score };
    })
    .sort(
      (a, b) => b.score - a.score || a.entry.id.localeCompare(b.entry.id, "en"),
    )
    .slice(0, limit)
    .map(({ entry }) => ({
      id: entry.id,
      title: entry.title,
      url: entry.url,
      category: entry.category,
      excerpt: snippet(entry, tokens),
      ...(entry.external ? { external: true } : {}),
    }));
}
