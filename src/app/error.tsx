"use client";
import { Button } from "@/components/motion/button/base";

export default function ErrorPage({
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <div className="access-card" role="alert">
      <h1>화면을 불러오지 못했습니다</h1>
      <p className="description">잠시 후 다시 시도해 주세요.</p>
      <Button onClick={retry}>다시 시도</Button>
    </div>
  );
}
