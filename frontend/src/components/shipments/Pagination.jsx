import { ChevronLeft, ChevronRight } from "lucide-react";
import FilterSelect from "./FilterSelect";

function pageList(page, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  if (page <= 4) return [1, 2, 3, 4, 5, "…", total];
  if (page >= total - 3) return [1, "…", total - 4, total - 3, total - 2, total - 1, total];
  return [1, "…", page - 1, page, page + 1, "…", total];
}

export default function Pagination({ page, pageSize, total, onPage, onPageSize }) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  const btn = "flex h-8 min-w-8 items-center justify-center rounded-md border px-2 text-sm hover:bg-muted disabled:opacity-40 disabled:hover:bg-transparent";

  return (
    <div className="flex flex-col gap-3 border-t px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs text-muted-foreground">Showing {from} to {to} of {total} shipments</p>
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>Rows per page</span>
          <FilterSelect label="" value={String(pageSize)} onChange={(v) => onPageSize(Number(v))} className="w-20 [&>span:first-child]:hidden">
            {[10, 20, 50].map((n) => <option key={n} value={n}>{n}</option>)}
          </FilterSelect>
        </div>
        <nav aria-label="Pagination" className="flex items-center gap-1">
          <button type="button" aria-label="Previous page" className={btn} disabled={page === 1} onClick={() => onPage(page - 1)}><ChevronLeft className="h-4 w-4" /></button>
          {pageList(page, pages).map((p, i) =>
            p === "…" ? (
              <span key={`e${i}`} className="px-1 text-muted-foreground">…</span>
            ) : (
              <button
                key={p}
                type="button"
                aria-current={p === page ? "page" : undefined}
                className={`${btn} ${p === page ? "border-primary bg-primary text-primary-foreground hover:bg-primary" : ""}`}
                onClick={() => onPage(p)}
              >
                {p}
              </button>
            )
          )}
          <button type="button" aria-label="Next page" className={btn} disabled={page === pages} onClick={() => onPage(page + 1)}><ChevronRight className="h-4 w-4" /></button>
        </nav>
      </div>
    </div>
  );
}
