import assert from "node:assert/strict";
import {
  PASSWORD_PATTERN,
  PASSWORD_REQUIREMENTS,
  EMAIL_PATTERN,
  SINGLE_LINE_PATTERN,
} from "../src/lib/input-policy.ts";
const matches = (pattern, value) => pattern.exec(value)?.[0] === value;

const password = new RegExp(`^(?:${PASSWORD_PATTERN})$`, "v");
const requirements = (value) =>
  PASSWORD_REQUIREMENTS.map(({ pattern }) => pattern.test(value));
assert.deepEqual(requirements(""), [false, false, false]);
assert.deepEqual(requirements("abcdefgh"), [true, false, false]);
assert.deepEqual(requirements("Abcd1234"), [true, true, false]);
assert.deepEqual(requirements("Abcd123!"), [true, true, true]);
assert.deepEqual(requirements("Abcd123 "), [false, true, false]);
for (const value of [
  "Abcd123!",
  "Abcd123!\n",
  "Abcd123!\t",
  "Abcd123!한",
  "Abcd123!😀",
  "Abc123!",
  "a1!" + "x".repeat(125),
  "a1!" + "x".repeat(126),
])
  assert.equal(requirements(value).every(Boolean), password.test(value));
for (const value of ["Abcd123!", "a1!" + "x".repeat(125)])
  assert.equal(password.test(value), true);
for (const value of [
  " ".repeat(15),
  "Abc123!",
  "abcdefgh",
  "12345678",
  "Abcd1234",
  "1234567!",
  "Abcd 123!",
  "Abcd123!\n",
  "a1!" + "x".repeat(126),
])
  assert.equal(password.test(value), false);

const email = new RegExp(`^(?:${EMAIL_PATTERN})$`, "v");
for (const value of [
  "student@hufs.ac.kr",
  "First.Last+band@HUFS.AC.KR",
  "a".repeat(64) + "@hufs.ac.kr",
])
  assert.equal(matches(email, value), true);
for (const value of [
  ".student@hufs.ac.kr",
  "student.@hufs.ac.kr",
  "first..last@hufs.ac.kr",
  "a".repeat(65) + "@hufs.ac.kr",
  "student@hufs.ac.kr.evil.com",
  "student@sub.hufs.ac.kr",
  "student@hufs.ac.kr\n",
])
  assert.equal(matches(email, value), false);

const name = new RegExp(`^(?:${SINGLE_LINE_PATTERN})$`, "v");
assert.equal(name.test("홍길동"), true);
for (const value of [
  " ",
  "   ",
  "\u200b",
  "name\u0000",
  "name\nother",
  "name\u2028other",
])
  assert.equal(name.test(value), false);
console.log(
  "Native form patterns reject malformed emails, weak passwords and invisible names.",
);
