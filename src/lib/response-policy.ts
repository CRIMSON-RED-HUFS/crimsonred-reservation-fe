import type { Member, Page, Reservation, Slot, Timetable } from "./types";
import { dateKey, minute, mondayParam, addDays } from "./date.ts";
import { reservationTypes } from "./reservation-types.ts";

function record(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
const text = (value: unknown): value is string => typeof value === "string";
const nullableText = (value: unknown) => value === null || text(value);
const id = (value: unknown) =>
  typeof value === "number" && Number.isSafeInteger(value) && value > 0;
const instant = (value: unknown): value is string =>
  text(value) &&
  /^\d{4}-\d{2}-\d{2}T.*(?:Z|[+-]\d{2}:\d{2})$/.test(value) &&
  Number.isFinite(Date.parse(value));
const nullableInstant = (value: unknown) => value === null || instant(value);
const kind = (value: unknown) =>
  text(value) && Object.hasOwn(reservationTypes, value);

export function isMember(value: unknown): value is Member {
  return (
    record(value) &&
    id(value.id) &&
    text(value.email) &&
    text(value.name) &&
    typeof value.emailVerified === "boolean" &&
    text(value.membership) &&
    text(value.role) &&
    nullableText(value.rejectionReason)
  );
}
export function isReservation(value: unknown): value is Reservation {
  return (
    record(value) &&
    id(value.id) &&
    id(value.memberId) &&
    id(value.weekId) &&
    nullableText(value.memberName) &&
    instant(value.startAt) &&
    instant(value.endAt) &&
    Date.parse(value.endAt) > Date.parse(value.startAt) &&
    text(value.rehearsalName) &&
    kind(value.reservationType) &&
    text(value.status) &&
    instant(value.createdAt) &&
    nullableInstant(value.cancelledAt) &&
    nullableText(value.cancelReason)
  );
}
function isSlot(value: unknown): value is Slot {
  return (
    record(value) &&
    (value.id === null || id(value.id)) &&
    instant(value.startAt) &&
    instant(value.endAt) &&
    Date.parse(value.endAt) - Date.parse(value.startAt) === 1800000 &&
    Date.parse(value.startAt) % 1800000 === 0 &&
    ["AVAILABLE", "BOOKED", "UNAVAILABLE"].includes(value.status as string) &&
    nullableText(value.blockReason) &&
    (value.reservationId === null || id(value.reservationId)) &&
    nullableText(value.memberName) &&
    nullableText(value.rehearsalName) &&
    (value.reservationType === null || kind(value.reservationType)) &&
    typeof value.mine === "boolean"
  );
}
export function isTimetable(value: unknown): value is Timetable {
  if (
    !record(value) ||
    typeof value.weekStart !== "string" ||
    mondayParam(value.weekStart) !== value.weekStart ||
    typeof value.bookingWeekStart !== "string" ||
    mondayParam(value.bookingWeekStart) !== value.bookingWeekStart ||
    typeof value.published !== "boolean" ||
    !nullableInstant(value.opensAt) ||
    !nullableInstant(value.closesAt) ||
    !instant(value.serverTime) ||
    !Array.isArray(value.slots) ||
    value.slots.length > 336 ||
    !value.slots.every(isSlot)
  )
    return false;
  const keys = value.slots.map(
    (slot) => dateKey(new Date(slot.startAt)) + ":" + minute(slot.startAt),
  );
  const start = value.weekStart;
  const end = addDays(start, 7);
  return (
    new Set(keys).size === keys.length &&
    keys.every((key) => key.slice(0, 10) >= start && key.slice(0, 10) < end)
  );
}
function isPage<T>(
  value: unknown,
  row: (value: unknown) => value is T,
): value is Page<T> {
  return (
    record(value) &&
    Array.isArray(value.content) &&
    value.content.every(row) &&
    [value.number, value.totalPages, value.totalElements].every(
      (n) => typeof n === "number" && Number.isSafeInteger(n) && n >= 0,
    ) &&
    typeof value.last === "boolean"
  );
}
export const isMemberPage = (value: unknown): value is Page<Member> =>
  isPage(value, isMember);
export const isReservationPage = (value: unknown): value is Page<Reservation> =>
  isPage(value, isReservation);
