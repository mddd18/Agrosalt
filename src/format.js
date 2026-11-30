export const timezone = "Asia/Tashkent";
export const number = new Intl.NumberFormat("uz-UZ", {
  maximumFractionDigits: 1,
});
export const time = new Intl.DateTimeFormat("uz-UZ", {
  timeStyle: "short",
  timeZone: timezone,
});
export const formatEC = (value) => number.format(value) + " dS/m";
