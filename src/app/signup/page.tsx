"use client";
import { ButtonLink, Button } from "@/components/motion/button/base";
import { Input } from "@/components/motion/input";
import { Check, Circle } from "lucide-react";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { api, ApiError, message } from "@/lib/api";
import {
  EMAIL_PATTERN,
  NAME_MAX_LENGTH,
  SINGLE_LINE_PATTERN,
  PASSWORD_MIN_LENGTH,
  PASSWORD_MAX_LENGTH,
  PASSWORD_PATTERN,
  PASSWORD_HINT,
  PASSWORD_REQUIREMENTS,
} from "@/lib/input-policy";
export default function Signup() {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    setFieldErrors({});
    try {
      await api("/auth/signup", {
        method: "POST",
        body: JSON.stringify({
          email: email.trim(),
          name: name.trim(),
          password,
        }),
      });
      setPassword("");
      setDone(true);
    } catch (e) {
      setError(message(e));
      if (e instanceof ApiError) setFieldErrors(e.fieldErrors);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="auth-page">
      <h1>회원가입</h1>
      <p className="description">
        HUFS 이메일로 가입하고 부원 인증을 신청하세요.
      </p>
      {done ? (
        <div className="form-stack">
          <div className="success-banner" role="status">
            가입 가능한 이메일이면 인증 메일을 보냈습니다. 메일의 링크를 확인해
            주세요.
          </div>
          <ButtonLink href="/login">로그인</ButtonLink>
          <Link className="text-button" href="/verify">
            인증 메일 다시 받기
          </Link>
        </div>
      ) : (
        <form className="form-stack" onSubmit={submit}>
          {error && (
            <div className="error-banner" role="alert">
              {error}
            </div>
          )}
          <Input
            label="이름"
            autoComplete="name"
            required
            maxLength={NAME_MAX_LENGTH}
            pattern={SINGLE_LINE_PATTERN}
            error={fieldErrors.name}
            description={
              <span className="block text-right tabular-nums">
                {name.length}/{NAME_MAX_LENGTH}자
              </span>
            }
            placeholder="홍길동"
            value={name}
            onChange={(value) => setName(value)}
          />
          <Input
            label="HUFS 이메일"
            type="email"
            autoComplete="username"
            required
            maxLength={254}
            pattern={EMAIL_PATTERN}
            title="올바른 HUFS 이메일(@hufs.ac.kr)을 입력해 주세요."
            error={fieldErrors.email}
            placeholder="yourname@hufs.ac.kr"
            value={email}
            onChange={(value) => setEmail(value)}
          />
          <Input
            label="비밀번호"
            type="password"
            autoComplete="new-password"
            required
            minLength={PASSWORD_MIN_LENGTH}
            maxLength={PASSWORD_MAX_LENGTH}
            pattern={PASSWORD_PATTERN}
            title={PASSWORD_HINT}
            description={
              <span
                role="list"
                aria-label="비밀번호 조건"
                aria-live="polite"
                className="mt-1 grid gap-2"
              >
                {PASSWORD_REQUIREMENTS.map(({ label, pattern }) => {
                  const met = pattern.test(password);
                  const Icon = met ? Check : Circle;
                  return (
                    <span
                      key={label}
                      role="listitem"
                      className={`flex items-center gap-2 transition-colors motion-reduce:transition-none ${met ? "text-green-700" : "text-muted-foreground"}`}
                    >
                      <Icon aria-hidden="true" className="size-4 shrink-0" />
                      {label}
                      <span className="sr-only">{met ? "충족" : "미충족"}</span>
                    </span>
                  );
                })}
              </span>
            }
            error={fieldErrors.password}
            placeholder="영문·숫자·특수문자 조합"
            value={password}
            onChange={(value) => setPassword(value)}
          />
          <Button type="submit" disabled={busy}>
            {busy ? "가입 중…" : "가입하고 이메일 인증하기"}
          </Button>
        </form>
      )}
      <p className="auth-footer">
        이미 가입했다면 <Link href="/login">로그인</Link>
      </p>
    </div>
  );
}
