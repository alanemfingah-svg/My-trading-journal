export type TimeGrain = "day" | "week" | "month" | "quarter" | "year";

export function calendarDate(value: string | null): string | null {
  if (!value) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  if (parsed.getUTCFullYear() !== year || parsed.getUTCMonth() !== month - 1 || parsed.getUTCDate() !== day) return null;
  return `${match[1]}-${match[2]}-${match[3]}`;
}

export function calendarBucket(value: string | null, grain: TimeGrain): string | null {
  const date = calendarDate(value);
  if (!date) return null;
  const year = Number(date.slice(0, 4));
  const month = Number(date.slice(5, 7));
  const day = Number(date.slice(8, 10));
  if (grain === "day") return date;
  if (grain === "month") return date.slice(0, 7);
  if (grain === "year") return date.slice(0, 4);
  if (grain === "quarter") return `${date.slice(0, 4)}-Q${Math.floor((month - 1) / 3) + 1}`;
  const target = new Date(Date.UTC(year, month - 1, day));
  const dayNum = target.getUTCDay() || 7;
  target.setUTCDate(target.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(target.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((target.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${target.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
}

export function withinPeriod(value: string | null, start: string | null, end: string | null): boolean {
  const date = calendarDate(value);
  if (!date) return false;
  if (start && date < start.slice(0, 10)) return false;
  if (end && date > end.slice(0, 10)) return false;
  return true;
}
