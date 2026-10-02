export const ZONE = "Asia/Seoul";
const dateKeyFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
export function dateKey(date: Date) {
  return dateKeyFormatter.format(date);
}
export function addDays(date: string, n: number) {
  return dateKey(
    new Date(new Date(date + "T12:00:00+09:00").getTime() + n * 86400000),
  );
}
export function currentMonday(date: Date = new Date()) {
  const today = dateKey(date);
  const day = new Date(today + "T12:00:00+09:00").getUTCDay();
  return addDays(today, day === 0 ? -6 : 1 - day);
}
const timeFormatter = new Intl.DateTimeFormat("ko-KR", {
  timeZone: ZONE,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
export function timeLabel(iso: string) {
  return timeFormatter.format(new Date(iso));
}
const dateFormatter = new Intl.DateTimeFormat("ko-KR", {
  timeZone: ZONE,
  month: "long",
  day: "numeric",
  weekday: "short",
});
export function dateLabel(iso: string) {
  return dateFormatter.format(new Date(iso));
}
export function iso(date: string, minutes: number) {
  return new Date(
    new Date(date + "T00:00:00+09:00").getTime() + minutes * 60000,
  ).toISOString();
}

export function minute(iso: string) {
  const parts = timeLabel(iso).split(":").map(Number);
  return parts[0] * 60 + parts[1];
}
export function formatMinutes(minutes: number) {
  return (
    String(Math.floor(minutes / 60)).padStart(2, "0") +
    ":" +
    String(minutes % 60).padStart(2, "0")
  );
}
export function timeRange(start: string, end: string) {
  return (
    timeLabel(start) +
    "–" +
    (dateKey(new Date(start)) !== dateKey(new Date(end))
      ? "24:00"
      : timeLabel(end))
  );
}
export function mondayParam(value: string | null) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(value + "T12:00:00+09:00");
  return !Number.isNaN(date.getTime()) &&
    dateKey(date) === value &&
    date.getUTCDay() === 1
    ? value
    : null;
}
