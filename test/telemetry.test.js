import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { analyzeReading } from "../src/analysis.js";
import { formatCountdown, mockPacket } from "../src/telemetry.js";

const demo = JSON.parse(
  readFileSync(
    new URL("../public/data/iot-mock.json", import.meta.url),
    "utf8",
  ),
);
const {
  intervalMinutes,
  fields: [field],
} = demo;
const reading = field.readings[0];
const interval = 12 * 60_000;
const boundary = Date.UTC(2026, 11, 1, 0, 12);

test("Oqmang‘it demo dalasi har 12 daqiqada bitta mock paket oladi", () => {
  assert.equal(demo.fields.length, 1);
  assert.equal(intervalMinutes, 12);
  const before = mockPacket(reading, intervalMinutes, boundary - 1);
  const after = mockPacket(reading, intervalMinutes, boundary);
  assert.equal(before.observedAt, boundary - interval);
  assert.equal(before.nextAt, boundary);
  assert.equal(after.observedAt, boundary);
  assert.equal(after.nextAt, boundary + interval);
  assert.notEqual(after.reading.ece, before.reading.ece);
  assert.deepEqual(
    mockPacket(reading, intervalMinutes, boundary + 1000),
    after,
  );
});

test("vaqt hisoblagichi sekundlarni yaxlitlaydi va manfiy qiymat chiqarmaydi", () => {
  assert.equal(formatCountdown(interval), "12:00");
  assert.equal(formatCountdown(60_001), "01:01");
  assert.equal(formatCountdown(1), "00:01");
  assert.equal(formatCountdown(-1), "00:00");
});

test("tuproq xulosasi va mos ekinlar ayni paketdan hisoblanadi", () => {
  const packet = mockPacket(reading, intervalMinutes, boundary);
  const analysis = analyzeReading(packet.reading);
  assert.match(analysis.result.label, /O‘rtacha/);
  assert.deepEqual(
    analysis.crops
      .filter((crop) => crop.withinThreshold)
      .map((crop) => crop.name),
    ["Arpa", "Paxta", "Sorgo", "Bug‘doy"],
  );
  assert.ok(
    analysis.steps.some(
      (step) => step.includes("drenaj") || step.includes("Drenaj"),
    ),
  );
});
