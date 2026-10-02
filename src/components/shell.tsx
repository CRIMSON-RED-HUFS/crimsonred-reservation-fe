"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, ReactNode } from "react";
import { useSession } from "./session";
import { Access } from "./access";
import { message } from "@/lib/api";
import { canAccessPage } from "@/lib/page-access";
import { CalendarDays, CalendarCheck, Settings } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "./motion/tabs";
export function Shell({ children }: { children: ReactNode }) {
  const { member, loading, logout } = useSession();
  const path = usePathname();
  const router = useRouter();
  const [error, setError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);
  const approved = !loading && canAccessPage(member, "/");
  const allowed = canAccessPage(loading ? null : member, path);
  const links = approved
    ? [
        { href: "/", label: "주간 시간표", icon: <CalendarDays size={18} /> },
        { href: "/my", label: "내 예약", icon: <CalendarCheck size={18} /> },
        ...(member?.role === "ADMIN"
          ? [{ href: "/admin", label: "운영진", icon: <Settings size={18} /> }]
          : []),
      ]
    : [];
  useEffect(() => {
    if (!loading && member && !allowed)
      router.replace(canAccessPage(member, "/") ? "/" : "/membership");
  }, [loading, member, allowed, router]);
  return (
    <div className="app-shell">
      <div className="main-column">
        <header className="topbar">
          <Link
            className="brand"
            href={approved ? "/" : member ? "/membership" : "/login"}
            aria-label="CRIMSONRED 홈"
          >
            CRIMSONRED
          </Link>
          <nav
            className="primary-nav"
            aria-label="주 메뉴"
            aria-hidden={links.length === 0 || undefined}
          >
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                aria-current={path === l.href ? "page" : undefined}
              >
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="account">
            {member ? (
              <button
                className="account-action"
                type="button"
                disabled={loggingOut}
                onClick={async () => {
                  if (loggingOut) return;
                  setLoggingOut(true);
                  setError("");
                  try {
                    await logout();
                    router.push("/login");
                  } catch (e) {
                    setError(message(e));
                  } finally {
                    setLoggingOut(false);
                  }
                }}
              >
                로그아웃
              </button>
            ) : (
              <Link className="account-action" href="/login">
                로그인
              </Link>
            )}
          </div>
        </header>
        {error && (
          <div className="error-banner" role="alert">
            {error}
          </div>
        )}
        <main key={member?.id ?? "guest"}>
          {allowed ? children : <Access admin={path === "/admin"} />}
        </main>
      </div>
      {approved && (
        <nav className="mobile-nav" aria-label="모바일 메뉴">
          <Tabs
            value={path}
            onValueChange={(value) => router.push(value)}
            className="w-full"
          >
            <TabsList className="w-full [&>div]:flex-1">
              {links.map((l) => (
                <TabsTrigger
                  key={l.href}
                  value={l.href}
                  className="h-11 w-full gap-2 text-xs"
                >
                  {l.icon}
                  {l.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </nav>
      )}
    </div>
  );
}
