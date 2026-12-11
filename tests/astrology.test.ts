import test from "node:test";
import assert from "node:assert/strict";
import { astro } from "iztro";
import {
  birthContext,
  createBirthChart,
  validateBirthInput,
  parseBirthBackup,
  type BirthInput,
} from "../src/lib/astrology";
const birth = (extra: Partial<BirthInput> = {}): BirthInput => ({
  date: "2000-08-16",
  time: "03:30",
  gender: "female",
  leapRule: "same-month",
  lateZi: "current",
  ...extra,
});
test("Vietnam-only leap month is rejected rather than silently normalized to an ordinary month", () => {
  const context = birthContext(birth({ date: "1985-03-21" }));
  assert.deepEqual(
    [
      context.lunar.lunarYear,
      context.lunar.lunarMonth,
      context.lunar.lunarDay,
      context.lunar.leap,
    ],
    [1985, 2, 1, true],
  );
  assert.throws(
    () => createBirthChart(birth({ date: "1985-03-21" })),
    /không khớp|chưa biểu diễn/,
  );
});
const signature = (chart: ReturnType<typeof createBirthChart>["chart"]) =>
  chart.palaces.map((p) => ({
    name: p.name,
    branch: p.earthlyBranch,
    major: p.majorStars.map((s) => [s.name, s.brightness, s.mutagen]),
    minor: p.minorStars.map((s) => s.name),
    adjective: p.adjectiveStars.map((s) => s.name),
    range: p.decadal.range,
  }));

test("official iztro 2000-8-16 female Yin-hour fixture preserves Mệnh, Thân and cục", () => {
  // Primary fixture: github.com/SylarLong/iztro/blob/v2.6.5/src/__tests__/astro/astro.test.ts
  const { chart, lunar } = createBirthChart(birth());
  assert.deepEqual(
    [lunar.lunarYear, lunar.lunarMonth, lunar.lunarDay, lunar.leap],
    [2000, 7, 17, false],
  );
  assert.equal(chart.earthlyBranchOfSoulPalace, "Ngọ");
  assert.equal(chart.earthlyBranchOfBodyPalace, "Tuất");
  assert.equal(chart.soul, "Phá Quân");
  assert.equal(chart.body, "Văn Xương");
  assert.equal(chart.fiveElementsClass, "Mộc Tam Cục");
  assert.equal(chart.palaces.length, 12);
  assert.equal(
    chart.palaces.flatMap((p) => p.majorStars).filter((s) => s.type === "major")
      .length,
    14,
  );
});
test("Vietnam 1985 and 2007 Tet tuples are injected, not recomputed from Chinese solar date", () => {
  for (const date of ["1985-01-21", "2007-02-17"]) {
    const result = createBirthChart(birth({ date }));
    assert.deepEqual(
      [
        result.lunar.lunarMonth,
        result.lunar.lunarDay,
        result.chart.rawDates.lunarDate.lunarMonth,
        result.chart.rawDates.lunarDate.lunarDay,
      ],
      [1, 1, 1, 1],
    );
    const wrong = astro.withOptions({
      type: "solar",
      dateStr: date,
      timeIndex: 2,
      gender: "女",
      fixLeap: false,
      language: "vi-VN",
      config: {
        yearDivide: "normal",
        horoscopeDivide: "normal",
        dayDivide: "current",
        algorithm: "default",
      },
    });
    assert.notDeepEqual(signature(result.chart), signature(wrong));
  }
});
test("late Tý policy advances Vietnam day once before lunar conversion", () => {
  const current = createBirthChart(
    birth({ date: "2007-02-16", time: "23:30" }),
  );
  const next = createBirthChart(
    birth({ date: "2007-02-16", time: "23:30", lateZi: "next" }),
  );
  const early = createBirthChart(birth({ date: "2007-02-17", time: "00:30" }));
  assert.equal(current.lunar.lunarYear, 2006);
  assert.equal(next.effectiveDate, "2007-02-17");
  assert.equal(next.lunar.lunarYear, 2007);
  assert.deepEqual(signature(next.chart), signature(early.chart));
  for (const [time, index] of [
    ["00:00", 0],
    ["00:59", 0],
    ["01:00", 1],
    ["02:59", 1],
    ["03:00", 2],
    ["22:59", 11],
    ["23:00", 0],
  ] as const)
    assert.equal(birthContext(birth({ time })).timeIndex, index);
});
test("leap month rule is explicit, and changes positions after day 15", () => {
  const same = createBirthChart(birth({ date: "2023-04-07" }));
  const split = createBirthChart(
    birth({ date: "2023-04-07", leapRule: "split" }),
  );
  assert.equal(same.lunar.leap, true);
  assert.equal(same.lunar.lunarDay, 17);
  assert.equal(same.chart.rawDates.lunarDate.isLeap, true);
  assert.notDeepEqual(signature(same.chart), signature(split.chart));
});
test("invalid inputs and opt-in backup schema are rejected strictly", () => {
  for (const extra of [
    { date: "2026-02-31" },
    { date: "1899-12-31" },
    { date: "2100-01-01" },
    { time: "24:00" },
    { time: "1:00" },
    { time: "" },
    { gender: "unknown" },
    { leapRule: "guess" },
    { lateZi: "guess" },
  ])
    assert.throws(() =>
      validateBirthInput({ ...birth(), ...extra }, "2026-11-13"),
    );
  assert.deepEqual(
    parseBirthBackup(JSON.stringify({ schema: 1, birth: birth() })),
    birth(),
  );
  assert.throws(() => parseBirthBackup("{bad"));
  assert.throws(() =>
    parseBirthBackup(JSON.stringify({ schema: 2, birth: birth() })),
  );
});
test("gender and birth-year polarity drive the declared decadal direction", () => {
  assert.equal(
    createBirthChart(birth({ date: "1990-06-10", gender: "male" })).direction,
    "Thuận",
  );
  assert.equal(
    createBirthChart(birth({ date: "1990-06-10", gender: "female" })).direction,
    "Nghịch",
  );
  assert.equal(
    createBirthChart(birth({ date: "1991-06-10", gender: "female" })).direction,
    "Thuận",
  );
});
