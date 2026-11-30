import { number, formatEC } from "./format.js";

const bands = [
  { limit: 2, label: "Sho‘rlanish past", severity: "normal" },
  { limit: 4, label: "Kuchsiz sho‘rlangan", severity: "warning" },
  { limit: 8, label: "O‘rtacha sho‘rlangan", severity: "warning" },
  { limit: 16, label: "Kuchli sho‘rlangan", severity: "danger" },
  { limit: Infinity, label: "Juda kuchli sho‘rlangan", severity: "danger" },
];
// ECe thresholds for the onset of yield loss (FAO Irrigation and Drainage Paper 29 Rev.1).
const crops = [
  { name: "Arpa", threshold: 8 },
  { name: "Paxta", threshold: 7.7 },
  { name: "Sorgo", threshold: 6.8 },
  { name: "Bug‘doy", threshold: 6 },
  { name: "Pomidor", threshold: 2.5 },
  { name: "Makkajo‘xori", threshold: 1.7 },
];
const highSodium = (reading) => (reading.sar ?? 0) >= 13;
const salinityBand = (value) => bands.find((band) => value < band.limit);
const confirmSample =
  "Daladagi bir necha nuqtadan va ildiz zonasi chuqurliklaridan namuna olib, laboratoriyada ECe va SAR ni tekshirtiring.";
const checkDrainage =
  "Drenaj, sizot suvi sathi va sug‘orish suvining sho‘rligini tekshiring.";
function treatment(reading) {
  if (highSodium(reading)) {
    return [
      confirmSample,
      "Natriy xavfi yuqori. Tuproqning suv o‘tkazuvchanligini baholang, drenajni tekshiring va ESP ni laboratoriyada aniqlang.",
      "Natriylanish tasdiqlansa, gipsga ehtiyoj va me’yorini laboratoriya natijasi asosida agronom bilan belgilang. Yuvish rejasini drenaj va tuzatish choralari bilan birga tuzing.",
      "Ishlovdan keyin ECe va SAR ni qayta o‘lchang.",
    ];
  }
  if (reading.ece < 2) {
    return [
      "Sho‘r yuvish chorasini boshlashga ehtiyoj ko‘rinmayapti. Sug‘orish suvi sifatini kuzating.",
      reading.sar === null
        ? "Natriy xavfini baholash uchun SAR natijasini oling."
        : "Tuproq namligini va sug‘orish tartibini kuzating.",
      "Mavsum davomida bir xil chuqurlikda ECe ni qayta o‘lchang.",
    ];
  }
  const steps = [confirmSample, checkDrainage];
  if (reading.ece >= 4) {
    steps.push(
      "Drenaj ishlasa va suv sifati mos bo‘lsa, sho‘r yuvish rejasini agronom bilan tuzing. Suv miqdori tuproq tahlili va dala sharoitiga bog‘liq.",
    );
  } else {
    steps.push(
      "Sug‘orish tartibini va suvning dala bo‘ylab taqsimlanishini tekshiring. Tuz yig‘ilgan joylarni alohida kuzating.",
    );
  }
  steps.push(
    "Keyingi o‘lchovda ECe ni taqqoslang va ekin tanlovini qayta baholang.",
  );
  return steps;
}
function rankBySalinity(ece) {
  return crops.map((crop) => ({
    ...crop,
    withinThreshold: ece <= crop.threshold,
  }));
}
function readingStatus(reading) {
  const band = salinityBand(reading.ece);
  const previous = bands[bands.indexOf(band) - 1];
  const lower = previous?.limit ?? 0;
  const reason = Number.isFinite(band.limit)
    ? "ECe " +
      formatEC(reading.ece) +
      " · " +
      number.format(lower) +
      "–" +
      formatEC(band.limit) +
      " oralig‘i"
    : "ECe " + formatEC(reading.ece) + " · " + formatEC(lower) + " yoki yuqori";
  const sodium = highSodium(reading)
    ? " · Natriylanish xavfi yuqori"
    : reading.sar === null
      ? " · SAR ma’lumoti yo‘q"
      : "";
  return {
    label: band.label + sodium,
    reason,
    severity: highSodium(reading) ? "danger" : band.severity,
  };
}
function measurements(reading) {
  return [
    ["ECe · sho‘rlanish", formatEC(reading.ece)],
    ["Tuproq pH", number.format(reading.ph)],
    ["Namlik · VWC", number.format(reading.moisture) + "%"],
    ["Tuproq harorati", number.format(reading.temperature) + " °C"],
    [
      "SAR · natriy",
      reading.sar === null ? "Ma’lumot yo‘q" : number.format(reading.sar),
    ],
  ];
}

export function analyzeReading(reading) {
  return {
    result: readingStatus(reading),
    sodiumRisk: highSodium(reading),
    steps: treatment(reading),
    crops: rankBySalinity(reading.ece),
    measurements: measurements(reading),
  };
}
