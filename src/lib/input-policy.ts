export const NAME_MAX_LENGTH = 10;
export const RESERVATION_NAME_MAX_LENGTH = 20;
export const REASON_MAX_LENGTH = 500;
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 128;
export const PASSWORD_PATTERN =
  "(?=.*[A-Za-z])(?=.*[0-9])(?=.*[^A-Za-z0-9])[\\x21-\\x7E]{8,128}";
export const PASSWORD_HINT =
  "공백 없이 8~128자, 영문·숫자·특수문자를 모두 포함해 주세요.";
export const PASSWORD_REQUIREMENTS = [
  { label: "8~128자 · 공백 없이", pattern: /^[\x21-\x7E]{8,128}$/ },
  { label: "영문·숫자 포함", pattern: /(?=.*[A-Za-z])(?=.*[0-9])/ },
  { label: "특수문자 포함", pattern: /[\x21-\x2F\x3A-\x40\x5B-\x60\x7B-\x7E]/ },
];
export const SINGLE_LINE_PATTERN =
  "(?=.*\\S)[^\\p{Cc}\\p{Cf}\\p{Cs}\\p{Zl}\\p{Zp}]+";
const EMAIL_ATOM = "[A-Za-z0-9!#$%&'*+\\/=?^_`\\{\\|\\}~\\-]+";
export const EMAIL_PATTERN = `(?=[^@]{1,64}@)${EMAIL_ATOM}(?:\\.${EMAIL_ATOM})*@[Hh][Uu][Ff][Ss]\\.[Aa][Cc]\\.[Kk][Rr]`;
