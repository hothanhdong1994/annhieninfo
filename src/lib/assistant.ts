import {
  solarToLunar,
  activityForDate,
  todayVietnam,
  plusDays,
  label,
  candidates,
  branches,
  animals,
  yearCanChi,
  parseDate,
  lunarToSolar,
  mod,
} from "./calendar";
import articles from "../data/culture.json" with { type: "json" };
import type { ChatMessage } from "./store";
import { planDays, type PlanningPurpose } from "./planning";
export const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase();
export async function answer(
  question: string,
  history: ChatMessage[] = [],
  birthday = "",
): Promise<string> {
  const key = normalize(question),
    today = todayVietnam();
  let date = today;
  const explicit = key.match(/(\d{1,2})[/-](\d{1,2})[/-](\d{4})/);
  if (explicit) {
    const [, d, m, y] = explicit;
    if (key.includes("am sang duong") || key.includes("doi am")) {
      const solar = lunarToSolar(+d, +m, +y, key.includes("nhuan"));
      return solar
        ? `${d}/${m}/${y} âm lịch là ${label(solar)} dương lịch (UTC+7).`
        : "Ngày âm không hợp lệ. Kiểm tra cả tháng nhuận nhé.";
    }
    date = `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
    if (!solarToLunar(date))
      return "Ngày không hợp lệ hoặc ngoài phạm vi 1900–2100. Nhập ngày/tháng/năm nhé.";
  } else if (key.includes("ngay mai")) date = plusDays(today, 1);
  else if (key.includes("ngay kia")) date = plusDays(today, 2);
  else if (key.includes("hom qua")) date = plusDays(today, -1);
  else if (
    !key.includes("hom nay") &&
    (key.includes("gio") || key.includes("ngay do"))
  ) {
    for (const m of [...history]
      .reverse()
      .filter((m) => m.isUser && !normalize(m.text).includes("sinh"))) {
      const found = m.text.match(/(\d{1,2})[/-](\d{1,2})[/-](\d{4})/);
      if (found) {
        const [, d, mo, y] = found;
        const v = `${y}-${mo.padStart(2, "0")}-${d.padStart(2, "0")}`;
        if (solarToLunar(v)) date = v;
        break;
      }
    }
  }
  const e = solarToLunar(date);
  if (!e) return "Ngày này nằm ngoài phạm vi 1900–2100.";
  if (
    key.includes("nen lam") ||
    key.includes("nen tranh") ||
    key.includes("kieng lam")
  ) {
    const a = activityForDate(date)!;
    return `${label(date)} · Trực ${a.officerName}\nNên: ${a.recommended.join(", ") || "Chưa có khuyến nghị riêng"}.\nNên tránh: ${a.avoid.join(", ") || "Chưa có khuyến nghị riêng"}.\n\nTham khảo theo một quy ước 12 trực, chưa phối hợp toàn bộ Ngọc Hạp hay tuổi cá nhân. Nguồn ở mục Nguồn dữ liệu.`;
  }
  if (key.includes("tai sao") && key.includes("hoang dao"))
    return articles.find((a) => a.id === "hoang-dao")!.body;
  if (
    [
      "khai truong",
      "cuoi hoi",
      "nhap trach",
      "dong tho",
      "xuat hanh",
      "ngay tot",
      "chon ngay",
    ].some((k) => key.includes(k))
  ) {
    const d = parseDate(today)!;
    const start = key.includes("thang sau")
      ? `${d.getUTCFullYear() + (d.getUTCMonth() === 11 ? 1 : 0)}-${String(((d.getUTCMonth() + 1) % 12) + 1).padStart(2, "0")}-01`
      : date;
    const last = key.includes("thang sau")
      ? new Date(Date.UTC(+start.slice(0, 4), +start.slice(5, 7), 0))
          .toISOString()
          .slice(0, 10)
      : plusDays(start, 30);
    const intended: PlanningPurpose | undefined = key.includes("khai truong")
      ? "Khai trương"
      : key.includes("cuoi")
        ? "Cưới hỏi"
        : key.includes("nhap trach")
          ? "Nhập trạch"
          : key.includes("dong tho")
            ? "Động thổ"
            : key.includes("xuat hanh")
              ? "Xuất hành"
              : undefined;
    if (intended) {
      const report = planDays(start, last, intended, {
        birthday: birthday || undefined,
      });
      return `Từ ${label(start)} đến ${label(last)}, có ${report.matches.length} ngày phù hợp bộ lọc ${intended}.\n${report.matches
        .slice(0, 5)
        .map(
          ({ entry, officer }) =>
            `• ${label(entry.date)} · Trực ${officer} · ${entry.dayCanChi}`,
        )
        .join(
          "\n",
        )}\n\n${report.matches[0]?.reason || "Kết hợp trực riêng theo việc, hoàng đạo, loại Tam nương/Nguyệt kỵ và đối xung chi nếu có ngày sinh."} ${report.ruleVersion}. Đây là quy ước tham khảo; mở mục Ngày tốt để xem đủ tiêu chí.`;
    }
    const results = candidates(start, last, {
      birthday: birthday || undefined,
    });
    return `Từ ${label(start)} đến ${label(last)}, có ${results.length} ngày thỏa bộ lọc chung.\n${results
      .slice(0, 5)
      .map((v) => `• ${label(v.date)} · ${v.dayCanChi} · ${v.spirit}`)
      .join(
        "\n",
      )}\n\nTiêu chí chung: hoàng đạo, loại Tam nương/Nguyệt kỵ${birthday ? ", loại chi ngày xung năm sinh âm lịch đã lưu" : ""}. Hãy nêu việc như cưới hỏi hoặc khai trương để dùng tập trực riêng. Mở mục Ngày tốt để xem căn cứ.`;
  }
  if (key.includes("gio hoang dao") || key.includes("gio tot"))
    return `${label(date)} · Ngày ${e.dayCanChi}.\nGiờ hoàng đạo (UTC+7):\n${e.luckyHours.join("\n")}\nGiờ Tý đi qua nửa đêm. Đây là quy ước dân gian tham khảo.`;
  if (key.includes("hoang dao") || key.includes("hac dao"))
    return `${label(date)}: ${e.isAuspicious ? "Hoàng đạo" : "Hắc đạo"} · ${e.spirit}.\nNgày ${e.dayCanChi}, tháng ${e.lunarMonth} âm. Đây là một quy ước truyền thống, không kết luận tốt/xấu cho mọi việc.`;
  if (
    ["tuoi", "con giap", "sinh ngay", "sinh nam", "hop voi"].some((k) =>
      key.includes(k),
    )
  ) {
    let year = Number(key.match(/\b(19\d{2}|20\d{2}|2100)\b/)?.[0]) || 0;
    const exact = explicit
      ? e
      : birthday && (!year || birthday.startsWith(String(year)))
        ? solarToLunar(birthday)
        : null;
    if (exact) year = exact.lunarYear;
    if (!year)
      for (const message of [...history]
        .reverse()
        .filter((m) => m.isUser && /tuoi|sinh/.test(normalize(m.text)))) {
        year =
          Number(message.text.match(/\b(19\d{2}|20\d{2}|2100)\b/)?.[0]) || 0;
        if (year) break;
      }
    if (!year)
      return "Bạn cho ngày sinh dương lịch đầy đủ để mình xác định năm âm chính xác nhé.";
    const b = mod(year + 8, 12);
    return `${exact ? "Theo ngày sinh đầy đủ" : "Theo năm âm lịch " + year}: ${yearCanChi(year)}, tuổi ${branches[b]} (${animals[b]}).\nTam hợp: ${[b, (b + 4) % 12, (b + 8) % 12].map((i) => branches[i]).join(" – ")}. Lục hợp: ${branches[mod(1 - b, 12)]}. Đối xung: ${branches[(b + 6) % 12]}.\n\n${exact ? "" : "Nếu sinh trước Tết, cần ngày sinh để biết có thuộc năm âm trước hay không. "}Đây là phân nhóm văn hóa, không đánh giá sự hòa hợp thật giữa hai người.`;
  }
  const keywords: Record<string, string> = {
    "vu lan": "vu-lan",
    "trung thu": "trung-thu",
    "hung vuong": "hung-vuong",
    "thang nhuan": "am-lich",
    "con giap": "con-giap",
    "khan ngay ram": "khan-ram",
    "khan mung mot": "khan-mung-mot",
    "van khan": "khan-mung-mot",
    tet: "tet",
  };
  for (const [q, id] of Object.entries(keywords))
    if (key.includes(q)) {
      const a = articles.find((a) => a.id === id)!;
      return `${a.title}\n\n${a.body}\n\nNguồn: ${a.sourceTitle}${a.sourceUrl ? "\n" + a.sourceUrl : ""}`;
    }
  if (
    key.includes("kinh") ||
    key.includes("phat") ||
    key.includes("bai ke") ||
    /\b(?:ke|cau)\s*\d{1,3}\b/.test(key)
  ) {
    const n = key.match(/(?:ke|cau)\s*(\d{1,3})\b/);
    if (n) {
      const book = (await import("../data/phap-cu.json")).default;
      for (const c of book.chapters) {
        const lines = c.segments.filter(
          (s) =>
            s.id.startsWith(`dhp${+n[1]}:`) &&
            !s.id.includes(":0") &&
            s.text.trim() &&
            !/^Hết (?:phẩm|kinh)(?:\s|$)/i.test(s.text.trim()),
        );
        if (lines.length)
          return `${lines.map((s) => s.text).join("\n")}\n\nKinh Pháp Cú · ${c.title}\nDịch: ${book.translator}\nNguồn: ${c.sourceUrl}`;
      }
      return "Kinh Pháp Cú có 423 bài kệ. Bạn chọn số từ 1 đến 423 nhé.";
    }
    return "Thư viện có 26 phẩm, 423 bài kệ Kinh Pháp Cú, dịch bởi Hòa thượng Thích Minh Châu. Mở Kinh Phật để đọc hoặc hỏi “Kệ 1 Kinh Pháp Cú”. Mục Nghe có tiếng mõ cài sẵn và ba bản tụng Làng Mai qua YouTube cần mạng; bạn cũng có thể thêm bản thu cá nhân. Mục Tải offline giúp giữ nội dung đã có để đọc khi mất mạng.";
  }
  if (key.includes("ngay") || key.includes("am lich") || explicit)
    return `${e.weekday}, ${label(date)} dương lịch.\n${e.lunarLabel}.\nNgày ${e.dayCanChi} · Tháng ${e.monthCanChi} · Năm ${e.yearName}.${e.holiday ? "\n" + e.holiday : ""}\n\nLịch Việt UTC+7 · Astronomy Engine · 1900–2100.`;
  return "Mình là trợ lý tra cứu offline, chưa hiểu mọi câu hỏi tự do. Bạn thử hỏi ngày âm, giờ hoàng đạo, tuổi theo ngày sinh, phong tục hoặc kệ Pháp Cú nhé.";
}
