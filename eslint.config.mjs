import { defineConfig, globalIgnores } from "eslint/config";
import next from "eslint-config-next/core-web-vitals";
import ts from "eslint-config-next/typescript";
export default defineConfig([
  ...next,
  ...ts,
  { rules: { "one-var": ["error", "never"] } },
  globalIgnores([".next/**", "next-env.d.ts"]),
]);
