"use client";
import { Button, ButtonLink } from "@/components/motion/button/base";

import { useState } from "react";
import { useSession } from "@/components/session";
import { Access } from "@/components/access";
import { api, message } from "@/lib/api";
export default function Membership() {
  const { member, loading, refresh } = useSession();
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  if (loading || !member) return <Access />;
  const approved = member.membership === "APPROVED";
  const pending = member.membership === "PENDING";
  const expelled = member.membership === "EXPELLED";
  async function act(path: string, body?: object) {
    if (busy) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await api(path, {
        method: "POST",
        body: body ? JSON.stringify(body) : undefined,
      });
      setNotice("요청을 처리했습니다.");
      await refresh();
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="auth-page">
      <h1>
        {expelled
          ? "부원 자격이 해제되었습니다"
          : approved
            ? "부원 인증 완료"
            : pending
              ? "운영진 승인 대기"
              : "부원 인증"}
      </h1>
      {!approved && (
        <p
          className={expelled ? "description page-description" : "description"}
        >
          {expelled
            ? "예약과 운영진 기능을 이용할 수 없습니다. 문의가 있으면 운영진에게 연락해 주세요."
            : pending
              ? "운영진이 확인하고 있어요. 승인되면 동아리방을 예약할 수 있어요."
              : member.name +
                "님, 이메일 인증 후 운영진에게 부원 승인을 요청해 주세요."}
        </p>
      )}
      {!expelled && (
        <div className="status-steps">
          <span className={member.emailVerified ? "done" : ""}>
            01 이메일 인증
          </span>
          <span className={pending || approved ? "done" : ""}>
            02 부원 신청
          </span>
          <span className={approved ? "done" : ""}>03 승인 완료</span>
        </div>
      )}
      {error && (
        <div className="error-banner" role="alert">
          {error}
        </div>
      )}
      {notice && (
        <div className="success-banner" role="status">
          {notice}
        </div>
      )}
      {member.rejectionReason && (
        <div className="error-banner" style={{ whiteSpace: "pre-wrap" }}>
          {expelled ? "자격 해제 사유" : "승인 거절 사유"}:{" "}
          {member.rejectionReason}
        </div>
      )}
      {!member.emailVerified ? (
        <Button
          type="button"
          disabled={busy}
          onClick={() =>
            void act("/auth/verification/resend", { email: member.email })
          }
        >
          인증 메일 다시 받기
        </Button>
      ) : approved ? (
        <ButtonLink href="/">주간 시간표 열기</ButtonLink>
      ) : pending || expelled ? null : (
        <Button
          type="submit"
          disabled={busy}
          onClick={() => void act("/members/me/membership-request")}
        >
          부원 인증 {member.membership === "REJECTED" ? "다시 " : ""}신청하기
        </Button>
      )}
    </div>
  );
}
