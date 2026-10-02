import type { Metadata } from "next";
import { connection } from "next/server";
import { SessionProvider } from "@/components/session";
import { Shell } from "@/components/shell";
import "./globals.css";
export const metadata: Metadata = {
  title: "CRIMSON RED | 동아리방 예약",
  description: "한국외국어대학교 크림슨레드 밴드부의 동아리방 예약 공간",
};
export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await connection();
  return (
    <html lang="ko">
      <body>
        <SessionProvider>
          <Shell>{children}</Shell>
        </SessionProvider>
      </body>
    </html>
  );
}
