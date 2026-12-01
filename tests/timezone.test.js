import assert from "node:assert";
import {
  calculateCountdown,
  formatUtcDateTime,
  formatIstDateTime,
  formatDateTimeByTimezone,
  formatTimezoneClock,
} from "../utils/dateUtils.js";

console.log("=== STARTING TIMEZONE SELECTOR TESTS ===");

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`✓ PASS: ${name}`);
    passed++;
  } catch (err) {
    console.error(`✗ FAIL: ${name}`);
    console.error(`  ${err.message}`);
    failed++;
  }
}

const sampleIso = "2026-12-01T00:00:00Z";

test("formatDateTimeByTimezone returns UTC string when UTC is selected", () => {
  const res = formatDateTimeByTimezone(sampleIso, "UTC");
  assert.strictEqual(res, formatUtcDateTime(sampleIso));
  assert.ok(res.endsWith("UTC"));
});

test("formatDateTimeByTimezone returns IST string (+5:30) when IST is selected", () => {
  const res = formatDateTimeByTimezone(sampleIso, "IST");
  assert.strictEqual(res, formatIstDateTime(sampleIso));
  assert.ok(res.endsWith("IST"));
  assert.ok(res.includes("5:30") || res.includes("05:30"));
});

test("formatTimezoneClock formats live UTC and IST clocks accurately", () => {
  const epoch = Date.parse("2026-12-01T00:00:00Z");
  const utcClock = formatTimezoneClock("UTC", epoch);
  const istClock = formatTimezoneClock("IST", epoch);
  assert.ok(utcClock.endsWith("UTC"));
  assert.ok(istClock.endsWith("IST"));
  assert.ok(utcClock.startsWith("00:00:00") || utcClock.startsWith("24:00:00"));
  assert.ok(istClock.includes("5:30:00") || istClock.includes("05:30:00"));
});

test("formatDateTimeByTimezone handles invalid or empty timestamps gracefully", () => {
  assert.strictEqual(formatDateTimeByTimezone(null, "IST"), "TBD");
  assert.strictEqual(formatDateTimeByTimezone("bad-date", "UTC"), "TBD");
});

test("calculateCountdown adjusts T-minus by +5h 30m when IST is selected vs UTC", () => {
  const now = Date.parse("2026-11-30T10:00:00Z");
  const target = "2026-11-30T20:00:00Z";
  const utcCd = calculateCountdown(target, now, "UTC");
  const istCd = calculateCountdown(target, now, "IST");

  assert.strictEqual(utcCd.hours, 10);
  assert.strictEqual(utcCd.minutes, 0);
  assert.strictEqual(istCd.hours, 15);
  assert.strictEqual(istCd.minutes, 30);
});

console.log(`\nTIMEZONE TEST RESULTS: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
