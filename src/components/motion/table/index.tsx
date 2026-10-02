"use client";
// Adapted from beui.dev/components/motion/table (MIT).
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Column<T> = {
  key: string;
  header: string;
  width: string;
  cell: (row: T) => ReactNode;
};
export function Table<T>({
  data,
  columns,
  getRowId,
  rowHeight = 64,
  emptyState,
  loading,
  caption,
  className,
}: {
  data: T[];
  columns: Column<T>[];
  getRowId: (row: T) => string;
  rowHeight?: number;
  emptyState: ReactNode;
  loading?: boolean;
  caption: string;
  className?: string;
}) {
  const minWidth = columns.reduce(
    (total, column) => total + Number.parseFloat(column.width),
    0,
  );
  return (
    <div
      className={cn(
        "w-full overflow-hidden border border-border bg-background text-sm",
        className,
      )}
    >
      <div
        className="overflow-auto"
        tabIndex={0}
        role="region"
        aria-label={caption}
      >
        <table
          className="border-collapse"
          style={{ tableLayout: "fixed", minWidth: `max(100%, ${minWidth}px)` }}
          aria-busy={loading}
        >
          <caption className="sr-only">{caption}</caption>
          <colgroup>
            {columns.map((column) => (
              <col key={column.key} style={{ width: column.width }} />
            ))}
            <col />
          </colgroup>
          <thead>
            <tr style={{ height: rowHeight }}>
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  className="sticky top-0 z-10 border-border border-b bg-muted p-0 font-medium text-muted-foreground"
                >
                  <div className="relative flex h-full items-center px-4 text-left">
                    {column.header}
                  </div>
                </th>
              ))}
              <th
                aria-hidden="true"
                className="border-border border-b bg-muted"
              />
            </tr>
          </thead>
          <tbody>
            {loading && data.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + 1}
                  className="p-10 text-center text-muted-foreground"
                  role="status"
                >
                  불러오는 중…
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + 1}
                  className="p-10 text-center text-muted-foreground"
                >
                  {emptyState}
                </td>
              </tr>
            ) : (
              data.map((row) => (
                <tr
                  key={getRowId(row)}
                  style={{ height: rowHeight }}
                  className="border-border/60 border-b transition-colors hover:bg-muted/50"
                >
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className="truncate px-4 text-left text-foreground"
                    >
                      {column.cell(row)}
                    </td>
                  ))}
                  <td aria-hidden="true" />
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
