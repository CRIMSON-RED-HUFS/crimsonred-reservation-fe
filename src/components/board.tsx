"use client";
import { Button } from "@/components/motion/button/base";
import { Input } from "@/components/motion/input";
import {
  AnimatedToastStack,
  useAnimatedToastStack,
} from "@/components/motion/animated-toast-stack";

import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState, FormEvent } from "react";
import { useSession } from "./session";
import { Access } from "./access";
import { Modal } from "./modal";
import { TimetableGrid } from "./timetable";
import { validSelection, type Selection } from "@/lib/timetable-selection";
import { useApiQuery } from "@/lib/hooks/use-api-query";
import { isTimetable } from "@/lib/response-policy";
import { api, ApiError, message } from "@/lib/api";
import {
  addDays,
  currentMonday,
  dateLabel,
  iso,
  formatMinutes,
  mondayParam,
} from "@/lib/date";
import { Loader } from "./motion/loader";
import { SelectField } from "./select-field";
import {
  reservationTypes,
  type ReservationType,
} from "@/lib/reservation-types";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  RESERVATION_NAME_MAX_LENGTH,
  SINGLE_LINE_PATTERN,
} from "@/lib/input-policy";

export function Board() {
  const session = useSession();
  const query = useSearchParams();
  const router = useRouter();
  const { toasts, showToast, dismissToast } = useAnimatedToastStack();
  const selectedWeek = mondayParam(query.get("week"));
  const {
    data: table,
    error: loadError,
    loading,
    refresh,
  } = useApiQuery(
    session.member
      ? selectedWeek
        ? "/weeks/" + selectedWeek + "/timetable"
        : "/weeks/booking/timetable"
      : null,
    isTimetable,
  );
  const week =
    selectedWeek ?? table?.bookingWeekStart ?? addDays(currentMonday(), 7);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [selection, setSelection] = useState<Selection | null>(null);
  const [modal, setModal] = useState(false);
  const [selectionWeek, setSelectionWeek] = useState(week);
  const [name, setName] = useState("");
  const [reservationType, setReservationType] =
    useState<ReservationType>("TEAM_REHEARSAL");
  const key = useRef<{ payload: string; value: string } | null>(null);
  useEffect(() => {
    const onFocus = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    const interval = setInterval(onFocus, 30000);
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onFocus);
    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onFocus);
    };
  }, [refresh]);
  if (selectionWeek !== week) {
    setSelectionWeek(week);
    setSelection(null);
    setModal(false);
  }
  useEffect(() => {
    if (selectedWeek || !table?.closesAt) return;
    const delay =
      new Date(table.closesAt).getTime() - new Date(table.serverTime).getTime();
    const timer = setTimeout(
      () => void refresh(),
      Math.min(2147483647, Math.max(1000, delay)),
    );
    return () => clearTimeout(timer);
  }, [selectedWeek, table, refresh]);
  const shown = table?.weekStart === week ? table : null;
  const chosen =
    selection && selection.day >= week && selection.day < addDays(week, 7)
      ? selection
      : null;
  const eligible =
    !!session.member?.emailVerified && session.member.membership === "APPROVED";
  const canBook =
    !!shown &&
    !loadError &&
    eligible &&
    shown.published &&
    shown.weekStart === shown.bookingWeekStart;
  function move(days: number) {
    const next = addDays(week, days);
    if (!shown || next > shown.bookingWeekStart) return;
    setSelection(null);
    router.push("/?week=" + next, { scroll: false });
  }
  async function reserve(e: FormEvent) {
    e.preventDefault();
    if (
      busy ||
      !name.trim() ||
      !chosen ||
      !shown ||
      !canBook ||
      !validSelection(shown, chosen)
    )
      return;
    const payload = JSON.stringify({
      weekStart: week,
      startAt: iso(chosen.day, chosen.start),
      endAt: iso(chosen.day, chosen.end),
      rehearsalName: name.trim(),
      reservationType,
    });
    if (!key.current || key.current.payload !== payload)
      key.current = { payload, value: crypto.randomUUID() };
    setBusy(true);
    setError("");
    try {
      await api("/reservations", {
        method: "POST",
        headers: { "Idempotency-Key": key.current.value },
        body: payload,
      });
      key.current = null;
      setModal(false);
      setSelection(null);
      setName("");
      showToast({ title: "예약되었습니다.", status: "success" });
      await refresh();
    } catch (e) {
      setError(message(e));
      if (e instanceof ApiError && e.status === 409) {
        key.current = null;
        await refresh();
        setError(message(e));
      }
    } finally {
      setBusy(false);
    }
  }
  if (session.loading || !session.member) return <Access />;
  return (
    <>
      {(error || loadError) && (
        <div className="error-banner" role="alert">
          {error || loadError}{" "}
          <Button
            variant="ghost"
            size="sm"
            type="button"
            onClick={() => {
              setError("");
              void refresh();
            }}
          >
            새로고침
          </Button>
        </div>
      )}
      <AnimatedToastStack
        toasts={toasts}
        onDismiss={dismissToast}
        position="bottom-center"
        placement="fixed"
        className="max-[760px]:bottom-[calc(92px+env(safe-area-inset-bottom))]"
        classNames={{ iconWrap: "bg-muted text-foreground" }}
      />
      <section className="week-card" aria-label="주간 예약 현황">
        <div className="week-toolbar">
          <Button
            variant="ghost"
            size="icon"
            aria-label="이전 주"
            disabled={!shown || busy || loading}
            onClick={() => move(-7)}
          >
            <ChevronLeft size={20} />
          </Button>
          <h1>
            {Number(week.slice(5, 7))}월 {Number(week.slice(8))}일 —{" "}
            {Number(addDays(week, 6).slice(5, 7))}월{" "}
            {Number(addDays(week, 6).slice(8))}일
          </h1>
          <Button
            variant="ghost"
            size="icon"
            aria-label="다음 주"
            disabled={
              !shown ||
              busy ||
              loading ||
              week >= (table?.bookingWeekStart ?? week)
            }
            onClick={() => move(7)}
          >
            <ChevronRight size={20} />
          </Button>
        </div>
        <div className="reservation-legend" aria-label="예약 유형">
          {Object.entries(reservationTypes).map(([value, label]) => (
            <span key={value}>
              <i data-reservation-type={value} aria-hidden="true" />
              {label}
            </span>
          ))}
        </div>
        {!shown && loadError ? (
          <div className="grid-empty">
            시간표를 불러오지 못했습니다. 다시 시도해 주세요.
          </div>
        ) : !shown ? (
          <div className="loading">
            <Loader size={20} label="시간표를 불러오는 중" />
          </div>
        ) : shown.slots.length === 0 ? (
          <div className="grid-empty">
            {week < shown.bookingWeekStart
              ? "예약 기록이 없습니다."
              : "접수 기간이 되면 시간표가 자동으로 열립니다."}
          </div>
        ) : (
          <TimetableGrid
            key={week}
            table={shown}
            selection={chosen}
            onSelect={setSelection}
            canBook={canBook}
          />
        )}
        {chosen && shown && (
          <div className="selection-bar">
            <div>
              <h3>
                {dateLabel(iso(chosen.day, chosen.start))} ·{" "}
                {formatMinutes(chosen.start)}–{formatMinutes(chosen.end)}
              </h3>
            </div>
            <Button
              disabled={!canBook || !validSelection(shown, chosen)}
              onClick={() => setModal(true)}
            >
              예약하기
            </Button>
          </div>
        )}
      </section>
      <Modal
        open={modal && !!chosen && !!shown}
        title="시간 예약"
        onClose={() => {
          if (!busy) setModal(false);
        }}
      >
        {chosen && shown && (
          <>
            <div className="modal-summary">
              {dateLabel(iso(chosen.day, chosen.start))}
              <br />
              <strong>
                {formatMinutes(chosen.start)}–{formatMinutes(chosen.end)} ·{" "}
                {(chosen.end - chosen.start) / 60}시간
              </strong>
            </div>
            <form className="form-stack" onSubmit={reserve}>
              <SelectField
                label="예약 유형"
                value={reservationType}
                onValueChange={(value) =>
                  setReservationType(value as ReservationType)
                }
                options={Object.entries(reservationTypes).map(
                  ([value, label]) => ({ value, label }),
                )}
              />
              <Input
                label="예약 이름"
                required
                maxLength={RESERVATION_NAME_MAX_LENGTH}
                pattern={SINGLE_LINE_PATTERN}
                description={
                  <span className="block text-right tabular-nums">
                    {name.length}/{RESERVATION_NAME_MAX_LENGTH}자
                  </span>
                }
                placeholder="예: 정기공연 2팀 · 기타 연습 · 보컬 레슨"
                value={name}
                onChange={(value) => setName(value)}
              />
              {error && (
                <div className="error-banner" role="alert">
                  {error}
                </div>
              )}
              <Button
                type="submit"
                disabled={
                  busy ||
                  !canBook ||
                  !name.trim() ||
                  !validSelection(shown, chosen)
                }
              >
                {busy ? "예약 중…" : "예약하기"}
              </Button>
            </form>
          </>
        )}
      </Modal>
    </>
  );
}
