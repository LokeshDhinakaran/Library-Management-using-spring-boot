interface PaginationBarProps {
  page: number;
  totalPages: number;
  totalElements: number;
  size: number;
  onPageChange: (nextPage: number) => void;
  onSizeChange?: (nextSize: number) => void;
}

export function PaginationBar({
  page,
  totalPages,
  totalElements,
  size,
  onPageChange,
  onSizeChange,
}: PaginationBarProps) {
  const safeTotalPages = Math.max(totalPages, 1);

  return (
    <div className="mt-6 pt-4 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--ink-muted)]">
      <div className="font-mono-code">
        Page {page + 1} of {safeTotalPages} · {totalElements} total
      </div>

      <div className="flex items-center gap-3">
        {onSizeChange && (
          <label className="inline-flex items-center gap-2">
            <span>Rows</span>
            <select
              value={size}
              onChange={(e) => onSizeChange(Number(e.target.value))}
              className="editorial-input !w-auto !py-1 !px-2 text-xs font-mono-code"
            >
              {[5, 10, 20, 50].map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
        )}

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            className="btn-outline !py-1 !px-3 text-xs"
            disabled={page <= 0}
            onClick={() => onPageChange(page - 1)}
          >
            Previous
          </button>
          <button
            type="button"
            className="btn-outline !py-1 !px-3 text-xs"
            disabled={page + 1 >= totalPages}
            onClick={() => onPageChange(page + 1)}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
