import test from "node:test";
import assert from "node:assert/strict";
import { searchContent, searchCategories } from "../src/lib/search";
import book from "../src/data/phap-cu.json";
test("Prayer category reaches all sixteen prayer entries using canonical destinations", () => {
  const results = searchContent("khấn", { category: "Văn khấn", limit: 50 });
  assert.equal(results.length, 16);
  assert.equal(new Set(results.map((result) => result.url)).size, 16);
  assert.ok(results.some((result) => result.url === "/van-khan/mung-mot/"));
  assert.ok(results.some((result) => result.url === "/van-khan/ngay-ram/"));
  assert.ok(
    results.every((result) => !result.url.startsWith("/van-hoa/khan-")),
  );
  assert.equal(searchContent("Văn khấn")[0].url, "/van-khan/");
});

test("Vietnamese search folds accents and đ, preserving all query tokens", () => {
  const results = searchContent("van khan tat nien");
  assert.equal(results[0].id, "tet:tat-nien");
  assert.equal(searchContent("đổi ngày âm dương")[0].id, "tool:convert");
  assert.deepEqual(
    searchContent("doi ngay am duong"),
    searchContent("đổi ngày âm dương"),
  );
  assert.deepEqual(searchContent("tat nien zzzunlikelytoken"), []);
});
test("exact verse shortcuts reach the full canonical group and omit footer", () => {
  for (let n = 1; n <= 423; n++) {
    const results = searchContent(`ke ${n}`);
    assert.equal(results.length, 1);
    assert.equal(results[0].id, `verse:${n}`);
    assert.match(results[0].url, new RegExp(`#dhp${n}-[1-9]`));
    assert.doesNotMatch(results[0].excerpt, /Hết phẩm|Hết kinh/);
  }
  const segments = book.chapters
    .at(-1)!
    .segments.filter(
      (s) =>
        /^dhp423:[1-9]\d*$/.test(s.id) &&
        s.text.trim() &&
        !s.text.startsWith("Hết"),
    );
  const verse = searchContent("Kệ 423")[0];
  assert.equal(
    verse.excerpt,
    segments
      .map((s) => s.text)
      .join(" ")
      .replace(/\s+/g, " ")
      .trim(),
  );
  assert.deepEqual(searchContent("ke 424"), []);
  assert.deepEqual(searchContent("ke 0"), []);
});
test("external metadata stays clearly external and title ranking is deterministic", () => {
  const result = searchContent("chuyen phap luan")[0];
  assert.equal(result.id, "external:sn56.11");
  assert.equal(result.external, true);
  assert.match(result.excerpt, /chưa có toàn văn offline/);
  assert.equal(searchContent("Lịch Việt")[0].id, "tool:calendar");
  assert.deepEqual(searchContent("nam"), searchContent("nam"));
});
test("categories, limits and hostile input are bounded", () => {
  assert.ok(searchCategories.includes("Tết"));
  assert.ok(
    searchContent("tet", { category: "Tết" }).every(
      (item) => item.category === "Tết",
    ),
  );
  assert.deepEqual(searchContent("tet", { category: "<script>" }), []);
  assert.equal(searchContent("nam", { limit: 2 }).length, 2);
  assert.ok(searchContent("nam", { limit: Infinity }).length <= 20);
  assert.ok(searchContent("nam", { limit: 999 }).length <= 50);
  assert.deepEqual(searchContent("nam", { limit: -3 }), []);
  for (const query of [
    "",
    "   ",
    "<>",
    "x".repeat(201),
    "<script>alert(document.cookie)</script>",
  ])
    assert.deepEqual(searchContent(query), []);
  for (const item of searchContent("tet")) {
    assert.doesNotMatch(item.excerpt, /<[^>]*>/);
    assert.ok(item.excerpt.length <= 425);
  }
});
test("local index never reads browser personal data", () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    get() {
      throw new Error("Private storage must not be read");
    },
  });
  try {
    assert.ok(searchContent("tat nien").length);
    assert.deepEqual(searchContent("privateprofilexyzbirthday"), []);
    assert.ok(
      searchContent("nam", { limit: 50 }).every(
        (item) => !item.url.includes("/ca-nhan/"),
      ),
    );
  } finally {
    if (previous) Object.defineProperty(globalThis, "localStorage", previous);
    else Reflect.deleteProperty(globalThis, "localStorage");
  }
});
