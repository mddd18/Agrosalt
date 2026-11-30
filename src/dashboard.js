import { formatEC, time } from "./format.js";
import { formatCountdown } from "./telemetry.js";

function element(tag, content, className) {
  const node = document.createElement(tag);
  if (content !== undefined) node.textContent = content;
  if (className) node.className = className;
  return node;
}
function renderMeasurements(selector, values, className) {
  document.querySelector(selector).replaceChildren(
    ...values.map(([label, value]) => {
      const node = element("div", undefined, className);
      node.append(element("span", label), element("strong", value));
      return node;
    }),
  );
}
function renderReading(field, { result, steps, measurements }) {
  document.querySelector("#soil-location").textContent =
    field.name + " · " + field.region;
  const status = document.querySelector("#iot-status");
  status.dataset.severity = result.severity;
  status.replaceChildren(
    element("h2", result.label),
    element("p", result.reason),
    element("p", field.region + " · " + field.deviceId + " · Mock IoT"),
  );
  renderMeasurements("#iot-metrics", measurements, "card");
  document
    .querySelector("#iot-plan")
    .replaceChildren(...steps.map((step) => element("li", step)));
  document.querySelector("#iot-treatment").hidden = false;
}
function renderCrops(field, reading, crops, sodiumRisk) {
  document.querySelector("#crop-location").textContent =
    field.name + " · Mock IoT · ECe " + formatEC(reading.ece);
  const matches = crops.filter((crop) => crop.withinThreshold).length;
  const summary = matches
    ? matches + " ta ekin uchun ECe chegaradan oshmagan."
    : "ECe barcha ko‘rsatilgan ekinlar chegarasidan yuqori. Ekishdan avval ishlov rejasini ko‘rib chiqing.";
  document.querySelector("#iot-crop-summary").textContent =
    summary +
    (sodiumRisk
      ? " Natriylanish xavfi sababli tanlovni laboratoriya xulosasigacha kechiktiring."
      : "");
  document.querySelector("#iot-crops").replaceChildren(
    ...crops.map((crop) => {
      const row = element("div", undefined, "iot-crop");
      const heading = element("div");
      heading.append(
        element("strong", crop.name),
        element(
          "span",
          crop.withinThreshold ? "ECe bo‘yicha mos" : "Sho‘rlanish xavfi",
          crop.withinThreshold ? "crop-match" : "crop-risk",
        ),
      );
      row.append(
        heading,
        element("p", "ECe chegarasi " + formatEC(crop.threshold)),
      );
      return row;
    }),
  );
}
function renderDashboard(field, { result, steps, crops, measurements }) {
  const compatible = crops.filter((crop) => crop.withinThreshold);
  document.querySelector("#dashboard-location").textContent =
    field.name + " · " + field.region;
  const status = document.querySelector("#dashboard-status");
  status.dataset.severity = result.severity;
  status.replaceChildren(
    element("strong", result.label),
    element("p", result.reason),
  );
  document.querySelector("#dashboard-action").textContent = steps[0];
  document.querySelector("#dashboard-crop-count").textContent =
    compatible.length
      ? compatible.length + " ta ekin sho‘rlanish mezoni bo‘yicha mos"
      : "Ko‘rsatilgan ekinlar uchun ECe yuqori";
  document
    .querySelector("#dashboard-crops")
    .replaceChildren(...compatible.map((crop) => element("li", crop.name)));
  renderMeasurements("#dashboard-measurements", measurements);
  document.querySelector("#ai-results").hidden = false;
  document.querySelector("#sensor-data").hidden = false;
}

export function renderAnalysis(field, packet, analysis) {
  renderDashboard(field, analysis);
  renderReading(field, analysis);
  renderCrops(field, packet.reading, analysis.crops, analysis.sodiumRisk);
  document.querySelector("#analysis-status").textContent =
    "Tahlil tayyor · Mock IoT o‘lchovi";
}

export function renderTelemetry(packet, intervalMinutes) {
  document.querySelector("#iot-interval").textContent =
    "Har " + intervalMinutes + " daqiqada";
  document.querySelector("#iot-last-packet").textContent = time.format(
    packet.observedAt,
  );
  document.querySelector("#iot-next-packet").textContent = time.format(
    packet.nextAt,
  );
  document.querySelector("#iot-telemetry").hidden = false;
}

export function renderCountdown(remainingMs) {
  document.querySelector("#iot-countdown").textContent =
    formatCountdown(remainingMs);
}
