"use client";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
  ReactNode,
} from "react";
import { api, ApiError, message, resetCsrf } from "@/lib/api";
import type { Member } from "@/lib/types";
import { isMember } from "@/lib/response-policy";
type Session = {
  member: Member | null;
  loading: boolean;
  error: string;
  refresh: () => Promise<void>;
  login: (email: string, password: string) => Promise<Member>;
  logout: () => Promise<void>;
};
const Context = createContext<Session | null>(null);
export function SessionProvider({ children }: { children: ReactNode }) {
  const [member, setMember] = useState<Member | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const controller = useRef<AbortController | null>(null);
  const refresh = useCallback(() => {
    controller.current?.abort();
    const request = new AbortController();
    controller.current = request;
    return api("/members/me", { signal: request.signal }, isMember)
      .then((result) => {
        if (request.signal.aborted) return;
        setMember(result);
        setError("");
      })
      .catch((e: unknown) => {
        if (request.signal.aborted) return;
        setMember(null);
        setError(e instanceof ApiError && e.status === 401 ? "" : message(e));
      })
      .finally(() => {
        if (!request.signal.aborted) setLoading(false);
      });
  }, []);
  useEffect(() => {
    void refresh();
    return () => {
      controller.current?.abort();
    };
  }, [refresh]);
  useEffect(() => {
    const onFocus = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onFocus);
    return () => {
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onFocus);
    };
  }, [refresh]);
  async function login(email: string, password: string) {
    controller.current?.abort();
    try {
      const m = await api<Member>(
        "/auth/login",
        {
          method: "POST",
          body: JSON.stringify({ email: email.trim(), password }),
        },
        isMember,
      );
      resetCsrf();
      controller.current?.abort();
      setMember(m);
      setError("");
      return m;
    } finally {
      setLoading(false);
    }
  }
  async function logout() {
    await api("/auth/logout", { method: "POST" });
    resetCsrf();
    controller.current?.abort();
    setMember(null);
    setError("");
    setLoading(false);
  }
  return (
    <Context.Provider
      value={{ member, loading, error, refresh, login, logout }}
    >
      {children}
    </Context.Provider>
  );
}
export function useSession() {
  const s = useContext(Context);
  if (!s) throw new Error("SessionProvider required");
  return s;
}
