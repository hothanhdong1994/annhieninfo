import { validateData, type SavedDay } from "../lib/store";
import { loadRecurring, RECURRING_KEY } from "../lib/recurring";
import { upcomingItems, upcomingDateText } from "../lib/upcoming";
import { todayVietnam } from "../lib/calendar";
export function setupUpcoming() {
  const root = document.querySelector<HTMLElement>("[data-upcoming]");
  if (!root) return;
  const list = root.querySelector<HTMLElement>("#upcoming-list")!,
    summary = root.querySelector<HTMLElement>("#upcoming-summary")!;
  function render() {
    list.replaceChildren();
    const errors: string[] = [];
    let days: SavedDay[] = [],
      events: ReturnType<typeof loadRecurring>["events"] = [];
    try {
      const raw = localStorage.getItem("anNhien.web.v1");
      days = raw ? validateData(JSON.parse(raw)).days : [];
    } catch {
      errors.push(
        "Chưa đọc được ngày đã lưu do quyền lưu dữ liệu hoặc định dạng. Dữ liệu cũ chưa bị thay đổi.",
      );
    }
    try {
      events = loadRecurring().events;
    } catch {
      errors.push(
        "Chưa đọc được ngày âm lặp. Mở Góc cá nhân để kiểm tra hoặc khôi phục; dữ liệu cũ vẫn được giữ.",
      );
    }
    const today = todayVietnam(),
      items = upcomingItems(days, events, today);
    summary.textContent = `${items.length ? `${items.length} việc trong 60 ngày tới; hiển thị ${Math.min(3, items.length)} việc gần nhất.` : errors.length ? "Chưa đọc được đầy đủ danh sách." : "Chưa có ngày cần nhớ trong 60 ngày tới."}${errors.length ? " " + errors.join(" ") : ""}`;
    if (!items.length) {
      const p = document.createElement("p");
      p.textContent =
        "Thêm ngày giỗ, sinh nhật âm lịch hoặc lưu một ngày trên lịch để xem tại đây.";
      list.append(p);
      const link = document.createElement("a");
      link.href = "/lich-viet/";
      link.textContent = "Chọn ngày trên Lịch Việt →";
      list.append(link);
    }
    for (const item of items.slice(0, 3)) {
      const article = document.createElement("article");
      article.className = "upcoming-item";
      article.dataset.upcomingId = item.id;
      const date = document.createElement("p");
      date.className = "source-note";
      date.textContent = `${upcomingDateText(item.date, today)} · ${item.kind}`;
      const heading = document.createElement("h3"),
        link = document.createElement("a");
      link.href = item.href;
      link.textContent = item.title;
      heading.append(link);
      const detail = document.createElement("p");
      detail.textContent = item.detail;
      article.append(date, heading, detail);
      list.append(article);
    }
  }
  render();
  window.addEventListener("an-nhien-data", render);
  window.addEventListener("storage", (event) => {
    if (
      event.key === "anNhien.web.v1" ||
      event.key === RECURRING_KEY ||
      event.key === null
    )
      render();
  });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) render();
  });
  window.addEventListener("pageshow", render);
}
