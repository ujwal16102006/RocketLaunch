import assert from "node:assert";
import fs from "node:fs";
import path from "node:path";
import { createSeededRandom, getEarthPerformanceProfile } from "../components/earth/earthUtils.js";

console.log("=== STARTING EARTH HERO VERIFICATION TESTS ===");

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

test("Seeded PRNG produces identical deterministic sequence for starfield", () => {
  const r1 = createSeededRandom(20261130);
  const r2 = createSeededRandom(20261130);
  const seq1 = Array.from({ length: 12 }, () => r1());
  const seq2 = Array.from({ length: 12 }, () => r2());
  assert.deepStrictEqual(seq1, seq2);
  for (const val of seq1) {
    assert.ok(val >= 0 && val < 1, "Value must be in [0, 1)");
  }
});

test("Performance profile configures high-fidelity desktop settings", () => {
  const desktop = getEarthPerformanceProfile(1440, 8);
  assert.strictEqual(desktop.isMobile, false);
  assert.strictEqual(desktop.isLowPerf, false);
  assert.strictEqual(desktop.segments, 64);
  assert.strictEqual(desktop.starCount, 1500);
  assert.deepStrictEqual(desktop.dpr, [1, 1.75]);
  assert.strictEqual(desktop.antialias, true);
});

test("Performance profile configures simplified mobile settings below 768px", () => {
  const mobile = getEarthPerformanceProfile(390, 8);
  assert.strictEqual(mobile.isMobile, true);
  assert.strictEqual(mobile.isLowPerf, true);
  assert.strictEqual(mobile.segments, 36);
  assert.strictEqual(mobile.starCount, 650);
  assert.deepStrictEqual(mobile.dpr, [1, 1.25]);
  assert.strictEqual(mobile.antialias, false);
});

test("Performance profile detects low hardware concurrency (<= 2 cores) on desktop", () => {
  const lowCore = getEarthPerformanceProfile(1280, 2);
  assert.strictEqual(lowCore.isMobile, false);
  assert.strictEqual(lowCore.isLowPerf, true);
  assert.strictEqual(lowCore.segments, 36);
  assert.strictEqual(lowCore.starCount, 650);
  assert.deepStrictEqual(lowCore.dpr, [1, 1.25]);
  assert.strictEqual(lowCore.antialias, false);
});

test("Local planetary textures and attribution exist under public/textures", () => {
  const texDir = path.join(process.cwd(), "public", "textures");
  for (const file of [
    "earth_day_4096.jpg",
    "earth_night_4096.jpg",
    "earth_bump_roughness_clouds_4096.jpg",
    "ATTRIBUTION.md",
  ]) {
    const full = path.join(texDir, file);
    assert.ok(fs.existsSync(full), `Missing local texture/attribution file: ${file}`);
    assert.ok(fs.statSync(full).size > 0, `File is empty: ${file}`);
  }
});

console.log(`\nEARTH HERO TEST RESULTS: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
