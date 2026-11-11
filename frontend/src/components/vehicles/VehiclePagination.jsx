export default function VehiclePagination({ page, pageSize, total, onPage }) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  const btn = "flex h-8 min-w-8 items-center justify-center rounded-md border px-3 text-sm hover:bg-muted disabled:opacity-40 disabled:hover:bg-transparent";

  return (
    <div className="flex flex-col gap-3 text-sm sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs text-muted-foreground">Showing {from}–{to} of {total} vehicles</p>
      <nav aria-label="Pagination" className="flex items-center gap-1">
        <button type="button" className={btn} disabled={page === 1} onClick={() => onPage(page - 1)}>Previous</button>
        {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
          <button
            key={p}
            type="button"
            aria-current={p === page ? "page" : undefined}
            className={`${btn} ${p === page ? "border-primary bg-primary text-primary-foreground hover:bg-primary" : ""}`}
            onClick={() => onPage(p)}
          >
            {p}
          </button>
        ))}
        <button type="button" className={btn} disabled={page === pages} onClick={() => onPage(page + 1)}>Next</button>
      </nav>
    </div>
  );
}
