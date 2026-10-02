"use client";
import { Button } from "@/components/motion/button/base";

import { useEffect, useState } from "react";
import { useSession } from "@/components/session";
import { Access } from "@/components/access";
import { Modal } from "@/components/modal";
import { api, message } from "@/lib/api";
import { dateLabel, timeRange, dateKey } from "@/lib/date";
import type { Reservation } from "@/lib/types";
import { isReservationPage } from "@/lib/response-policy";
import { useApiQuery } from "@/lib/hooks/use-api-query";
import { Loader } from "@/components/motion/loader";
import { Pager } from "@/components/pager";
import { Tabs, TabsList, TabsTrigger } from "@/components/motion/tabs";
import { reservationTypes } from "@/lib/reservation-types";
export default function My() {
  const { member, loading } = useSession();
  const [page, setPage] = useState(0);
  const [tab, setTab] = useState("upcoming");
  const [error, setError] = useState("");
  const [cancel, setCancel] = useState<Reservation | null>(null);
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(0);
  const {
    data,
    error: loadError,
    loading: querying,
    refresh,
  } = useApiQuery(
    member ? "/members/me/reservations?page=" + page + "&scope=" + tab : null,
    isReservationPage,
  );
  useEffect(() => {
    const update = () => setNow(Date.now());
    const timer = setInterval(update, 30000);
    update();
    return () => clearInterval(timer);
  }, []);
  if (loading || !member) return <Access />;
  const rows = data?.content ?? [];
  async function remove() {
    if (!cancel || busy) return;
    setBusy(true);
    setError("");
    try {
      await api("/reservations/" + cancel.id + "/cancel", { method: "POST" });
      setCancel(null);
      await refresh();
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <div className="page-heading">
        <h1>내 예약</h1>
      </div>
      <Tabs
        value={tab}
        onValueChange={(value) => {
          setTab(value);
          setPage(0);
        }}
        className="mb-6"
      >
        <TabsList>
          <TabsTrigger value="upcoming">현재 예약</TabsTrigger>
          <TabsTrigger value="history">예약 내역</TabsTrigger>
        </TabsList>
      </Tabs>
      {(error || loadError) && (
        <div className="error-banner" role="alert">
          {error || loadError}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setError("");
              void refresh();
            }}
          >
            새로고침
          </Button>
        </div>
      )}
      <div className="list-stack">
        {!data && querying ? (
          <div className="loading">
            <Loader size={20} label="예약을 불러오는 중" />
          </div>
        ) : loadError ? (
          <div className="grid-empty">
            예약을 불러오지 못했습니다. 다시 시도해 주세요.
          </div>
        ) : rows.length === 0 ? (
          <div className="grid-empty">
            <span className="empty-icon">◷</span>
            <h3>
              {tab === "upcoming"
                ? "예약한 일정이 없어요."
                : "아직 예약한 내역이 없어요."}
            </h3>
            <p>주간 시간표에서 예약해 보세요.</p>
          </div>
        ) : (
          rows.map((r) => (
            <article key={r.id} className="reservation-card">
              <div className="reservation-date">
                <small>
                  {Number(dateKey(new Date(r.startAt)).slice(5, 7))}월
                </small>
                <strong>{Number(dateKey(new Date(r.startAt)).slice(8))}</strong>
              </div>
              <div className="reservation-info">
                <h3>{r.rehearsalName}</h3>
                <p>
                  {reservationTypes[r.reservationType]} · {dateLabel(r.startAt)}{" "}
                  · {timeRange(r.startAt, r.endAt)}
                </p>
                {r.status === "CANCELLED" && <p>취소됨</p>}
                {r.cancelReason && <p>취소 사유: {r.cancelReason}</p>}
              </div>
              {r.status === "ACTIVE" && new Date(r.startAt).getTime() > now && (
                <Button
                  variant="outline"
                  size="sm"
                  className="shrink-0 rounded-lg"
                  type="button"
                  onClick={() => {
                    setError("");
                    setCancel(r);
                  }}
                >
                  예약 취소
                </Button>
              )}
            </article>
          ))
        )}
      </div>
      <Pager
        page={page}
        data={data}
        onPage={setPage}
        disabled={querying || busy}
      />
      <Modal
        open={!!cancel}
        title="예약을 취소할까요?"
        onClose={() => {
          if (!busy) setCancel(null);
        }}
      >
        {cancel && (
          <div className="cancel-dialog">
            <div className="modal-summary">
              {cancel.rehearsalName}
              <br />
              {dateLabel(cancel.startAt)} ·{" "}
              {timeRange(cancel.startAt, cancel.endAt)}
            </div>
            <p className="description">
              예약 구간 전체가 취소되며, 다른 부원이 예약할 수 있게 됩니다.
            </p>
            {error && (
              <div className="error-banner" role="alert">
                {error}
              </div>
            )}
            <Button
              className="justify-self-end rounded-lg"
              type="button"
              disabled={busy}
              onClick={() => void remove()}
            >
              {busy ? "취소 중…" : "예약 취소"}
            </Button>
          </div>
        )}
      </Modal>
    </>
  );
}
