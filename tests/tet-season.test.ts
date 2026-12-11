import test from "node:test";
import assert from "node:assert/strict";
import { tetSeason } from "../src/lib/tet";
import { solarToLunar } from "../src/lib/calendar";

test("Tet preparation follows Vietnamese lunar dates across the civil year", () => {
  const season = tetSeason("2026-11-13")!;
  assert.equal(season.year, 2027);
  assert.equal(season.firstDay, "2027-02-06");
  assert.equal(season.lastDay, "2027-02-05");
  assert.equal(season.secondDay, "2027-02-07");
  const last = solarToLunar(season.lastDay)!;
  assert.equal(last.lunarMonth, 12);
  assert.equal(last.lunarDay, 29);
  const kitchen = solarToLunar(season.kitchenGodsDay!)!;
  assert.equal(kitchen.lunarDay, 23);
  assert.equal(kitchen.lunarMonth, 12);
  assert.equal(tetSeason("2027-01-01")?.firstDay, season.firstDay);
});

test("Tet pages stay on current season during the first lunar fortnight", () => {
  assert.equal(tetSeason("2027-02-07")?.year, 2027);
  assert.equal(tetSeason("2027-02-20")?.year, 2027);
  assert.equal(tetSeason("2027-02-21")?.year, 2028);
  assert.equal(tetSeason("invalid"), null);
  assert.equal(tetSeason("2100-12-31"), null);
});
