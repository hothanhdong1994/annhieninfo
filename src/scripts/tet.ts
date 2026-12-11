const KEY_PREFIX = "anNhien.tetChecklist.v1.";
export function setupTetGuide(toast: (message: string) => void) {
  const root = document.querySelector<HTMLElement>("[data-tet-guide]");
  if (!root || root.dataset.ready) return;
  root.dataset.ready = "true";
  const key = KEY_PREFIX + root.dataset.tetGuide;
  const boxes = [
    ...root.querySelectorAll<HTMLInputElement>("[data-tet-offering]"),
  ];
  const allowed = new Set(boxes.map((box) => box.dataset.tetOffering!));
  const status = root.querySelector<HTMLElement>(
    "[data-tet-checklist-status]",
  )!;
  const reset = root.querySelector<HTMLButtonElement>("[data-tet-reset]")!;
  let storageReady = false;
  const message = (text: string) => {
    status.textContent = text;
  };
  function load() {
    try {
      const raw = localStorage.getItem(key);
      let ids: string[] = [];
      if (raw !== null) {
        const data: unknown = JSON.parse(raw);
        if (
          !data ||
          typeof data !== "object" ||
          !("schema" in data) ||
          data.schema !== 1 ||
          !("checked" in data) ||
          !Array.isArray(data.checked) ||
          data.checked.length > allowed.size ||
          !data.checked.every(
            (id) => typeof id === "string" && allowed.has(id),
          ) ||
          new Set(data.checked).size !== data.checked.length
        )
          throw Error("invalid");
        ids = data.checked;
      }
      boxes.forEach((box) => {
        box.checked = ids.includes(box.dataset.tetOffering!);
        box.disabled = false;
      });
      storageReady = true;
      reset.disabled = false;
      message(
        `Đã chuẩn bị ${ids.length}/${boxes.length} mục. Tiến độ chỉ lưu trên trình duyệt này.`,
      );
    } catch {
      storageReady = false;
      boxes.forEach((box) => (box.disabled = true));
      reset.disabled = false;
      message(
        "Chưa đọc được tiến độ đã lưu; dữ liệu cũ được giữ nguyên. Có thể bỏ tất cả dấu để tạo lại danh sách, hoặc kiểm tra quyền lưu dữ liệu của trình duyệt.",
      );
    }
  }
  function persist() {
    const checked = boxes
      .filter((box) => box.checked)
      .map((box) => box.dataset.tetOffering!);
    localStorage.setItem(key, JSON.stringify({ schema: 1, checked }));
    message(
      `Đã chuẩn bị ${checked.length}/${boxes.length} mục. Tiến độ chỉ lưu trên trình duyệt này.`,
    );
  }
  boxes.forEach((box) =>
    box.addEventListener("change", () => {
      if (!storageReady) return;
      try {
        persist();
      } catch {
        box.checked = !box.checked;
        message(
          "Chưa lưu được thay đổi. Kiểm tra quyền lưu hoặc dung lượng trình duyệt rồi thử lại.",
        );
        toast("Chưa lưu được tiến độ chuẩn bị.");
      }
    }),
  );
  reset.addEventListener("click", () => {
    if (!confirm("Bỏ tất cả dấu đã chọn trong bài hướng dẫn này?")) return;
    try {
      localStorage.setItem(key, JSON.stringify({ schema: 1, checked: [] }));
      load();
    } catch {
      message("Chưa đặt lại được danh sách. Dữ liệu cũ chưa bị thay đổi.");
      toast("Chưa đặt lại được danh sách.");
    }
  });
  const people = [
    ...root.querySelectorAll<HTMLInputElement>("[data-tet-person]"),
  ];
  const defaults: Record<string, string> = {
    ten: "[Họ và tên]",
    diaChi: "[Địa chỉ]",
    ngayLe: "[Ngày lễ]",
    nguoiMat: "[Họ tên người được tưởng nhớ]",
  };
  const update = () => {
    const values = Object.fromEntries(
      people.map((field) => [
        field.dataset.tetPerson!,
        field.value.trim() || defaults[field.dataset.tetPerson!],
      ]),
    );
    root
      .querySelectorAll<HTMLElement>("[data-tet-prayer-line]")
      .forEach((line) => {
        line.textContent = (line.dataset.template ?? "").replace(
          /\{(ten|diaChi|ngayLe|nguoiMat)\}/g,
          (_, id) => values[id],
        );
      });
  };
  people.forEach((field) => {
    field.disabled = false;
    field.addEventListener("input", update);
  });
  let printDocument: HTMLElement | null = null;
  const cleanup = () => {
    printDocument?.remove();
    printDocument = null;
    delete document.body.dataset.tetPrint;
  };
  root
    .querySelectorAll<HTMLButtonElement>("[data-tet-print]")
    .forEach((button) => {
      button.disabled = false;
      button.addEventListener("click", () => {
        cleanup();
        update();
        const mode = button.dataset.tetPrint;
        const source = root.querySelector<HTMLElement>(
          mode === "prayer"
            ? "[data-tet-prayer-print]"
            : "[data-tet-offerings-print]",
        );
        if (!source) return;
        printDocument = document.createElement("div");
        printDocument.className = "tet-print-document";
        const clone = source.cloneNode(true) as HTMLElement;
        clone
          .querySelectorAll("[id]")
          .forEach((el) => el.removeAttribute("id"));
        clone
          .querySelectorAll<HTMLInputElement>('input[type="checkbox"]')
          .forEach((box, i) => {
            const marker = document.createElement("span");
            marker.className = "tet-print-check";
            marker.textContent = boxes[i]?.checked ? "☑" : "☐";
            box.replaceWith(marker);
          });
        printDocument.append(clone);
        document.body.append(printDocument);
        document.body.dataset.tetPrint = mode;
        try {
          window.print();
        } catch {
          cleanup();
          toast(
            "Chưa mở được hộp thoại in. Thử dùng trình duyệt hỗ trợ in hoặc lưu PDF.",
          );
        }
      });
    });
  window.addEventListener("afterprint", cleanup);
  window.addEventListener("storage", (event) => {
    if (event.key === key) load();
  });
  load();
}
