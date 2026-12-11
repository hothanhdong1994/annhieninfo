import test from "node:test";
import assert from "node:assert/strict";
import { upcomingItems, upcomingDateText } from "../src/lib/upcoming";
import type { RecurringEvent } from "../src/lib/recurring";
const recurring: RecurringEvent = {
  id: "birthday-mum",
  title: "Sinh nhật mẹ",
  kind: "birthday",
  frequency: "annual",
  lunarDay: 1,
  lunarMonth: 1,
  startYear: null,
  leapPolicy: "ordinary",
  missingDayPolicy: "skip",
  note: "",
};
test("Upcoming dates use inclusive Vietnamese civil day and preserve separate events on one day", () => {
  const items = upcomingItems(
    [
      { date: "2027-02-06", title: "Gặp gia đình", note: "" },
      { date: "2027-02-05", title: "Đã qua", note: "" },
      { date: "2027-05-01", title: "Xa", note: "" },
    ],
    [recurring],
    "2027-02-06",
  );
  assert.equal(items.length, 2);
  assert.equal(items[0].date, "2027-02-06");
  assert.equal(items[1].date, "2027-02-06");
  assert.notEqual(items[0].id, items[1].id);
  assert.equal(
    upcomingDateText("2027-02-06", "2027-02-06"),
    "Hôm nay · 6/2/2027",
  );
  assert.equal(
    upcomingDateText("2027-02-07", "2027-02-06"),
    "Ngày mai · 7/2/2027",
  );
});
test("Next occurrence respects leap-month policy and invalid ranges are rejected", () => {
  const event = { ...recurring, lunarMonth: 2, leapPolicy: "leap" as const };
  const items = upcomingItems([], [event], "2023-02-20", 60);
  assert.equal(items[0].date, "2023-03-22");
  assert.match(items[0].detail, /nhuận/);
  assert.equal(upcomingItems([], [event], "2023-02-20", 10).length, 0);
  assert.throws(() => upcomingItems([], [], "bad"));
  assert.throws(() => upcomingItems([], [], "2027-01-01", Infinity));
});
