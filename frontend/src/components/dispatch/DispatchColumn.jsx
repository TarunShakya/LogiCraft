import { MoreVertical } from "lucide-react";
import DispatchCard from "./DispatchCard";

export default function DispatchColumn({ title, items, onMove, className = "" }) {
  return (
    <section aria-label={title} className={`rounded-xl border bg-muted/40 p-3 ${className}`}>
      <header className="mb-3 flex items-center justify-between px-1">
        <h2 className="text-sm font-semibold">
          {title} <span className="text-muted-foreground">({items.length})</span>
        </h2>
        <button type="button" aria-label={`${title} column options`} className="rounded-md p-1 text-muted-foreground hover:bg-muted">
          <MoreVertical className="h-4 w-4" />
        </button>
      </header>
      {items.length === 0 ? (
        <p className="px-1 py-6 text-center text-xs text-muted-foreground">No shipments here.</p>
      ) : (
        <ul className="space-y-3 lg:max-h-[calc(100vh-300px)] lg:overflow-y-auto lg:pr-1">
          {items.map((it) => (
            <li key={it.id}><DispatchCard item={it} onMove={onMove} /></li>
          ))}
        </ul>
      )}
    </section>
  );
}
