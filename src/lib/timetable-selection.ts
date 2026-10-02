import type { Timetable } from "./types";
import { dateKey, minute } from "./date.ts";

export type Selection = { day: string; start: number; end: number };

export function selectRange(
  previous: Selection | null,
  day: string,
  start: number,
  end = start,
): Selection | null {
  if (previous?.day === day && start >= previous.start && start < previous.end)
    return null;
  return { day, start: Math.min(start, end), end: Math.max(start, end) + 30 };
}

export function validSelection(table: Timetable, selection: Selection) {
  const { day, start, end } = selection;
  if (
    !Number.isInteger(start) ||
    !Number.isInteger(end) ||
    start < 0 ||
    end > 1440 ||
    start >= end ||
    start % 30 ||
    end % 30
  )
    return false;
  const slots = table.slots.filter(
    (slot) =>
      dateKey(new Date(slot.startAt)) === day &&
      minute(slot.startAt) >= start &&
      minute(slot.startAt) < end,
  );
  return (
    slots.length === (end - start) / 30 &&
    new Set(slots.map((slot) => minute(slot.startAt))).size === slots.length &&
    slots.every(
      (slot) =>
        slot.status === "AVAILABLE" &&
        Date.parse(slot.startAt) % 1800000 === 0 &&
        Date.parse(slot.endAt) - Date.parse(slot.startAt) === 1800000,
    )
  );
}
