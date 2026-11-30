const millisecond = 1000;
const minute = 60 * millisecond;
const demoOffsets = [
  { ece: 0, moisture: 0, temperature: 0 },
  { ece: 0.1, moisture: -1, temperature: 0.2 },
  { ece: 0.2, moisture: -2, temperature: 0.4 },
  { ece: -0.1, moisture: 1, temperature: -0.2 },
];

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function mockPacket(baseReading, intervalMinutes, now = Date.now()) {
  if (!Number.isSafeInteger(intervalMinutes) || intervalMinutes < 1) {
    throw new RangeError(
      "IoT yuborish intervali musbat butun son bo‘lishi kerak.",
    );
  }
  const interval = intervalMinutes * minute;
  const slot = Math.floor(now / interval);
  const observedAt = slot * interval;
  const offset = demoOffsets[slot % demoOffsets.length];
  return {
    observedAt,
    nextAt: observedAt + interval,
    reading: {
      ...baseReading,
      ece: Number(Math.max(0, baseReading.ece + offset.ece).toFixed(1)),
      moisture: clamp(baseReading.moisture + offset.moisture, 0, 100),
      temperature: Number(
        (baseReading.temperature + offset.temperature).toFixed(1),
      ),
    },
  };
}

export function formatCountdown(remainingMs) {
  const total = Math.max(0, Math.ceil(remainingMs / millisecond));
  const minutes = String(Math.floor(total / 60)).padStart(2, "0");
  const seconds = String(total % 60).padStart(2, "0");
  return minutes + ":" + seconds;
}
