import test from "node:test";
import assert from "node:assert/strict";
import {
  nextOccurrence,
  validateRecurringData,
  saveRecurring,
  loadRecurring,
  parseRecurringBackup,
  recurringIcs,
  RECURRING_KEY,
  type RecurringEvent,
} from "../src/lib/recurring";
import { solarToLunar } from "../src/lib/calendar";

const event = (extra: Partial<RecurringEvent> = {}): RecurringEvent => ({
  id: "one",
  title: "Ngày giỗ",
  kind: "anniversary",
  frequency: "annual",
  lunarDay: 1,
  lunarMonth: 2,
  startYear: null,
  leapPolicy: "ordinary",
  missingDayPolicy: "skip",
  note: "",
  ...extra,
});
test("ordinary/leap/both annual dates in leap month 2 of 2023", () => {
  assert.equal(nextOccurrence(event(), "2023-01-01")?.date, "2023-02-20");
  assert.equal(
    nextOccurrence(event({ leapPolicy: "leap" }), "2023-01-01")?.date,
    "2023-03-22",
  );
  assert.equal(
    nextOccurrence(event({ leapPolicy: "both" }), "2023-02-21")?.date,
    "2023-03-22",
  );
  assert.equal(nextOccurrence(event(), "2023-02-20")?.date, "2023-02-20");
  const future = nextOccurrence(event({ leapPolicy: "leap" }), "2024-01-01")!;
  assert.ok(future.date > "2024-01-01");
  assert.equal(solarToLunar(future.date)?.leap, true);
  assert.equal(future.lunarMonth, 2);
});
test("monthly presets include leap months only when selected", () => {
  const monthly = event({
    frequency: "monthly",
    lunarMonth: null,
    leapPolicy: "both",
  });
  assert.equal(nextOccurrence(monthly, "2023-03-01")?.date, "2023-03-22");
  assert.equal(
    nextOccurrence({ ...monthly, leapPolicy: "ordinary" }, "2023-03-01")?.date,
    "2023-04-20",
  );
  assert.equal(
    nextOccurrence({ ...monthly, lunarDay: 15 }, "2023-03-08")?.date,
    "2023-04-05",
  );
});
test("missing day 30 policy is explicit and never mutates requested day", () => {
  const record = event({
    lunarDay: 30,
    leapPolicy: "leap",
    missingDayPolicy: "last-day",
  });
  const result = nextOccurrence(record, "2023-01-01")!;
  assert.equal(result.date, "2023-04-19");
  assert.equal(result.adjusted, true);
  assert.equal(result.lunarDay, 29);
  assert.equal(record.lunarDay, 30);
  assert.notEqual(
    nextOccurrence({ ...record, missingDayPolicy: "skip" }, "2023-01-01")?.date,
    "2023-04-19",
  );
});
test("1900 and 2100 boundaries are handled without invented dates", () => {
  assert.equal(
    nextOccurrence(event({ lunarMonth: 1 }), "1900-01-01")?.date,
    "1900-01-31",
  );
  assert.equal(
    nextOccurrence(event({ lunarMonth: 12, startYear: 2100 }), "2100-12-31")
      ?.date,
    "2100-12-31",
  );
  assert.equal(
    nextOccurrence(
      event({ lunarDay: 2, lunarMonth: 12, startYear: 2100 }),
      "2100-12-31",
    ),
    null,
  );
  assert.match(
    recurringIcs(event({ lunarMonth: 12 }), "2100-12-31")!.content,
    /DTEND;VALUE=DATE:21010101/,
  );
  assert.equal(nextOccurrence(event(), "2101-01-01"), null);
  assert.equal(nextOccurrence(event(), "invalid"), null);
  assert.ok(
    nextOccurrence(event({ startYear: 2100 }), "2026-11-12")?.date.startsWith(
      "2100-",
    ),
  );
});
test("strict schema rejects invalid records and duplicate IDs instead of dropping data", () => {
  for (const bad of [
    { schema: 2, events: [] },
    { schema: 1, events: [event({ lunarDay: 1.5 })] },
    { schema: 1, events: [event({ lunarMonth: 13 })] },
    { schema: 1, events: [event(), event()] },
    { schema: 1, events: [event({ frequency: "monthly" })] },
    {
      schema: 1,
      events: Array.from({ length: 101 }, (_, i) => event({ id: `e${i}` })),
    },
  ])
    assert.throws(() => validateRecurringData(bad));
  assert.throws(() => parseRecurringBackup("{broken"));
  assert.throws(() =>
    parseRecurringBackup(
      JSON.stringify({
        schema: 1,
        events: [{ ...event(), leapPolicy: "guess" }],
      }),
    ),
  );
});
test("separate storage preserves multiple events on same date, failures and corrupt originals", () => {
  const map = new Map<string, string>([["anNhien.web.v1", "untouched"]]);
  const storage = {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      map.set(k, v);
    },
  };
  assert.deepEqual(loadRecurring(storage), { schema: 1, events: [] });
  saveRecurring(
    { schema: 1, events: [event(), event({ id: "two" })] },
    storage,
  );
  assert.equal(loadRecurring(storage).events.length, 2);
  assert.equal(map.get("anNhien.web.v1"), "untouched");
  const edited = loadRecurring(storage);
  edited.events[0].title = "Đã sửa";
  saveRecurring(edited, storage);
  assert.equal(loadRecurring(storage).events[1].title, "Ngày giỗ");
  saveRecurring(
    { schema: 1, events: edited.events.filter((e) => e.id !== "one") },
    storage,
  );
  assert.equal(loadRecurring(storage).events[0].id, "two");
  map.set(RECURRING_KEY, "corrupt");
  assert.throws(() => loadRecurring(storage));
  assert.equal(map.get(RECURRING_KEY), "corrupt");
  assert.throws(() =>
    saveRecurring(
      { schema: 1, events: [] },
      {
        getItem: () => null,
        setItem: () => {
          throw Error("quota");
        },
      },
    ),
  );
});
test("JSON roundtrip keeps all recurrence policies and notes", () => {
  const data = {
    schema: 1 as const,
    events: [
      event({
        frequency: "monthly",
        lunarMonth: null,
        leapPolicy: "both",
        missingDayPolicy: "last-day",
        note: "Gia đình",
        startYear: 2027,
      }),
    ],
  };
  assert.deepEqual(parseRecurringBackup(JSON.stringify(data)), data);
});
test("ICS exports one calculated all-day solar occurrence with UTF8-safe folding", () => {
  const title = "Kỷ niệm gia đình, an nhiên; ".repeat(2);
  const file = recurringIcs(
    event({ title, note: "Dòng một\nDòng hai; a,b\\c", leapPolicy: "leap" }),
    "2023-01-01",
    new Date("2026-11-12T01:02:03Z"),
  )!;
  assert.equal(file.date, "2023-03-22");
  assert.match(file.content, /DTSTART;VALUE=DATE:20230322/);
  assert.match(file.content, /DTEND;VALUE=DATE:20230323/);
  assert.match(file.content, /DTSTAMP:20261112T010203Z/);
  assert.doesNotMatch(file.content, /RRULE/);
  assert.equal((file.content.match(/BEGIN:VEVENT/g) ?? []).length, 1);
  for (const line of file.content.split("\r\n"))
    assert.ok(Buffer.byteLength(line) <= 75);
  const unfolded = file.content.replace(/\r\n /g, "");
  assert.ok(unfolded.includes("Dòng một\\nDòng hai\\; a\\,b\\\\c"));
  assert.ok(unfolded.includes("SUMMARY:Kỷ niệm gia đình\\, an nhiên\\;"));
  assert.throws(() => recurringIcs(event(), "2023-01-01", new Date("invalid")));
});
