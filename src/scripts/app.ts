import {
  solarToLunar,
  lunarToSolar,
  activityForDate,
  parseDate,
  dateKey,
  todayVietnam,
  label,
  branches,
  animals,
  mod,
  plusDays as plusCalendarDays,
} from "../lib/calendar";
import {
  loadData,
  saveData,
  updateData,
  validateData,
  type SavedDay,
} from "../lib/store";
import { answer, normalize } from "../lib/assistant";
import videos from "../data/videos.json";
import { planDays, isPlanningPurpose, purposeRules } from "../lib/planning";
import { setupUpcoming } from "./upcoming";
import { setupNavigation } from "./navigation";

const $ = <T extends Element = HTMLElement>(
  selector: string,
  root: ParentNode = document,
) => root.querySelector<T>(selector);
const $$ = <T extends Element = HTMLElement>(
  selector: string,
  root: ParentNode = document,
) => [...root.querySelectorAll<T>(selector)];
const element = <K extends keyof HTMLElementTagNameMap>(
  tag: K,
  text = "",
  className = "",
) => {
  const e = document.createElement(tag);
  e.textContent = text;
  if (className) e.className = className;
  return e;
};
const page = document.body.dataset.page;
setupNavigation();
if(page==='prayers')void import('./prayers').then(m=>m.setupPrayers());
if(page==='verified-reader')void import('./sutra-reader').then(m=>m.setupSutraReader());
if(page==='astrology')void import('./quick-astrology').then(m=>m.setupQuickAstrology()).catch(()=>{const status=document.querySelector('#quick-astrology-status');if(status)status.textContent='Chưa tải được công cụ tra nhanh. Bạn tải lại trang để thử lại nhé.';});
if (page === "home") setupUpcoming();
document.addEventListener("keydown", (event) => {
  const target = event.target as HTMLElement | null;
  if (
    event.key === "/" &&
    !event.ctrlKey &&
    !event.altKey &&
    !event.metaKey &&
    !target?.closest('input,textarea,select,[contenteditable="true"]')
  ) {
    event.preventDefault();
    if (page === "search")
      document.querySelector<HTMLInputElement>("#site-search-input")?.focus();
    else location.assign("/tim-kiem/");
  }
});
if (page === "search")
  void import("./search")
    .then((module) => module.setupSearch(toast))
    .catch(() => toast("Chưa mở được tìm kiếm. Hãy tải lại trang."));
let toastTimer: ReturnType<typeof setTimeout>;
function toast(text: string) {
  const box = $("#toast")!;
  box.textContent = text;
  box.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (box.hidden = true), 5000);
}
function safely(fn: () => void) {
  try {
    fn();
  } catch (error) {
    toast(
      error instanceof Error
        ? error.message
        : "Chưa thực hiện được. Bạn thử lại nhé.",
    );
  }
}
function persist(fn: Parameters<typeof updateData>[0]) {
  try {
    return updateData(fn);
  } catch {
    throw new Error(
      "Chưa lưu được trong trình duyệt. Kiểm tra quyền lưu dữ liệu hoặc dung lượng.",
    );
  }
}
function applySettings() {
  const data = loadData();
  document.documentElement.style.setProperty(
    "--text-scale",
    String(data.settings.scale),
  );
  document.body.classList.toggle("plain-background", !data.settings.paper);
  if (page === "home") {
    const a = $("[data-activities]");
    if (a) a.hidden = !data.settings.guide;
    const q = $("[data-quote]");
    if (q) q.hidden = !data.settings.quote;
    const greeting = $("[data-greeting]");
    if (greeting)
      greeting.textContent = data.profile.name
        ? `Chào ${data.profile.name}, hôm nay thật an lành.`
        : "Chào bạn, sống chậm một chút.";
  }
}
applySettings();
let selected =
  location.pathname.replace(/\/$/, "") === "/lich-viet"
    ? todayVietnam()
    : $<HTMLElement>("[data-calendar]")?.dataset.selected || todayVietnam();
const requested = new URL(location.href).searchParams.get("date");
if (requested && solarToLunar(requested)) selected = requested;
function setField(root: ParentNode, name: string, text: string) {
  const node = $(`[data-field="${name}"]`, root);
  if (node) node.textContent = text;
}
function updateDate(value: string, renderMonth = true, syncURL = false) {
  const e = solarToLunar(value);
  if (!e) throw new Error("Chọn ngày hợp lệ trong 1900–2100.");
  const monthPage = location.pathname.match(
    /^\/lich-viet\/(\d{4})\/(\d{1,2})\/?$/,
  );
  if (
    monthPage &&
    (e.year !== Number(monthPage[1]) || e.month !== Number(monthPage[2]))
  ) {
    const destination = `/lich-viet/?date=${e.date}`;
    if (syncURL) location.assign(destination);
    else location.replace(destination);
    return;
  }
  selected = e.date;
  for (const root of $$("[data-date-card]")) {
    root.dataset.date = e.date;
    setField(root, "weekday", e.weekday);
    setField(root, "day", String(e.day));
    setField(root, "solarMonth", `Tháng ${e.month}, ${e.year}`);
    setField(root, "lunarDay", `Ngày ${e.lunarDay}`);
    setField(
      root,
      "lunarMonth",
      `Tháng ${e.lunarMonth}${e.leap ? " nhuận" : ""}, ${e.yearName}`,
    );
    setField(root, "dayCanChi", `Ngày ${e.dayCanChi}`);
  }
  const a = activityForDate(value)!;
  for (const root of $$("[data-activities]")) {
    root.dataset.date = e.date;
    setField(
      root,
      "recommended",
      a.recommended.join(", ") || "Chưa có khuyến nghị riêng.",
    );
    setField(root, "avoid", a.avoid.join(", ") || "Chưa có khuyến nghị riêng.");
    setField(root, "officer", `Trực ${a.officerName} · Tham khảo theo 12 trực`);
  }
  for (const root of $$("[data-detail]")) {
    setField(root, "lunarLabel", e.lunarLabel);
    setField(root, "canChi", `Ngày ${e.dayCanChi} · Tháng ${e.monthCanChi}`);
    setField(
      root,
      "quality",
      `${e.isAuspicious ? "Hoàng đạo" : "Hắc đạo"} · ${e.spirit}`,
    );
    setField(root, "holiday", e.holiday || "");
    const hours = $('[data-field="hours"]', root);
    hours?.replaceChildren(...e.luckyHours.map((h) => element("li", h)));
  }
  for (const button of $$('[data-action="save-date"]'))
    button.dataset.date = e.date;
  const input = $<HTMLInputElement>("#calendar-date");
  if (input) input.value = e.date;
  const dateHint = $("#calendar-date-hint");
  if (dateHint)
    dateHint.textContent = `Ngày đang chọn: ${label(e.date)} (ngày/tháng/năm)`;
  if (renderMonth && $("[data-calendar]")) renderCalendar();
  if (syncURL) {
    const url = new URL(location.href);
    url.searchParams.set("date", selected);
    history.replaceState(null, "", url);
  }
}
function renderCalendar() {
  const d = parseDate(selected)!,
    year = d.getUTCFullYear(),
    month = d.getUTCMonth();
  const first = new Date(Date.UTC(year, month, 1));
  const start = new Date(
    first.getTime() - mod(first.getUTCDay() + 6, 7) * 86400000,
  );
  const grid = $(".calendar-grid")!;
  grid.replaceChildren();
  grid.setAttribute("aria-label", `Chọn ngày tháng ${month + 1} năm ${year}`);
  $("#month-title")!.textContent = `Tháng ${month + 1} năm ${year}`;
  for (let i = 0; i < 42; i++) {
    const day = new Date(start.getTime() + i * 86400000),
      key = dateKey(day),
      e = solarToLunar(day);
    const button = element("button", "", "day-cell");
    button.type = "button";
    button.dataset.date = key;
    button.disabled = !e;
    button.classList.toggle("is-selected", key === selected);
    button.classList.toggle("is-muted", day.getUTCMonth() !== month);
    button.classList.toggle("is-today", key === todayVietnam());
    button.setAttribute("aria-pressed", String(key === selected));
    button.tabIndex = key === selected ? 0 : -1;
    button.setAttribute("aria-label", `${key}${e ? ", " + e.lunarLabel : ""}`);
    button.append(
      element("strong", String(day.getUTCDate())),
      element(
        "small",
        e
          ? e.lunarDay === 1
            ? `1/${e.lunarMonth}${e.leap ? "n" : ""}`
            : String(e.lunarDay)
          : "—",
      ),
    );
    if (e?.holiday) {
      const dot = element("i", "•");
      dot.setAttribute("aria-label", e.holiday);
      button.append(dot);
    }
    grid.append(button);
  }
  for (const button of $$<HTMLButtonElement>("[data-month-delta]"))
    button.disabled =
      button.dataset.monthDelta === "-1"
        ? year === 1900 && month === 0
        : year === 2100 && month === 11;
}
if (page === "home" || page === "calendar") {
  safely(() => updateDate(page === "home" ? todayVietnam() : selected));
  $<HTMLInputElement>("#calendar-date")?.addEventListener("change", (event) =>
    safely(() => {
      updateDate((event.target as HTMLInputElement).value, true, true);
    }),
  );
  $('[data-action="today"]')?.addEventListener("click", () =>
    safely(() => updateDate(todayVietnam(), true, true)),
  );
  for (const button of $$("[data-month-delta]"))
    button.addEventListener("click", () =>
      safely(() => {
        const d = parseDate(selected)!;
        const target = new Date(
          Date.UTC(
            d.getUTCFullYear(),
            d.getUTCMonth() + Number(button.dataset.monthDelta),
            1,
          ),
        );
        const last = new Date(
          Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0),
        ).getUTCDate();
        target.setUTCDate(Math.min(d.getUTCDate(), last));
        if (target.getUTCFullYear() >= 1900 && target.getUTCFullYear() <= 2100)
          updateDate(dateKey(target), true, true);
      }),
    );
  $(".calendar-grid")?.addEventListener("click", (event) => {
    const target = (event.target as Element).closest<HTMLButtonElement>(
      "[data-date]",
    );
    if (target && !target.disabled)
      safely(() => {
        updateDate(target.dataset.date!, true, true);
        $<HTMLButtonElement>(`.day-cell[data-date="${selected}"]`)?.focus({
          preventScroll: true,
        });
      });
  });
  $(".calendar-grid")?.addEventListener("keydown", (event) => {
    const key = (event as KeyboardEvent).key;
    const delta: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -7,
      ArrowDown: 7,
    };
    if (!(key in delta)) return;
    event.preventDefault();
    const next = plusCalendarDays(selected, delta[key]);
    if (!solarToLunar(next)) return;
    updateDate(next, true, true);
    $<HTMLButtonElement>(`.day-cell[data-date="${selected}"]`)?.focus({
      preventScroll: true,
    });
  });
  if (page === "home")
    setInterval(() => {
      if (selected !== todayVietnam()) safely(() => updateDate(todayVietnam()));
    }, 60_000);
}
// Real saved dates, shared by calendar and personal views.
const dialog = $<HTMLDialogElement>("#save-dialog")!,
  saveForm = $<HTMLFormElement>("#save-form")!;
document.addEventListener("click", (event) => {
  const button = (event.target as Element).closest<HTMLElement>(
    '[data-action="save-date"]',
  );
  if (!button) return;
  const date = button.dataset.date || selected;
  if (!solarToLunar(date)) return;
  const saved = loadData().days.find((d) => d.date === date);
  (saveForm.elements.namedItem("date") as HTMLInputElement).value = date;
  (saveForm.elements.namedItem("title") as HTMLInputElement).value =
    saved?.title || `Ngày ${label(date)}`;
  (saveForm.elements.namedItem("note") as HTMLTextAreaElement).value =
    saved?.note || "";
  $("#save-date-label")!.textContent = label(date);
  dialog.showModal();
});
$("[data-close-dialog]")?.addEventListener("click", () => dialog.close());
saveForm.addEventListener("submit", (event) => {
  event.preventDefault();
  safely(() => {
    const data = new FormData(saveForm),
      day = {
        date: String(data.get("date")),
        title: String(data.get("title")).trim(),
        note: String(data.get("note")).trim(),
      };
    if (!day.title) throw new Error("Nhập tên cho ngày đã lưu.");
    persist((store) => {
      store.days = store.days.filter((d) => d.date !== day.date);
      if (store.days.length >= 500)
        throw new Error(
          "Đã có 500 ngày. Bạn có thể sao lưu và bỏ bớt ngày cũ.",
        );
      store.days.push(day);
    });
    dialog.close();
    toast("Đã lưu ngày và ghi chú trên trình duyệt.");
    renderSavedDays();
  });
});
function download(text: string, name: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = element("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
function calendarFile(day: SavedDay) {
  const escape = (s: string) =>
    s
      .replace(/\\/g, "\\\\")
      .replace(/\n/g, "\\n")
      .replace(/,/g, "\\,")
      .replace(/;/g, "\\;");
  const d = parseDate(day.date)!;
  const end = dateKey(new Date(d.getTime() + 86400000));
  const stamp = new Date()
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}Z/, "Z");
  download(
    [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//An Nhien//Personal Calendar//VI",
      "BEGIN:VEVENT",
      `UID:${day.date}-annhien@local`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${day.date.replace(/-/g, "")}`,
      `DTEND;VALUE=DATE:${end.replace(/-/g, "")}`,
      `SUMMARY:${escape(day.title)}`,
      `DESCRIPTION:${escape(day.note)}`,
      "END:VEVENT",
      "END:VCALENDAR",
      "",
    ].join("\r\n"),
    `an-nhien-${day.date}.ics`,
    "text/calendar;charset=utf-8",
  );
}
function renderSavedDays() {
  const container = $("#saved-days");
  if (!container) return;
  container.replaceChildren();
  const allDays = loadData().days.sort((a, b) => a.date.localeCompare(b.date));
  const days = [
    ...allDays.filter((d) => d.date >= todayVietnam()),
    ...allDays.filter((d) => d.date < todayVietnam()).reverse(),
  ];
  if (!days.length) {
    container.append(
      element("p", "Chưa có ngày đã lưu trong trình duyệt này.", "empty-state"),
    );
    return;
  }
  let section = "";
  for (const day of days) {
    const group = day.date >= todayVietnam() ? "Sắp tới" : "Đã qua";
    if (group !== section) {
      const heading = element("h3", group);
      heading.style.gridColumn = "1 / -1";
      container.append(heading);
      section = group;
    }
    const card = element("article", "", "card");
    card.append(
      element("h3", day.title),
      element("p", label(day.date)),
      element("p", day.note),
    );
    const row = element("div", "", "row"),
      edit = element("button", "Sửa", "button-secondary"),
      ics = element("button", "Tải tệp lịch", "button-secondary"),
      remove = element("button", "Bỏ lưu", "button-secondary");
    edit.dataset.action = "save-date";
    edit.dataset.date = day.date;
    ics.onclick = () => calendarFile(day);
    remove.onclick = () =>
      safely(() => {
        persist((d) => (d.days = d.days.filter((v) => v.date !== day.date)));
        renderSavedDays();
        toast("Đã bỏ lưu ngày.");
      });
    row.append(edit, ics, remove);
    card.append(row);
    container.append(card);
  }
}
// Converter validates before constructing JS Date (no silent 31 February normalization).
$<HTMLFormElement>("#converter-form")?.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget as HTMLFormElement;
  const target = $("#converter-result")!;
  try {
    const values = new FormData(form),
      d = Number(values.get("day")),
      m = Number(values.get("month")),
      y = Number(values.get("year"));
    let date: string | null;
    if (values.get("direction") === "lunar")
      date = lunarToSolar(d, m, y, values.has("leap"));
    else {
      const key = `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      date = solarToLunar(key) ? key : null;
    }
    if (!date)
      throw new Error("Ngày không hợp lệ. Kiểm tra năm, tháng và tháng nhuận.");
    const e = solarToLunar(date)!;
    target.replaceChildren(
      element("h2", `${label(date)} dương lịch`),
      element("p", e.lunarLabel),
    );
    const a = element("a", "Xem chi tiết & lưu ngày", "button-secondary");
    a.href = `/lich-viet/?date=${date}`;
    target.append(a);
  } catch (error) {
    target.textContent =
      error instanceof Error ? error.message : "Không chuyển đổi được.";
  }
});
$<HTMLSelectElement>('#converter-form [name="direction"]')?.addEventListener(
  "change",
  (event) => {
    const checkbox = $<HTMLInputElement>('#converter-form [name="leap"]')!;
    checkbox.disabled = (event.target as HTMLSelectElement).value === "solar";
    if (checkbox.disabled) checkbox.checked = false;
  },
);
const planningForm = $<HTMLFormElement>("#planning-form");
if (planningForm) {
  const purposeInput = planningForm.elements.namedItem(
    "purpose",
  ) as HTMLSelectElement;
  const partner = planningForm.elements.namedItem(
    "partnerBirthday",
  ) as HTMLInputElement;
  // Only accept known public purpose aliases. Never auto-submit or infer personal data.
  const purposeAliases: Record<string,string> = {'khai-truong':'Khai trương'};
  const linkedPurpose = purposeAliases[new URLSearchParams(location.search).get('purpose') || ''];
  if (linkedPurpose) purposeInput.value = linkedPurpose;
  const updatePartner = () => {
    const wedding = purposeInput.value === "Cưới hỏi";
    $("#planning-partner-field")!.hidden = !wedding;
    partner.disabled = !wedding;
  };
  purposeInput.onchange = updatePartner;
  updatePartner();
}
planningForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget as HTMLFormElement,
    result = $("#planning-results")!;
  result.replaceChildren();
  try {
    const v = new FormData(form),
      start = String(v.get("start")),
      end = String(v.get("end")),
      birthday = String(v.get("birthday") || "");
    const purpose = String(v.get("purpose"));
    if (!isPlanningPurpose(purpose)) throw Error("Chọn việc dự định hợp lệ.");
    const report = planDays(start, end, purpose, {
      birthday: birthday || undefined,
      partnerBirthday: String(v.get("partnerBirthday") || "") || undefined,
      excludeTaboo: v.has("taboo"),
      weekendsOnly: v.has("weekends"),
    });
    const list = report.matches;
    result.append(
      element("h2", `${list.length} ngày cho kế hoạch ${v.get("purpose")}`),
    );
    result.append(
      element("p", purposeRules[purpose].scope),
      element(
        "p",
        `${report.baselineCount} ngày qua bộ lọc chung; loại thêm ${report.rejectedPurpose} ngày do trực, ${report.rejectedPartner} ngày xung tuổi người còn lại, ${report.rejectedWeekend} ngày không phải cuối tuần. ${report.ruleVersion}`,
        "source-note",
      ),
    );
    if (!list.length)
      result.append(
        element(
          "p",
          "Không có ngày thỏa bộ lọc trong khoảng này. Thử thay đổi khoảng ngày hoặc tiêu chí.",
        ),
      );
    for (const match of list) {
      const e = match.entry;
      const card = element("article", "", "card");
      card.append(
        element("h3", `${e.weekday}, ${label(e.date)}`),
        element("p", e.lunarLabel),
        element(
          "p",
          `${e.spirit} hoàng đạo · Ngày ${e.dayCanChi}. ${v.has("taboo") ? "Không thuộc ngày âm Tam nương, Nguyệt kỵ." : ""}${birthday ? " Không có chi ngày đối xung năm sinh âm lịch." : ""}`,
        ),
      );
      card.append(element("p", `Trực ${match.officer} · ${match.reason}`));
      const a = element("a", "Xem ngày & lưu ghi chú", "button-secondary");
      a.href = `/lich-viet/?date=${e.date}`;
      card.append(a);
      result.append(card);
    }
  } catch (error) {
    result.append(
      element(
        "p",
        error instanceof Error ? error.message : "Chưa tìm được ngày.",
      ),
    );
  }
});
$<HTMLFormElement>("#zodiac-form")?.addEventListener("submit", (event) => {
  event.preventDefault();
  const birthday = String(
    new FormData(event.currentTarget as HTMLFormElement).get("birthday"),
  );
  const e = solarToLunar(birthday),
    root = $("#zodiac-result")!;
  if (!e || birthday > todayVietnam()) {
    root.textContent = "Ngày sinh không hợp lệ.";
    return;
  }
  const b = mod(e.lunarYear + 8, 12),
    current = solarToLunar(todayVietnam())!;
  root.replaceChildren(
    element("h2", `${e.yearName} · ${animals[b]}`),
    element("p", e.lunarLabel),
    element(
      "p",
      `Tuổi mụ: ${current.lunarYear - e.lunarYear + 1} (theo năm âm lịch).`,
    ),
    element(
      "p",
      `Tam hợp: ${[b, (b + 4) % 12, (b + 8) % 12].map((i) => branches[i]).join(" – ")}. Lục hợp: ${branches[mod(1 - b, 12)]}. Đối xung: ${branches[(b + 6) % 12]}.`,
    ),
  );
});
// Text filtering remains progressive: all reading links work without JavaScript.
if (page === "culture") {
  let category =
    new URL(location.href).searchParams.get("muc") === "van-khan"
      ? "Văn khấn"
      : "Tất cả";
  const filter = () => {
    const query = normalize($<HTMLInputElement>("#culture-search")!.value);
    let count = 0;
    for (const card of $$<HTMLAnchorElement>("#culture-list [data-search]")) {
      card.hidden = !(
        normalize(card.dataset.search || "").includes(query) &&
        (category === "Tất cả" || card.dataset.category === category)
      );
      if (!card.hidden) count++;
    }
    $("#culture-empty")!.hidden = count > 0;
    for (const b of $$<HTMLButtonElement>("button[data-category]"))
      b.setAttribute("aria-pressed", String(b.dataset.category === category));
  };
  $("#culture-search")?.addEventListener("input", filter);
  for (const b of $$<HTMLButtonElement>("button[data-category]"))
    b.onclick = () => {
      category = b.dataset.category!;
      filter();
    };
  filter();
}
function updateBookmarks() {
  const saved = loadData().bookmarks;
  for (const button of $$<HTMLButtonElement>("[data-bookmark]")) {
    const active = saved.includes(button.dataset.bookmark!);
    button.setAttribute("aria-pressed", String(active));
    const kind=button.dataset.bookmarkKind==='sutra'?'kinh':'phẩm';
    const text=active?`Bỏ đánh dấu ${kind}`:`Đánh dấu ${kind}`;
    if(button.hasAttribute('data-bookmark-icon')){button.setAttribute('aria-label',text);button.title=text;}
    else button.textContent=text;
  }
}
for (const button of $$<HTMLButtonElement>("[data-bookmark]"))
  button.onclick = () =>
    safely(() => {
      persist((data) => {
        const id = button.dataset.bookmark!;
        data.bookmarks = data.bookmarks.includes(id)
          ? data.bookmarks.filter((x) => x !== id)
          : [...data.bookmarks, id];
      });
      updateBookmarks();
      filterSutras();
    });
if(page==='verified-reader')updateBookmarks();
function filterSutras() {
  const query = normalize($<HTMLInputElement>("#sutra-search")?.value || ""),
    only = $<HTMLInputElement>("#sutra-saved")?.checked,
    saved = loadData().bookmarks;
  let count = 0;
  for (const c of $$("[data-chapter]")) {
    c.hidden = !(
      normalize(c.dataset.search || "").includes(query) &&
      (!only || saved.includes(c.dataset.chapter!))
    );
    if (!c.hidden) count++;
  }
  const collection=$<HTMLDetailsElement>('#phap-cu-collection');if(collection){collection.hidden=count===0;if(query||only)collection.open=count>0;}
  let externalCount = 0;
  for (const card of $$("[data-external-ref]")) {
    card.hidden =
      Boolean(only) || !normalize(card.dataset.search || "").includes(query);
    if (!card.hidden) externalCount++;
  }
  const externalSection = $("#external-sutras");
  if (externalSection) externalSection.hidden = externalCount === 0;
  if(externalSection instanceof HTMLDetailsElement && query)externalSection.open=externalCount>0;
  count += externalCount;
  for(const row of $$<HTMLElement>('[data-verified-book]')){row.hidden=!(normalize(row.dataset.search||'').includes(query)&&(!only||saved.includes(row.dataset.readingId!)));if(!row.hidden)count++;}
  const verifiedSection=$('#verified-sutras');if(verifiedSection)verifiedSection.hidden=!$$<HTMLElement>('[data-verified-book]').some(row=>!row.hidden);
  if ($("#sutra-empty")) $("#sutra-empty")!.hidden = count > 0;
}
if (page === "sutras") {
  updateBookmarks();
  const player=$<HTMLAudioElement>('#library-sound'),toggle=$<HTMLButtonElement>('#library-sound-toggle'),soundStatus=$('#library-sound-status');
  if(player&&toggle){const sync=()=>{toggle.setAttribute('aria-pressed',String(!player.paused));toggle.setAttribute('aria-label',player.paused?'Phát tiếng mõ':'Tạm dừng tiếng mõ');if(soundStatus)soundStatus.textContent=player.paused?'Mẫu thu thật · phát lặp':'Đang phát tiếng mõ · phát lặp';toggle.textContent=player.paused?'▶':'Ⅱ';};toggle.onclick=()=>{if(player.paused)void player.play().then(sync).catch(()=>toast('Bấm phát để nghe tiếng mõ.'));else{player.pause();sync();}};player.addEventListener('play',sync);player.addEventListener('pause',sync);window.addEventListener('pagehide',()=>player.pause());toggle.disabled=false;}
  $("#sutra-search")?.addEventListener("input", filterSutras);
  $("#sutra-saved")?.addEventListener("change", filterSutras);
  const last = loadData().lastChapter;
  if (/^dhp\d+-\d+$/.test(last)) {
    const resume = $<HTMLAnchorElement>("#resume-reading")!;
    resume.href = `/kinh-phat/${last}/`;
    resume.textContent = "Đọc tiếp";
    const title=$('#resume-title');const link=$<HTMLAnchorElement>(`[data-chapter="${last}"] h3 a`);if(title&&link)title.textContent=`Kinh Pháp Cú · ${link.textContent}`;
  }
  else if(/^sutra-(?:a-di-da|pho-mon)$/.test(last)){const target=$<HTMLAnchorElement>(`#verified-${last.replace('sutra-','')}`);const resume=$<HTMLAnchorElement>('#resume-reading');if(target&&resume){resume.href=target.href;resume.textContent='Đọc tiếp';$('#resume-title')!.textContent=target.textContent;$('#resume-cover-label')!.textContent=target.textContent;$('#resume-summary')!.textContent='Bản dịch cộng đồng · Tiếp tục lần đọc trước';}}
}
if (page === "reader") {
  const reader = $("[data-reading]")!,
    id = reader.dataset.reading!,
    range = $<HTMLInputElement>("#reader-size")!;
  range.value = String(loadData().readerSize);
  const resize = () =>
    reader.style.setProperty(
      "--reading-size",
      `${Number(range.value) / 16}rem`,
    );
  resize();
  range.oninput = resize;
  range.onchange = () =>
    safely(() => {
      persist((d) => (d.readerSize = Number(range.value)));
    });
  safely(() => {
    persist((d) => (d.lastChapter = id));
  });
  updateBookmarks();
  const shareVerse = $<HTMLSelectElement>("#share-verse")!;
  const linkedVerse = document.getElementById(location.hash.slice(1))?.dataset
    .verse;
  if (
    linkedVerse &&
    [...shareVerse.options].some((option) => option.value === linkedVerse)
  )
    shareVerse.value = linkedVerse;
  $("#share-verse-button")!.onclick = async () => {
    const lines = $$<HTMLElement>("[data-verse]", reader).filter(
      (line) => line.dataset.verse === shareVerse.value,
    );
    if (!lines[0]) return;
    const url = new URL(location.href);
    url.hash = lines[0].id;
    const title = `Kinh Pháp Cú · Kệ ${shareVerse.value.replace("dhp", "")}`;
    const shareStatus = $("#verse-share-status")!;
    const link = $<HTMLInputElement>("#verse-share-link")!;
    link.value = url.href;
    link.hidden = false;
    try {
      if (navigator.share)
        await navigator.share({
          title,
          text: `${title} · Bản dịch Hòa thượng Thích Minh Châu, nguồn SuttaCentral.`,
          url: url.href,
        });
      else {
        await navigator.clipboard.writeText(url.href);
        shareStatus.textContent =
          "Đã sao chép liên kết bài kệ. Bạn có thể gửi cho người thân.";
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError")
        shareStatus.textContent =
          "Đã đóng chia sẻ. Liên kết bài kệ vẫn ở bên dưới.";
      else {
        shareStatus.textContent =
          "Bạn có thể sao chép liên kết bài kệ ở ô bên dưới.";
        link.focus();
        link.select();
      }
    }
  };
  void document.fonts.ready.then(() => {
    if (location.hash) return;
    try {
      const position = Number(localStorage.getItem(`anNhien.offset.${id}`));
      if (Number.isFinite(position) && position > 0)
        requestAnimationFrame(() =>
          window.scrollTo(
            0,
            Math.max(
              0,
              Math.min(
                position,
                document.documentElement.scrollHeight - innerHeight,
              ),
            ),
          ),
        );
    } catch {
      /* Reading remains available when storage is blocked. */
    }
  });
  window.addEventListener("pagehide", () => {
    try {
      localStorage.setItem(`anNhien.offset.${id}`, String(scrollY));
    } catch {
      /* Optional resume must not block reading. */
    }
  });
}
if (page === "home") {
  void import("../data/phap-cu.json")
    .then(({ default: book }) => {
      const verses = book.chapters.flatMap((c) => {
        const groups = new Map<string, string[]>();
        for (const s of c.segments) {
          if (
            s.id.includes(":0") ||
            !s.text.trim() ||
            /^het (?:pham|kinh)(?:\s|$)/.test(normalize(s.text).trim())
          )
            continue;
          const id = s.id.split(":")[0];
          groups.set(id, [...(groups.get(id) || []), s.text]);
        }
        return [...groups.values()]
          .map((lines) => ({ chapter: c, text: lines.join("\n") }))
          .filter((v) => v.text.length <= 300);
      });
      const index =
          Math.floor(parseDate(todayVietnam())!.getTime() / 86400000) %
          verses.length,
        v = verses[index],
        card = $("[data-quote]")!;
      $("blockquote", card)!.textContent = v.text;
      const link = $<HTMLAnchorElement>("a", card)!;
      link.href = `/kinh-phat/${v.chapter.id}/`;
      link.textContent = `Kinh Pháp Cú · ${v.chapter.title}`;
    })
    .catch(() => {
      /* Keep the complete source verse already in HTML. */
    });
}
// Personal settings and actual user-owned data, no simulated users or counters.
function renderFavorites() {
  const root = $("#favorite-videos");
  if (!root) return;
  root.replaceChildren();
  const ids = loadData().favorites,
    items = videos.filter((v) => ids.includes(v.youtubeId));
  if (!items.length) {
    root.append(
      element(
        "p",
        "Bạn chưa đánh dấu video nào trong danh sách hiện tại.",
        "empty-state",
      ),
    );
    return;
  }
  for (const video of items) {
    const card = element("article", "", "card"),
      a = element("a", video.title);
    a.href = `https://www.youtube.com/shorts/${video.youtubeId}`;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    card.append(a, element("p", video.channel));
    const remove = element("button", "Bỏ yêu thích", "button-secondary");
    remove.onclick = () =>
      safely(() => {
        persist(
          (d) =>
            (d.favorites = d.favorites.filter((id) => id !== video.youtubeId)),
        );
        renderFavorites();
      });
    card.append(remove);
    root.append(card);
  }
}
if (page === "personal") {
  void import("./recurring")
    .then((module) => module.setupRecurring(toast))
    .catch(() => toast("Chưa mở được lịch âm lặp. Hãy tải lại trang."));
  const data = loadData(),
    profile = $<HTMLFormElement>("#profile-form")!,
    settings = $<HTMLFormElement>("#settings-form")!;
  for (const name of ["name", "birthday"] as const)
    (profile.elements.namedItem(name) as HTMLInputElement).value =
      data.profile[name];
  (settings.elements.namedItem("scale") as HTMLSelectElement).value = String(
    data.settings.scale,
  );
  for (const [name, key] of [
    ["paper", "paper"],
    ["guide", "guide"],
    ["quote", "quote"],
  ] as const)
    (settings.elements.namedItem(name) as HTMLInputElement).checked =
      data.settings[key];
  profile.onsubmit = (event) => {
    event.preventDefault();
    safely(() => {
      const v = new FormData(profile),
        name = String(v.get("name")).trim(),
        birthday = String(v.get("birthday"));
      if (
        birthday &&
        (!parseDate(birthday) ||
          birthday < "1900-01-01" ||
          birthday > todayVietnam())
      )
        throw new Error("Ngày sinh không hợp lệ.");
      persist((d) => (d.profile = { name, birthday }));
      toast("Đã lưu thông tin của bạn.");
    });
  };
  settings.onsubmit = (event) => {
    event.preventDefault();
    safely(() => {
      const v = new FormData(settings);
      persist(
        (d) =>
          (d.settings = {
            scale: Number(v.get("scale")),
            paper: v.has("paper"),
            guide: v.has("guide"),
            quote: v.has("quote"),
          }),
      );
      applySettings();
      toast("Đã lưu tùy chỉnh.");
    });
  };
  renderSavedDays();
  renderFavorites();
  $("#export-data")!.onclick = () =>
    download(
      JSON.stringify(loadData(), null, 2),
      `an-nhien-${todayVietnam()}.json`,
      "application/json",
    );
  $<HTMLInputElement>("#import-data")!.onchange = async (event) => {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    try {
      if (file.size > 1_000_000)
        throw new Error("Tệp sao lưu quá lớn. Giới hạn 1 MB.");
      const data = validateData(JSON.parse(await file.text()));
      if (!confirm("Thay dữ liệu An Nhiên hiện tại bằng bản sao lưu này?"))
        return;
      saveData(data);
      location.reload();
    } catch (error) {
      toast(
        error instanceof Error ? error.message : "Bản sao lưu không hợp lệ.",
      );
    }
  };
}
for (const input of $$<HTMLInputElement>('input[type="date"][name="birthday"]'))
  input.max = todayVietnam();
// Offline intent assistant, persists a bounded conversation only after a real answer.
if (page === "assistant") {
  const form = $<HTMLFormElement>("#chat-form")!,
    list = $("#chat-list")!,
    input = $<HTMLTextAreaElement>("textarea", form)!;
  let busy = false;
  const render = () => {
    list.replaceChildren(
      element(
        "p",
        "Xin chào! Bạn muốn tra ngày âm, tuổi, phong tục hay Kinh Pháp Cú?",
        "chat-bubble",
      ),
    );
    for (const m of loadData().messages) {
      const bubble = element(
        "p",
        m.text,
        `chat-bubble${m.isUser ? " is-user" : ""}`,
      );
      bubble.style.whiteSpace = "pre-wrap";
      list.append(bubble);
    }
    list.scrollTop = list.scrollHeight;
  };
  render();
  const send = async (text: string) => {
    if (busy || !text.trim()) return;
    busy = true;
    $<HTMLButtonElement>('button[type="submit"]', form)!.disabled = true;
    try {
      const data = loadData(),
        result = await answer(
          text.trim(),
          data.messages,
          data.profile.birthday,
        );
      persist((d) => {
        d.messages = [
          ...d.messages,
          { text: text.trim(), isUser: true },
          { text: result, isUser: false },
        ].slice(-60);
      });
      input.value = "";
      render();
    } catch {
      toast("Chưa trả lời hoặc lưu được hội thoại. Bạn thử lại nhé.");
    } finally {
      busy = false;
      $<HTMLButtonElement>('button[type="submit"]', form)!.disabled = false;
      input.focus();
    }
  };
  form.onsubmit = (event) => {
    event.preventDefault();
    void send(input.value);
  };
  for (const chip of $$("[data-prompt]"))
    chip.onclick = () => {
      void send(chip.dataset.prompt!);
    };
  $("#clear-chat")!.onclick = () => {
    if (confirm("Xóa lịch sử hội thoại trong trình duyệt này?"))
      safely(() => {
        persist((d) => (d.messages = []));
        render();
      });
  };
}
// Official YouTube embed: no download, overlay or custom player branding.
if (page === "videos") {
  const history: typeof videos = [];
  let index = 0,
    activated = false,
    startY: number | null = null;
  const cycle = () => {
    const next = [...videos];
    for (let i = next.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [next[i], next[j]] = [next[j], next[i]];
    }
    if (next.length > 1 && next[0].youtubeId === history.at(-1)?.youtubeId)
      [next[0], next[1]] = [next[1], next[0]];
    history.push(...next);
  };
  cycle();
  const render = () => {
    const v = history[index];
    $("#video-title")!.textContent = v.title;
    $("#video-channel")!.textContent = v.channel;
    $<HTMLAnchorElement>("#video-source")!.href =
      `https://www.youtube.com/shorts/${v.youtubeId}`;
    const favorite = $("#video-favorite")!,
      saved = loadData().favorites.includes(v.youtubeId);
    favorite.textContent = saved ? "Bỏ yêu thích" : "Yêu thích";
    favorite.setAttribute("aria-pressed", String(saved));
    $<HTMLButtonElement>("#video-prev")!.disabled = index === 0;
    const container = $("#video-player")!;
    container.replaceChildren();
    if (activated) {
      const iframe = element("iframe");
      const url = new URL(
        `https://www.youtube-nocookie.com/embed/${v.youtubeId}`,
      );
      url.searchParams.set("autoplay", "1");
      url.searchParams.set("mute", "1");
      url.searchParams.set("playsinline", "1");
      url.searchParams.set("origin", location.origin);
      iframe.src = url.href;
      iframe.title = `YouTube: ${v.title}`;
      iframe.allow =
        "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      iframe.allowFullscreen = true;
      iframe.referrerPolicy = "strict-origin-when-cross-origin";
      container.append(iframe);
    } else {
      container.append(
        element("p", "Chỉ tải trình phát YouTube khi bạn bấm xem."),
      );
      const button = element("button", "Phát video", "button");
      button.id = "video-play";
      button.onclick = () => {
        activated = true;
        render();
      };
      container.append(button);
    }
  };
  const move = (direction: number) => {
    if (direction < 0 && index === 0) return;
    index += direction;
    if (index >= history.length) cycle();
    render();
  };
  $("#video-next")!.onclick = () => move(1);
  $("#video-prev")!.onclick = () => move(-1);
  $("#video-favorite")!.onclick = () =>
    safely(() => {
      const id = history[index].youtubeId;
      persist(
        (d) =>
          (d.favorites = d.favorites.includes(id)
            ? d.favorites.filter((x) => x !== id)
            : [...d.favorites, id]),
      );
      const button = $("#video-favorite")!;
      const saved = loadData().favorites.includes(id);
      button.textContent = saved ? "Bỏ yêu thích" : "Yêu thích";
      button.setAttribute("aria-pressed", String(saved));
    });
  $("#video-share")!.onclick = async () => {
    const v = history[index],
      url = `https://www.youtube.com/shorts/${v.youtubeId}`;
    try {
      if (navigator.share) await navigator.share({ title: v.title, url });
      else {
        await navigator.clipboard.writeText(url);
        toast("Đã chép liên kết video.");
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError"))
        toast("Bạn có thể mở nguồn YouTube để chia sẻ liên kết.");
    }
  };
  const stage = $("#video-stage")!;
  stage.addEventListener(
    "touchstart",
    (event) => (startY = (event as TouchEvent).touches[0].clientY),
    { passive: true },
  );
  stage.addEventListener(
    "touchend",
    (event) => {
      if (startY === null) return;
      const delta = (event as TouchEvent).changedTouches[0].clientY - startY;
      if (Math.abs(delta) > 70) move(delta < 0 ? 1 : -1);
      startY = null;
    },
    { passive: true },
  );
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      $("#video-player")!.replaceChildren();
      activated = false;
    } else render();
  });
  window.addEventListener("pagehide", () =>
    $("#video-player")?.replaceChildren(),
  );
  render();
}
if (page === "audio")
  void import("./audio")
    .then((module) => module.setupAudio(toast))
    .catch(() => toast("Chưa mở được thư viện âm thanh."));
if (
  import.meta.env.PROD &&
  "serviceWorker" in navigator &&
  window.isSecureContext
)
  navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {});
if (page === "astrology")
  void import("./astrology")
    .then((module) => module.setupAstrology(toast))
    .catch(() => toast("Chưa tải được công cụ lập lá số. Hãy tải lại trang."));
if (page === "tet-guide")
  void import("./tet")
    .then((module) => module.setupTetGuide(toast))
    .catch(() =>
      toast(
        "Chưa mở được công cụ in. Hãy tải lại trang; nội dung vẫn đọc được bên dưới.",
      ),
    );
