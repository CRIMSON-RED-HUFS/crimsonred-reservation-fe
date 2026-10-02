"use client";
import { Table } from "@/components/motion/table";
import { Button } from "@/components/motion/button/base";
import {
  AnimatedToastStack,
  useAnimatedToastStack,
} from "@/components/motion/animated-toast-stack";

import { useState, FormEvent } from "react";
import { useSession } from "@/components/session";
import { Access } from "@/components/access";
import { Modal } from "@/components/modal";
import { api, message } from "@/lib/api";
import { useApiQuery } from "@/lib/hooks/use-api-query";
import { isMemberPage } from "@/lib/response-policy";
import { Pager } from "@/components/pager";
import { SelectField } from "@/components/select-field";
import { REASON_MAX_LENGTH } from "@/lib/input-policy";
const membershipLabels: Record<string, string> = {
  NOT_REQUESTED: "미신청",
  PENDING: "승인 대기",
  APPROVED: "승인 완료",
  REJECTED: "거절",
  EXPELLED: "자격 해제",
};
type Decision = {
  title: string;
  label: string;
  confirmLabel: string;
  action: (reason: string) => Promise<void>;
  reason: boolean;
};
export default function Admin() {
  const { member, loading, refresh: refreshSession } = useSession();
  const [error, setError] = useState("");
  const [decision, setDecision] = useState<Decision | null>(null);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [revision, setRevision] = useState(0);
  const { toasts, showToast, dismissToast } = useAnimatedToastStack();
  function ask(d: Decision) {
    setError("");
    setReason("");
    setDecision(d);
  }
  const done = () => {
    setRevision((x) => x + 1);
    showToast({ title: "변경 사항을 저장했습니다.", status: "success" });
  };
  async function confirm(e: FormEvent) {
    e.preventDefault();
    if (!decision || busy) return;
    setBusy(true);
    try {
      await decision.action(reason.trim());
      setDecision(null);
      done();
      await refreshSession();
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }
  if (
    loading ||
    !member?.emailVerified ||
    member.role !== "ADMIN" ||
    member.membership !== "APPROVED"
  )
    return <Access admin />;
  return (
    <>
      <div className="page-heading">
        <h1>운영진 대시보드</h1>
      </div>
      <p className="description page-description">
        부원 인증 신청, 부원 자격 해제와 운영진 권한을 관리합니다.
      </p>
      {error && !decision && (
        <div className="error-banner" role="alert">
          {error}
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
      <Members revision={revision} ask={ask} />
      <Modal
        open={!!decision}
        title={decision?.title ?? "확인"}
        onClose={() => {
          if (!busy) setDecision(null);
        }}
      >
        {decision && (
          <>
            <p className="description">{decision.label}</p>
            <form className="form-stack" onSubmit={confirm}>
              {decision.reason && (
                <label htmlFor="member-decision-reason">
                  사유
                  <textarea
                    id="member-decision-reason"
                    aria-describedby="member-decision-reason-count"
                    required
                    maxLength={REASON_MAX_LENGTH}
                    rows={3}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                  />
                  <span
                    id="member-decision-reason-count"
                    className="text-right text-xs font-normal text-muted-foreground tabular-nums"
                  >
                    {reason.length}/{REASON_MAX_LENGTH}자
                  </span>
                </label>
              )}
              {error && (
                <div className="error-banner" role="alert">
                  {error}
                </div>
              )}
              <Button
                type="submit"
                disabled={busy || (decision.reason && !reason.trim())}
              >
                {busy ? "처리 중…" : decision.confirmLabel}
              </Button>
            </form>
          </>
        )}
      </Modal>
    </>
  );
}
function Members({
  revision,
  ask,
}: {
  revision: number;
  ask: (d: Decision) => void;
}) {
  const [filter, setFilter] = useState("PENDING");
  const [page, setPage] = useState(0);
  const { data, error, loading, refresh } = useApiQuery(
    "/admin/members?page=" + page + (filter ? "&membership=" + filter : ""),
    isMemberPage,
    revision,
  );
  return (
    <section className="mb-5">
      <div className="inline-form section-toolbar">
        <h2 style={{ margin: 0, flex: 1 }}>부원 인증 관리</h2>
        <SelectField
          label="회원 상태"
          value={filter}
          onValueChange={(value) => {
            setFilter(value);
            setPage(0);
          }}
          options={[
            { value: "PENDING", label: "승인 대기" },
            { value: "APPROVED", label: "승인 완료" },
            { value: "REJECTED", label: "거절" },
            { value: "", label: "전체 회원" },
          ]}
        />
      </div>
      {error && (
        <div className="error-banner" role="alert">
          {error}
          <Button variant="ghost" size="sm" onClick={() => void refresh()}>
            새로고침
          </Button>
        </div>
      )}
      <Table
        className="border-0"
        data={data?.content ?? []}
        getRowId={(row) => String(row.id)}
        rowHeight={64}
        loading={loading}
        caption="부원 인증 관리"
        emptyState={
          error ? "회원 목록을 불러오지 못했습니다." : "표시할 항목이 없습니다."
        }
        columns={[
          {
            key: "col-0",
            header: "이름",
            width: "120px",
            cell: (m) => <>{m.name}</>,
          },
          {
            key: "col-1",
            header: "HUFS 이메일",
            width: "240px",
            cell: (m) => <>{m.email}</>,
          },
          {
            key: "col-2",
            header: "상태",
            width: "120px",
            cell: (m) => <>{membershipLabels[m.membership] ?? m.membership}</>,
          },
          {
            key: "col-3",
            header: "권한",
            width: "100px",
            cell: (m) => <>{m.role === "ADMIN" ? "운영진" : "부원"}</>,
          },
          {
            key: "col-4",
            header: "관리",
            width: "200px",
            cell: (m) => (
              <>
                <div className="actions">
                  {m.membership === "PENDING" ? (
                    <>
                      <Button
                        size="sm"
                        type="button"
                        onClick={() =>
                          ask({
                            title: "부원 인증을 승인할까요?",
                            confirmLabel: "승인할게요",
                            label: m.name + "님의 부원 인증을 승인할까요?",
                            reason: false,
                            action: () =>
                              api("/admin/members/" + m.id + "/review", {
                                method: "POST",
                                body: JSON.stringify({ approve: true }),
                              }),
                          })
                        }
                      >
                        승인
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        type="button"
                        onClick={() =>
                          ask({
                            title: "부원 인증을 거절할까요?",
                            confirmLabel: "거절할게요",
                            label: m.name + "님에게 거절 사유를 알려주세요.",
                            reason: true,
                            action: (reason) =>
                              api("/admin/members/" + m.id + "/review", {
                                method: "POST",
                                body: JSON.stringify({
                                  approve: false,
                                  reason,
                                }),
                              }),
                          })
                        }
                      >
                        거절
                      </Button>
                    </>
                  ) : (
                    m.membership === "APPROVED" && (
                      <Button
                        variant="secondary"
                        size="sm"
                        type="button"
                        onClick={() =>
                          ask({
                            title:
                              m.role === "ADMIN"
                                ? "운영진 권한을 해제할까요?"
                                : "운영진으로 지정할까요?",
                            confirmLabel:
                              m.role === "ADMIN" ? "해제할게요" : "지정할게요",
                            label:
                              m.name +
                              "님을 " +
                              (m.role === "ADMIN"
                                ? "일반 부원으로 변경"
                                : "운영진으로 지정") +
                              "할까요?",
                            reason: false,
                            action: () =>
                              api("/admin/members/" + m.id + "/role", {
                                method: "PATCH",
                                body: JSON.stringify({
                                  role: m.role === "ADMIN" ? "MEMBER" : "ADMIN",
                                }),
                              }),
                          })
                        }
                      >
                        {m.role === "ADMIN" ? "권한 회수" : "운영진 지정"}
                      </Button>
                    )
                  )}
                  {m.membership === "APPROVED" && (
                    <Button
                      variant="outline"
                      size="sm"
                      type="button"
                      onClick={() =>
                        ask({
                          title: "부원 자격을 해제할까요?",
                          confirmLabel: "해제할게요",
                          label:
                            m.name +
                            "님은 자격 해제 후 부원 목록에서 제외되며, 예약과 운영진 기능을 이용하거나 재신청할 수 없습니다. 자격 해제 사유를 알려주세요.",
                          reason: true,
                          action: (reason) =>
                            api("/admin/members/" + m.id + "/expel", {
                              method: "POST",
                              body: JSON.stringify({ reason }),
                            }),
                        })
                      }
                    >
                      자격 해제
                    </Button>
                  )}
                </div>
              </>
            ),
          },
        ]}
      />
      <Pager page={page} data={data} onPage={setPage} disabled={loading} />
    </section>
  );
}
