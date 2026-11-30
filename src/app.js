import { analyzeReading } from "./analysis.js";
import {
  renderAnalysis,
  renderCountdown,
  renderTelemetry,
} from "./dashboard.js";
import { mockPacket } from "./telemetry.js";
import { initWeather } from "./weather.js";

const titles = {
  bosh: "Bosh sahifa",
  tahlil: "Tuproq tahlili",
  ekin: "Ekin tavsiyalari",
};

function route() {
  const hash = location.hash.slice(1);
  const key = hash === "shor" ? "tahlil" : hash;
  const page = Object.hasOwn(titles, key) ? key : "bosh";
  for (const section of document.querySelectorAll("[data-page]")) {
    section.hidden = section.dataset.page !== page;
  }
  for (const link of document.querySelectorAll("nav a")) {
    if (link.hash === "#" + page) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  document.querySelector("#crumb").textContent = titles[page];
  window.scrollTo(0, 0);
}

function initTelemetry() {
  const button = document.querySelector("#run-analysis");
  const analysisStatus = document.querySelector("#analysis-status");
  const mockUrl = new URL("./data/iot-mock.json", document.baseURI);
  let fixture;
  let packet;

  function sync(now, force = false) {
    const { field, baseReading, intervalMinutes } = fixture;
    if (force || now >= packet.nextAt || now < packet.observedAt) {
      const next = mockPacket(baseReading, intervalMinutes, now);
      renderAnalysis(field, next, analyzeReading(next.reading));
      renderTelemetry(next, intervalMinutes);
      packet = next;
    }
    renderCountdown(packet.nextAt - now);
  }

  async function loadFixture() {
    button.disabled = true;
    analysisStatus.textContent = "Mock IoT o‘lchovi tahlil qilinmoqda…";
    try {
      const response = await fetch(mockUrl, { cache: "no-cache" });
      if (!response.ok) throw new Error("Mock IoT HTTP " + response.status);
      const data = await response.json();
      const field = data.fields[0];
      const baseReading = field.readings.at(-1);
      const previous = fixture;
      fixture = { field, baseReading, intervalMinutes: data.intervalMinutes };
      try {
        sync(Date.now(), true);
      } catch (error) {
        fixture = previous;
        throw error;
      }
      if (!previous) {
        initWeather(field);
        const tick = () => sync(Date.now());
        setInterval(tick, 1000);
        document.addEventListener("visibilitychange", tick);
      }
    } catch {
      if (fixture) {
        analysisStatus.textContent =
          "Yangilab bo‘lmadi. Oxirgi yuklangan mock ma’lumot ishlatilmoqda.";
      } else {
        const message = "Mock ma’lumotlar yuklanmadi. Tahlilni qayta boshlang.";
        analysisStatus.textContent = message;
        document.querySelector("#iot-status").textContent = message;
        document.querySelector("#iot-crop-summary").textContent = message;
        for (const id of [
          "dashboard-location",
          "soil-location",
          "crop-location",
        ]) {
          document.getElementById(id).textContent =
            "Dala ma’lumotlari mavjud emas.";
        }
        document.querySelector("#weather-status").textContent =
          "Hudud ma’lumotlari mavjud emas.";
      }
    } finally {
      button.disabled = false;
    }
  }

  button.addEventListener("click", loadFixture);
  loadFixture();
}

window.addEventListener("hashchange", route);
route();
initTelemetry();
