"use client";
import { Button } from "@/components/motion/button/base";
import { Input } from "@/components/motion/input";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "@/components/session";
import { message } from "@/lib/api";
export default function Login() {
  const { login } = useSession();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const m = await login(email, password);
      router.push(
        m.emailVerified && m.membership === "APPROVED" ? "/" : "/membership",
      );
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="auth-page">
      <h1>로그인</h1>
      <form className="form-stack" onSubmit={submit}>
        {error && (
          <div className="error-banner" role="alert">
            {error}
          </div>
        )}
        <Input
          label="HUFS 이메일"
          type="email"
          autoComplete="username"
          placeholder="yourname@hufs.ac.kr"
          required
          maxLength={254}
          value={email}
          onChange={(value) => setEmail(value)}
        />
        <Input
          label="비밀번호"
          type="password"
          autoComplete="current-password"
          required
          maxLength={128}
          value={password}
          onChange={(value) => setPassword(value)}
        />
        <Button type="submit" disabled={busy}>
          {busy ? "로그인 중…" : "로그인"}
        </Button>
      </form>
      <p className="auth-footer">
        아직 계정이 없나요? <Link href="/signup">회원가입</Link>
      </p>
    </div>
  );
}
