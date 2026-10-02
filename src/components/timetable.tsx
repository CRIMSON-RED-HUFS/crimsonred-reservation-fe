"use client";
import { useRef, type CSSProperties } from "react";
import { addDays, dateKey, minute, formatMinutes } from "@/lib/date";
import type { Slot, Timetable } from "@/lib/types";
import {
  selectRange,
  validSelection,
  type Selection,
} from "@/lib/timetable-selection";
import { capturePointer } from "@/lib/touch";
import { reservationTypes } from "@/lib/reservation-types";
export function TimetableGrid({
  table,
  selection,
  onSelect,
  canBook,
}: {
  table: Timetable;
  selection: Selection | null;
  onSelect: (s: Selection | null) => void;
  canBook: boolean;
}) {
  const gesture = useRef<{
    pointerId: number;
    day: string;
    minute: number;
    selection: Selection | null;
  } | null>(null);
  function select(
    day: string,
    start: number,
    end = start,
    previous = selection,
  ) {
    const next = selectRange(previous, day, start, end);
    if (!next || validSelection(table, next)) onSelect(next);
  }
  const dates = Array.from({ length: 7 }, (_, i) =>
    addDays(table.weekStart, i),
  );
  const map = new Map<string, Slot>();
  for (const slot of table.slots)
    map.set(dateKey(new Date(slot.startAt)) + ":" + minute(slot.startAt), slot);
  const min = Math.min(...table.slots.map((s) => minute(s.startAt)));
  const max = Math.max(...table.slots.map((s) => minute(s.startAt) + 30));
  const minutes = Array.from(
    { length: Math.max(0, (max - min) / 30) },
    (_, i) => min + i * 30,
  );
  return (
    <div
      className="timetable"
      data-testid="timetable"
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0 || !canBook) return;
        const cell = (e.target as Element).closest<HTMLButtonElement>(
          "button[data-day][data-minute]",
        );
        if (!cell) return;
        const day = cell.dataset.day!;
        const start = Number(cell.dataset.minute);
        if (map.get(day + ":" + start)?.status !== "AVAILABLE") return;
        gesture.current = {
          pointerId: e.pointerId,
          day,
          minute: start,
          selection,
        };
        capturePointer(cell, e.pointerId);
        select(day, start);
      }}
      onClick={(e) => {
        if (
          e.detail !== 0 ||
          ("pointerType" in e.nativeEvent && e.nativeEvent.pointerType) ||
          !canBook
        )
          return;
        const cell = (e.target as Element).closest<HTMLButtonElement>(
          "button[data-day][data-minute]",
        );
        if (!cell) return;
        const day = cell.dataset.day!;
        const start = Number(cell.dataset.minute);
        if (map.get(day + ":" + start)?.status === "AVAILABLE")
          select(day, start);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          onSelect(null);
          gesture.current = null;
        }
      }}
      onPointerMove={(e) => {
        const g = gesture.current;
        if (!g || g.pointerId !== e.pointerId || !canBook) return;
        const cell = document
          .elementFromPoint(e.clientX, e.clientY)
          ?.closest<HTMLElement>("[data-day][data-minute]");
        if (cell?.dataset.day === g.day)
          select(g.day, g.minute, Number(cell.dataset.minute), g.selection);
      }}
      onPointerUp={(e) => {
        if (gesture.current?.pointerId === e.pointerId) gesture.current = null;
      }}
      onPointerCancel={(e) => {
        if (gesture.current?.pointerId === e.pointerId) {
          onSelect(gesture.current.selection);
          gesture.current = null;
        }
      }}
      onLostPointerCapture={(e) => {
        if (gesture.current?.pointerId === e.pointerId) gesture.current = null;
      }}
      onContextMenu={(e) => {
        if (gesture.current) e.preventDefault();
      }}
    >
      <div
        className="time-grid"
        role="group"
        aria-label="30분 단위 주간 시간표"
        style={{ "--rows": minutes.length } as CSSProperties}
      >
        <div className="day-head time-head" aria-label="한국 표준시" />
        {dates.map((day, i) => (
          <div key={day} className={"day-head " + (i > 4 ? "weekend" : "")}>
            <span>{["월", "화", "수", "목", "금", "토", "일"][i]}</span>
            <b>{Number(day.slice(-2))}</b>
          </div>
        ))}
        {minutes.flatMap((m) => [
          <div key={"time-" + m} className="time-label" aria-hidden>
            {m % 60 === 0 ? String(m / 60).padStart(2, "0") + ":00" : ""}
          </div>,
          ...dates.map((day) => {
            const s = map.get(day + ":" + m);
            const previous = map.get(day + ":" + (m - 30));
            const selected =
              selection?.day === day &&
              m >= selection.start &&
              m < selection.end;
            const booked = s?.status === "BOOKED";
            const first =
              booked &&
              (previous?.status !== "BOOKED" ||
                previous.reservationId !== s.reservationId);
            const kind = s?.reservationType
              ? reservationTypes[s.reservationType]
              : "예약";
            const label = formatMinutes(m);
            return (
              <button
                type="button"
                key={day + ":" + m}
                data-day={day}
                data-minute={m}
                data-reservation-type={booked ? s?.reservationType : undefined}
                className={
                  "slot " +
                  (m % 60 === 30 ? "half " : "") +
                  (booked ? "booked " : "") +
                  (!s || s.status === "UNAVAILABLE" ? "unavailable " : "") +
                  (selected ? "selected" : "")
                }
                aria-label={
                  day +
                  " " +
                  label +
                  " " +
                  (booked
                    ? kind +
                      " " +
                      (s.mine ? "내 예약 " : "") +
                      (s.memberName ?? "") +
                      (s.rehearsalName ? " " + s.rehearsalName : "")
                    : s?.status === "AVAILABLE"
                      ? "예약 가능"
                      : "예약 불가")
                }
                aria-pressed={!!selected}
                aria-disabled={!canBook || s?.status !== "AVAILABLE"}
                title={
                  booked
                    ? kind +
                      " · " +
                      (s.rehearsalName ?? "예약") +
                      " · " +
                      (s.memberName ?? "부원") +
                      (s.mine ? " · 내 예약" : "")
                    : undefined
                }
              >
                {first && (
                  <span className="booking-name">
                    {kind} · {s.rehearsalName ?? "예약"}
                    {s.memberName && ` · ${s.memberName}`}
                  </span>
                )}
              </button>
            );
          }),
        ])}
      </div>
    </div>
  );
}
