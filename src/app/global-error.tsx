"use client";
import "./globals.css";

export default function GlobalError({
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <html lang="ko">
      <body>
        <div className="access-card" role="alert">
          <h1>화면을 불러오지 못했습니다</h1>
          <p className="description">잠시 후 다시 시도해 주세요.</p>
          <button
            type="button"
            className="h-10 rounded-full bg-primary px-5 text-sm text-primary-foreground"
            onClick={retry}
          >
            다시 시도
          </button>
        </div>
      </body>
    </html>
  );
}
