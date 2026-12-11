import { label, todayVietnam } from "../lib/calendar";
import {
  loadRecurring,
  saveRecurring,
  parseRecurringBackup,
  validateRecurringEvent,
  nextOccurrence,
  recurringIcs,
  kindLabel,
  recurrenceLabel,
  missingDayLabel,
  RECURRING_KEY,
  type RecurringEvent,
} from "../lib/recurring";

export function setupRecurring(toast: (text: string) => void) {
  const root = document.querySelector<HTMLElement>("[data-recurring]");
  if (!root || root.dataset.ready) return;
  root.dataset.ready = "true";
  const get = <T extends HTMLElement = HTMLElement>(id: string) =>
    root.querySelector<T>(`#recurring-${id}`)!;
  const form = get<HTMLFormElement>("form"),
    fields = get<HTMLFieldSetElement>("fields"),
    editor = get<HTMLDetailsElement>("editor");
  let editing: string | null = null,
    snapshot = "",
    failed = true;
  const input = (id: string) =>
    get<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(id);
  const report = (message: string) => {
    get("message").hidden = false;
    get("message").textContent = message;
    toast(message);
  };
  const node = (tag: string, text: string, className = "") => {
    const el = document.createElement(tag);
    el.textContent = text;
    el.className = className;
    return el;
  };
  const download = (text: string, name: string, type: string) => {
    const url = URL.createObjectURL(new Blob([text], { type }));
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const guarded = (action: () => void) => {
    try {
      action();
    } catch (error) {
      report(
        error instanceof Error
          ? error.message
          : "Chưa thực hiện được. Vui lòng thử lại.",
      );
    }
  };
  const monthVisibility = () => {
    get("month-field").hidden = input("frequency").value === "monthly";
  };
  function reset() {
    editing = null;
    snapshot = "";
    form.reset();
    fields.disabled = failed;
    get("cancel").hidden = true;
    get("form-title").textContent = "Thêm ngày âm lặp";
    monthVisibility();
    editor.open = false;
  }
  function edit(event: RecurringEvent) {
    editing = event.id;
    snapshot = JSON.stringify(event);
    for (const [id, value] of Object.entries({
      title: event.title,
      kind: event.kind,
      frequency: event.frequency,
      day: event.lunarDay,
      month: event.lunarMonth ?? 1,
      leap: event.leapPolicy,
      missing: event.missingDayPolicy,
      "start-year": event.startYear ?? "",
      note: event.note,
    }))
      input(id).value = String(value);
    get("form-title").textContent = "Sửa chuỗi ngày âm";
    get("cancel").hidden = false;
    monthVisibility();
    editor.open = true;
    input("title").focus();
  }
  function render() {
    const data = loadRecurring();
    failed = false;
    fields.disabled = false;
    get<HTMLButtonElement>("preset-one").disabled = false;
    get<HTMLButtonElement>("preset-full").disabled = false;
    get("retry").hidden = true;
    const list = get("list");
    list.replaceChildren();
    if (!data.events.length)
      list.append(
        node(
          "p",
          "Chưa có ngày âm cần nhớ. Thêm ngày giỗ, sinh nhật hoặc chọn mùng Một, ngày rằm.",
          "empty-state",
        ),
      );
    const sorted = data.events
      .map((event) => ({ event, next: nextOccurrence(event) }))
      .sort(
        (a, b) =>
          (a.next?.date ?? "9999").localeCompare(b.next?.date ?? "9999") ||
          a.event.title.localeCompare(b.event.title, "vi"),
      );
    for (const { event, next } of sorted) {
      const card = node("article", "", "card stack");
      card.dataset.recurringId = event.id;
      card.append(
        node("p", kindLabel(event.kind), "eyebrow"),
        node("h3", event.title),
        node("p", recurrenceLabel(event)),
      );
      if (event.lunarDay === 30)
        card.append(
          node("p", missingDayLabel(event.missingDayPolicy), "source-note"),
        );
      if (event.startYear)
        card.append(node("p", `Từ năm âm ${event.startYear}`, "source-note"));
      if (next) {
        const link = document.createElement("a");
        link.href = `/lich-viet/?date=${next.date}`;
        link.textContent = `Lần tới: ${label(next.date)} dương lịch`;
        card.append(
          link,
          node(
            "p",
            `${next.lunarDay}/${next.lunarMonth}${next.leap ? " nhuận" : ""}/${next.lunarYear} âm lịch${next.adjusted ? " · Dùng ngày 29 vì tháng thiếu ngày 30" : ""}`,
            "source-note",
          ),
        );
      } else
        card.append(
          node(
            "p",
            "Chưa có lần tới phù hợp trong phạm vi ngày dương đến 31/12/2100. Kiểm tra năm bắt đầu và quy ước tháng nhuận.",
            "source-note",
          ),
        );
      if (event.note) card.append(node("p", event.note));
      const actions = node("div", "", "row");
      const button = (text: string, action: () => void) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "button-secondary";
        b.textContent = text;
        b.addEventListener("click", () => guarded(action));
        actions.append(b);
        return b;
      };
      button("Sửa chuỗi", () => edit(event));
      button("Tải lịch lần tới (.ics)", () => {
        const current = loadRecurring().events.find((e) => e.id === event.id);
        if (!current)
          throw new Error(
            "Chuỗi đã thay đổi ở cửa sổ khác. Hãy tải lại danh sách.",
          );
        const file = recurringIcs(current);
        if (!file) throw new Error("Không có lần tới trong phạm vi dữ liệu.");
        download(file.content, file.filename, "text/calendar;charset=utf-8");
        report(
          "Đã tạo lịch cho một lần tới. Đặt lời nhắc trong ứng dụng lịch của bạn.",
        );
      }).disabled = !next;
      button("Xóa chuỗi", () => {
        if (!confirm(`Xóa toàn bộ chuỗi “${event.title}”?`)) return;
        const data = loadRecurring();
        saveRecurring({
          ...data,
          events: data.events.filter((e) => e.id !== event.id),
        });
        if (editing === event.id) reset();
        render();
        report("Đã xóa chuỗi ngày âm.");
      });
      card.append(actions);
      list.append(card);
    }
  }
  function reload() {
    try {
      render();
    } catch (error) {
      failed = true;
      fields.disabled = true;
      get<HTMLButtonElement>("preset-one").disabled = true;
      get<HTMLButtonElement>("preset-full").disabled = true;
      get("retry").hidden = false;
      get("list").replaceChildren(
        node(
          "p",
          "Chưa đọc được danh sách. Dữ liệu cũ được giữ nguyên; thử lại hoặc khôi phục bản sao lưu hợp lệ.",
          "empty-state",
        ),
      );
      report(error instanceof Error ? error.message : "Chưa đọc được dữ liệu.");
    }
  }
  input("frequency").addEventListener("change", monthVisibility);
  get("cancel").addEventListener("click", reset);
  get("retry").addEventListener("click", reload);
  for (const [id, day] of [
    ["preset-one", 1],
    ["preset-full", 15],
  ] as const)
    get(id).addEventListener("click", () => {
      reset();
      input("title").value = day === 1 ? "Nhắc mùng Một" : "Nhắc ngày rằm";
      input("kind").value = "other";
      input("frequency").value = "monthly";
      input("day").value = String(day);
      input("leap").value = "both";
      monthVisibility();
      editor.open = true;
      input("title").focus();
    });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    guarded(() => {
      const data = loadRecurring();
      if (
        editing &&
        JSON.stringify(data.events.find((e) => e.id === editing)) !== snapshot
      )
        throw new Error(
          "Chuỗi đã thay đổi ở cửa sổ khác. Hãy tải lại trang trước khi sửa.",
        );
      const record = validateRecurringEvent({
        id: editing ?? crypto.randomUUID(),
        title: input("title").value,
        kind: input("kind").value,
        frequency: input("frequency").value,
        lunarDay: Number(input("day").value),
        lunarMonth:
          input("frequency").value === "monthly"
            ? null
            : Number(input("month").value),
        startYear:
          input("start-year").value === ""
            ? null
            : Number(input("start-year").value),
        leapPolicy: input("leap").value,
        missingDayPolicy: input("missing").value,
        note: input("note").value,
      });
      saveRecurring({
        ...data,
        events: editing
          ? data.events.map((e) => (e.id === editing ? record : e))
          : [...data.events, record],
      });
      reset();
      render();
      report("Đã lưu ngày âm trên trình duyệt này.");
    });
  });
  get("export-json").addEventListener("click", () =>
    guarded(() =>
      download(
        JSON.stringify(loadRecurring(), null, 2),
        `an-nhien-ngay-am-${todayVietnam()}.json`,
        "application/json",
      ),
    ),
  );
  get<HTMLInputElement>("import-json").addEventListener(
    "change",
    async (event) => {
      const field = event.target as HTMLInputElement,
        file = field.files?.[0];
      if (!file) return;
      try {
        if (file.size > 2_000_000) throw new Error("Chọn tệp JSON dưới 2 MB.");
        const data = parseRecurringBackup(await file.text());
        if (
          !confirm(
            `Thay toàn bộ danh sách ngày âm hiện tại bằng ${data.events.length} chuỗi trong bản sao lưu? Các dữ liệu cá nhân khác không thay đổi.`,
          )
        )
          return;
        saveRecurring(data);
        failed = false;
        reset();
        render();
        report("Đã khôi phục danh sách ngày âm.");
      } catch (error) {
        report(
          error instanceof Error
            ? error.message
            : "Chưa khôi phục được. Dữ liệu cũ được giữ nguyên.",
        );
      } finally {
        field.value = "";
      }
    },
  );
  window.addEventListener("storage", (event) => {
    if (event.key === RECURRING_KEY) reload();
  });
  reload();
}
