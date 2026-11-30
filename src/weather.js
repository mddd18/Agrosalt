import { number, time, timezone } from "./format.js";

const weatherDay = new Intl.DateTimeFormat("en-CA", {
  dateStyle: "short",
  timeZone: timezone,
});
const refreshInterval = 10 * 60 * 1000;

async function fetchWeather(field, signal) {
  const { latitude, longitude } = field.location;
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.search = new URLSearchParams({
    latitude,
    longitude,
    current: "temperature_2m",
    timezone,
  });
  const response = await fetch(url, { signal });
  if (!response.ok) throw Error("Weather HTTP " + response.status);
  const { current } = await response.json();
  const observation = new Date(current?.time + "+05:00");
  if (
    !Number.isFinite(current?.temperature_2m) ||
    !Number.isFinite(observation.getTime()) ||
    weatherDay.format(observation) !== weatherDay.format(new Date())
  ) {
    throw Error("Current temperature is unavailable");
  }
  return {
    temperature: current.temperature_2m,
    observation,
    fetchedAt: Date.now(),
  };
}
export function initWeather(field) {
  const dashboard = document.querySelector('[data-page="bosh"]');
  const temperature = document.querySelector("#weather-temp");
  const status = document.querySelector("#weather-status");
  const retry = document.querySelector("#weather-retry");
  let lastWeather;
  let loading = false;

  async function refresh() {
    if (dashboard.hidden || loading) return;
    const fresh =
      lastWeather &&
      Date.now() - lastWeather.fetchedAt < refreshInterval &&
      weatherDay.format(lastWeather.observation) ===
        weatherDay.format(new Date());
    if (fresh) return;
    loading = true;
    retry.hidden = true;
    temperature.textContent = "—";
    status.textContent = field.region + " · Harorat yuklanmoqda…";
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      lastWeather = await fetchWeather(field, controller.signal);
      temperature.textContent = number.format(lastWeather.temperature) + " °C";
      status.textContent =
        field.region + " · " + time.format(lastWeather.observation);
    } catch {
      status.textContent = field.region + " · Haroratni yuklab bo‘lmadi.";
      retry.hidden = false;
    } finally {
      clearTimeout(timer);
      loading = false;
    }
  }
  retry.addEventListener("click", refresh);
  window.addEventListener("hashchange", refresh);
  setInterval(() => {
    if (!document.hidden) refresh();
  }, refreshInterval);
  refresh();
}
