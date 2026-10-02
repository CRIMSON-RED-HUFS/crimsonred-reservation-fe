import assert from "node:assert/strict";
import { canAccessPage } from "../src/lib/page-access.ts";

const member = {
  id: 1,
  email: "member@example.com",
  name: "Member",
  emailVerified: true,
  membership: "APPROVED",
  role: "MEMBER",
  rejectionReason: null,
};
const blocked = [
  null,
  { ...member, emailVerified: false },
  ...["NONE", "PENDING", "REJECTED", "EXPELLED"].map((membership) => ({
    ...member,
    membership,
  })),
  { ...member, role: "ADMIN", membership: "PENDING" },
];
for (const path of ["/", "/my", "/admin", "/future-private-page"]) {
  for (const candidate of blocked)
    assert.equal(canAccessPage(candidate, path), false);
  assert.equal(canAccessPage(member, path), path !== "/admin");
  assert.equal(canAccessPage({ ...member, role: "ADMIN" }, path), true);
}
for (const path of ["/login", "/signup", "/verify", "/membership"]) {
  for (const candidate of blocked)
    assert.equal(canAccessPage(candidate, path), true);
}
console.log("Unverified and unapproved members cannot access protected pages.");
