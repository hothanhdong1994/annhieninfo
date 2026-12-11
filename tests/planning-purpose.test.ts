import test from "node:test";
import assert from "node:assert/strict";
import {
  planDays,
  purposeRules,
  type PlanningPurpose,
} from "../src/lib/planning";
import { activityForDate, solarToLunar, mod } from "../src/lib/calendar";
const range = ["2027-01-01", "2027-12-31"] as const;
test("Purpose-specific results obey the documented officer set rather than a renamed shared filter", () => {
  const lists = Object.keys(purposeRules).map((p) =>
    planDays(...range, p as PlanningPurpose),
  );
  for (const list of lists) {
    assert.ok(list.matches.length > 0);
    for (const result of list.matches)
      assert.ok(
        (purposeRules[list.purpose].officers as readonly number[]).includes(
          activityForDate(result.entry.date)!.officerIndex,
        ),
      );
  }
  const opening = lists[0].matches.map((x) => x.entry.date),
    wedding = lists[1].matches.map((x) => x.entry.date),
    travel = lists[4].matches.map((x) => x.entry.date);
  assert.notDeepEqual(opening, wedding);
  assert.notDeepEqual(opening, travel);
  assert.deepEqual(
    lists[2].matches.map((x) => x.entry.date),
    lists[3].matches.map((x) => x.entry.date),
    "Shared supported officers stay equal; never invent differences",
  );
  assert.ok(
    lists[3].matches.every(
      (x) => activityForDate(x.entry.date)!.officerIndex !== 10,
    ),
  );
});
test("Second birthday and practical weekend filter are applied and validation is explicit", () => {
  const options = {
    birthday: "1990-07-15",
    partnerBirthday: "1991-03-02",
    weekendsOnly: true,
  };
  const result = planDays(...range, "Cưới hỏi", options);
  const partner = solarToLunar(options.partnerBirthday)!;
  for (const { entry } of result.matches) {
    assert.notEqual(entry.dayBranch, mod(partner.lunarYear + 14, 12));
    assert.ok([0, 6].includes(new Date(entry.date).getUTCDay()));
  }
  assert.equal(
    result.baselineCount,
    result.matches.length +
      result.rejectedPurpose +
      result.rejectedPartner +
      result.rejectedWeekend,
  );
  assert.throws(() => planDays(...range, "Nhập trạch", options));
  assert.throws(() =>
    planDays(...range, "Cưới hỏi", { partnerBirthday: "not-a-date" }),
  );
  assert.throws(() => planDays(...range, "invalid" as PlanningPurpose));
});
