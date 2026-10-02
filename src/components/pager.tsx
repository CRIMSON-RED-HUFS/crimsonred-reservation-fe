import { Button } from "./motion/button/base";
import type { Page } from "@/lib/types";

export function Pager({
  page,
  data,
  onPage,
  disabled = false,
}: {
  page: number;
  data: Page<unknown> | null;
  onPage: (page: number) => void;
  disabled?: boolean;
}) {
  if (!data || data.totalPages < 2) return null;
  return (
    <div className="pager">
      <Button
        variant="secondary"
        size="sm"
        type="button"
        disabled={disabled || page === 0}
        onClick={() => onPage(page - 1)}
      >
        이전
      </Button>
      <span>
        {page + 1} / {data.totalPages}
      </span>
      <Button
        variant="secondary"
        size="sm"
        type="button"
        disabled={disabled || data.last}
        onClick={() => onPage(page + 1)}
      >
        다음
      </Button>
    </div>
  );
}
