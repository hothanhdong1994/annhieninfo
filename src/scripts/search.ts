import { searchContent, searchCategories } from "../lib/search";

export function setupSearch(toast: (message: string) => void) {
  const form = document.querySelector<HTMLFormElement>("#site-search-form");
  if (!form || form.dataset.ready) return;
  form.dataset.ready = "true";
  const input = document.querySelector<HTMLInputElement>("#site-search-input")!,
    category = document.querySelector<HTMLSelectElement>(
      "#site-search-category",
    )!,
    status = document.querySelector<HTMLElement>("#site-search-status")!,
    results = document.querySelector<HTMLElement>("#site-search-results")!,
    empty = document.querySelector<HTMLElement>("#site-search-empty")!;
  const heading = document.querySelector<HTMLElement>(
    "#search-results-heading",
  )!;
  const element = (tag: string, text: string, className = "") => {
    const node = document.createElement(tag);
    node.textContent = text;
    node.className = className;
    return node;
  };
  category.replaceChildren();
  for (const name of searchCategories) {
    const option = document.createElement("option");
    option.value = name;
    option.textContent = name;
    category.append(option);
  }
  document.querySelector<HTMLFieldSetElement>("#site-search-fields")!.disabled =
    false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  function render(focus = false) {
    clearTimeout(timer);
    const query = input.value.trim();
    results.replaceChildren();
    empty.hidden = true;
    if (!query) {
      status.textContent = "Nhập từ khóa hoặc chọn một gợi ý để bắt đầu.";
      return;
    }
    try {
      const matches = searchContent(query, {
        category: category.value,
        limit: 50,
      });
      status.textContent = `${matches.length === 50 ? "Hiển thị 50 kết quả đầu tiên" : `${matches.length} kết quả`} cho “${query}”${category.value === "Tất cả" ? "" : ` trong ${category.value}`}.`;
      empty.hidden = matches.length !== 0;
      for (const match of matches) {
        const card = element("article", "", "card search-result");
        card.dataset.searchResult = match.id;
        const title = element("h3", ""),
          link = document.createElement("a");
        link.href = match.url;
        link.textContent = match.title;
        if (match.external) {
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          link.setAttribute(
            "aria-label",
            `${match.title} · mở nguồn bên ngoài`,
          );
        }
        title.append(link);
        card.append(
          element("p", match.category, "eyebrow"),
          title,
          element("p", match.excerpt, "search-excerpt"),
        );
        if (match.external)
          card.append(
            element(
              "p",
              "Đọc tại nguồn · cần mạng",
              "source-note search-external",
            ),
          );
        results.append(card);
      }
      if (focus) heading.focus({ preventScroll: true });
    } catch {
      status.textContent =
        "Chưa tìm được nội dung. Thử lại với từ khóa ngắn hơn.";
      toast("Chưa tìm được nội dung. Vui lòng thử lại.");
    }
  }
  function readUrl() {
    const params = new URL(location.href).searchParams;
    input.value = (params.get("q") ?? "").slice(0, 200);
    const selected = params.get("category");
    category.value =
      selected && searchCategories.some((name) => name === selected)
        ? selected
        : "Tất cả";
    render();
  }
  function submit() {
    const url = new URL(location.href);
    url.search = "";
    url.hash = "";
    const query = input.value.trim();
    if (query) url.searchParams.set("q", query);
    if (query && category.value !== "Tất cả")
      url.searchParams.set("category", category.value);
    if (url.href !== location.href)
      history.pushState(null, "", url.pathname + url.search);
    render(true);
  }
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    submit();
  });
  input.addEventListener("input", () => {
    clearTimeout(timer);
    timer = setTimeout(() => render(), 180);
  });
  category.addEventListener("change", () => render());
  document
    .querySelector("#site-search-clear")!
    .addEventListener("click", () => {
      input.value = "";
      category.value = "Tất cả";
      submit();
      input.focus();
    });
  document
    .querySelectorAll<HTMLButtonElement>("[data-search-suggestion]")
    .forEach((button) => {
      button.disabled = false;
      button.addEventListener("click", () => {
        input.value = button.dataset.searchSuggestion ?? "";
        category.value = "Tất cả";
        submit();
      });
    });
  window.addEventListener("popstate", readUrl);
  readUrl();
}
