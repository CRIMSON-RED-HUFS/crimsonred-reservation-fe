import type { Member } from "./types";

export function canAccessPage(member: Member | null, path: string): boolean {
  return (
    ["/login", "/signup", "/verify", "/membership"].includes(path) ||
    !!(
      member?.emailVerified &&
      member.membership === "APPROVED" &&
      (path !== "/admin" || member.role === "ADMIN")
    )
  );
}
