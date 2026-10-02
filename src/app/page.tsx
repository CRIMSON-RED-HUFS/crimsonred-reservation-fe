import { Suspense } from "react";
import { Board } from "@/components/board";
export default function Home() {
  return (
    <Suspense
      fallback={<div className="loading">시간표를 준비하고 있어요.</div>}
    >
      <Board />
    </Suspense>
  );
}
