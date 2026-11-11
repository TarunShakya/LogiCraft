import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { Card } from "@/components/ui/card";

export default function StockMovement({ items }) {
  return (
    <Card>
      <div className="flex items-center justify-between px-5 py-4">
        <h2 className="text-base font-semibold">Recent Stock Movement</h2>
        <button type="button" className="text-sm font-medium text-primary hover:underline">View all</button>
      </div>
      <ul className="divide-y border-t">
        {items.map((m) => {
          const inward = m.type === "inward";
          const Icon = inward ? ArrowDownLeft : ArrowUpRight;
          return (
            <li key={m.id} className="flex items-center gap-3 px-5 py-3.5">
              <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${inward ? "bg-green-500/10 text-green-600" : "bg-orange-500/10 text-orange-600"}`}>
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{m.warehouse}</p>
                <p className="text-xs text-muted-foreground">
                  <span className={inward ? "text-green-600" : "text-orange-600"}>{inward ? "Inward" : "Outward"}</span> · {m.units} units
                </p>
              </div>
              <span className="shrink-0 text-xs text-muted-foreground">{m.time}</span>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
