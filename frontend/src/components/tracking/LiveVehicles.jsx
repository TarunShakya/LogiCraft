import { ChevronRight, Truck } from "lucide-react";
import { Card } from "@/components/ui/card";
import { STATUS, StatusPill } from "./status";

export default function LiveVehicles({ vehicles, selectedId, onSelect }) {
  return (
    <Card className="flex flex-col">
      <div className="flex items-center justify-between px-5 py-4">
        <h2 className="text-base font-semibold">Live Vehicles</h2>
        <button type="button" className="text-sm font-medium text-primary hover:underline">View all</button>
      </div>
      {vehicles.length === 0 ? (
        <p className="px-5 pb-6 text-sm text-muted-foreground">No vehicles match these filters. Change the status or vehicle filter.</p>
      ) : (
        <ul className="max-h-[360px] divide-y overflow-y-auto border-t lg:max-h-[440px]">
          {vehicles.map((v) => (
            <li key={v.id}>
              <button
                type="button"
                onClick={() => onSelect(v.id)}
                aria-pressed={v.id === selectedId}
                className={`flex w-full items-center gap-3 px-5 py-3.5 text-left transition-colors hover:bg-muted/60 ${v.id === selectedId ? "bg-primary/5" : ""}`}
              >
                <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${STATUS[v.status].tile}`}>
                  <Truck className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold">{v.id}</span>
                  <span className="block truncate text-xs text-muted-foreground">{v.plate}</span>
                </span>
                <span className="flex flex-col items-end gap-1">
                  <StatusPill status={v.status} />
                  <span className="text-xs text-muted-foreground">{v.speed} km/h</span>
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
