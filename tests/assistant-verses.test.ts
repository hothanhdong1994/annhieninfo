import test from "node:test";
import assert from "node:assert/strict";
import { answer } from "../src/lib/assistant";
import book from "../src/data/phap-cu.json";
test("Assistant accepts a bare verse query and returns only canonical verse lines, including 423", async () => {
  for (const n of [1, 20, 423]) {
    const reply = await answer(`Kệ ${n}`);
    const chapter = book.chapters.find((c) =>
      c.segments.some((s) => s.id.startsWith(`dhp${n}:`)),
    )!;
    const lines = chapter.segments
      .filter(
        (s) =>
          s.id.startsWith(`dhp${n}:`) &&
          !s.id.includes(":0") &&
          s.text.trim() &&
          !/^Hết (?:phẩm|kinh)(?:\s|$)/i.test(s.text.trim()),
      )
      .map((s) => s.text);
    assert.ok(reply.startsWith(lines.join("\n")));
    assert.match(reply, /Kinh Pháp Cú/);
    assert.match(reply, /Thích Minh Châu/);
    assert.doesNotMatch(reply, /Hết phẩm|Hết kinh/);
  }
  assert.match(await answer("Kệ 424"), /423/);
});
