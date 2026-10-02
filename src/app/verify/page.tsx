"use client";

import { useCallback, useEffect, useRef, useState, FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ButtonLink, Button } from "@/components/motion/button/base";
import { Input } from "@/components/motion/input";
import { EMAIL_PATTERN } from "@/lib/input-policy";
import { api, message } from "@/lib/api";
import { useSession } from "@/components/session";

export default function Verify() {
  const { refresh } = useSession();
  const query = useSearchParams();
  const token = useRef(query.get("token") ?? "");
  const started = useRef(false);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(!!query.get("token"));
  const [verified, setVerified] = useState(false);
  const [verificationFailed, setVerificationFailed] = useState(false);

  const confirm = useCallback(() => {
    return api("/auth/verification/confirm", {
      method: "POST",
      body: JSON.stringify({ token: token.current }),
    })
      .then(() => {
        token.current = "";
        setVerified(true);
        setVerificationFailed(false);
        return refresh();
      })
      .catch((e: unknown) => {
        setError(message(e));
        setVerificationFailed(true);
      })
      .finally(() => {
        setBusy(false);
      });
  }, [refresh]);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    if (token.current) {
      window.history.replaceState(null, "", "/verify");
      void confirm();
    }
  }, [confirm]);

  async function resend(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await api("/auth/verification/resend", {
        method: "POST",
        body: JSON.stringify({ email: email.trim() }),
      });
      setNotice(
        "인증이 필요한 이메일이면 메일을 발송했습니다. 60초 후 다시 요청할 수 있어요.",
      );
      setVerificationFailed(false);
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <h1>
        {verified
          ? "이메일 인증 완료"
          : busy
            ? "이메일을 인증하고 있어요"
            : "HUFS 이메일 인증"}
      </h1>
      <div className="form-stack">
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
        {busy && (
          <p className="description" role="status">
            잠시만 기다려주세요.
          </p>
        )}
        {verified && (
          <>
            <div className="success-banner" role="status">
              이제 로그인 후 부원 인증을 신청할 수 있습니다.
            </div>
            <ButtonLink href="/membership">부원 인증 상태 확인</ButtonLink>
          </>
        )}
        {verificationFailed && (
          <Button
            variant="secondary"
            type="button"
            onClick={() => {
              if (busy) return;
              setBusy(true);
              setError("");
              void confirm();
            }}
            disabled={busy}
          >
            인증 다시 시도
          </Button>
        )}
      </div>
      {!verified && (
        <form className="form-stack" onSubmit={resend}>
          <Input
            label="인증 메일 다시 받기"
            pattern={EMAIL_PATTERN}
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            placeholder="yourname@hufs.ac.kr"
            value={email}
            onChange={setEmail}
          />
          <Button variant="secondary" type="submit" disabled={busy}>
            인증 메일 발송
          </Button>
        </form>
      )}
      <p className="auth-footer">
        <Link href="/login">로그인 화면으로 돌아가기</Link>
      </p>
    </div>
  );
}
