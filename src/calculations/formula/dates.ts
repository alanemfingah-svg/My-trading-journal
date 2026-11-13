import type { DateParts, FormulaValue } from "./types";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export function zonedParts(instant: Date, zone: string): DateParts & { hour: number; minute: number; second: number } {
  const formatted = new Intl.DateTimeFormat("en-US", {
    timeZone: zone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(instant);
  const part = (type: string) => Number(formatted.find((item) => item.type === type)?.value ?? "0");
  return { year: part("year"), month: part("month"), day: part("day"), hour: part("hour"), minute: part("minute"), second: part("second") };
}

export function isoWeek(date: DateParts): number {
  const utc = Date.UTC(date.year, date.month - 1, date.day);
  const weekday = new Date(utc).getUTCDay() || 7;
  const thursday = new Date(utc + (4 - weekday) * 86_400_000);
  const year = thursday.getUTCFullYear();
  const january = Date.UTC(year, 0, 1);
  return Math.ceil(((thursday.getTime() - january) / 86_400_000 + 1) / 7);
}

export function weekdayIndex(date: DateParts): number {
  return new Date(Date.UTC(date.year, date.month - 1, date.day)).getUTCDay() || 7;
}

export function datePartsOf(value: FormulaValue): DateParts | null {
  if (value.type === "date") return value.date;
  if (value.type === "datetime") {
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value.iso);
    if (!match) return null;
    return { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) };
  }
  if (value.type === "range") return datePartsOf(value.start);
  return null;
}

export function formatDate(date: DateParts, pattern: string, hour = 0): string {
  const weekday = WEEKDAYS[weekdayIndex(date) - 1] ?? "";
  return pattern
    .replaceAll("YYYY", String(date.year))
    .replaceAll("MMMM", MONTHS[date.month - 1] ?? "")
    .replaceAll("MMM", MONTHS_SHORT[date.month - 1] ?? "")
    .replaceAll("MM", String(date.month).padStart(2, "0"))
    .replaceAll("DD", String(date.day).padStart(2, "0"))
    .replaceAll("dddd", weekday)
    .replaceAll("W", String(isoWeek(date)))
    .replaceAll("D", String(date.day))
    .replaceAll("Y", String(date.year))
    .replaceAll("H", String(hour))
    .replaceAll("L", `${date.year}-${String(date.month).padStart(2, "0")}-${String(date.day).padStart(2, "0")}`);
}

export function addDate(date: DateParts, amount: number, unit: string): DateParts | null {
  const next = new Date(Date.UTC(date.year, date.month - 1, date.day));
  if (unit === "days") next.setUTCDate(next.getUTCDate() + amount);
  else if (unit === "weeks") next.setUTCDate(next.getUTCDate() + amount * 7);
  else if (unit === "months" || unit === "quarters") next.setUTCMonth(next.getUTCMonth() + amount * (unit === "quarters" ? 3 : 1));
  else if (unit === "years") next.setUTCFullYear(next.getUTCFullYear() + amount);
  else return null;
  return { year: next.getUTCFullYear(), month: next.getUTCMonth() + 1, day: next.getUTCDate() };
}

export function between(left: DateParts, right: DateParts, unit: string): number | null {
  const start = Date.UTC(right.year, right.month - 1, right.day);
  const end = Date.UTC(left.year, left.month - 1, left.day);
  const days = Math.trunc((end - start) / 86_400_000);
  if (unit === "days") return days;
  if (unit === "weeks") return Math.trunc(days / 7);
  if (unit === "hours") return days * 24;
  if (unit === "minutes") return days * 24 * 60;
  if (unit === "months" || unit === "quarters" || unit === "years") {
    const months = (left.year - right.year) * 12 + (left.month - right.month);
    if (unit === "months") return months;
    if (unit === "quarters") return Math.trunc(months / 3);
    return Math.trunc(months / 12);
  }
  return null;
}
