import { MapPin } from "lucide-react";
import { Card } from "@/components/ui/card";
import WarehouseArt from "./WarehouseArt";

export default function WarehouseCard({ warehouse: w }) {
  const high = w.capacity >= 80;
  return (
    <Card className="flex flex-row overflow-hidden sm:flex-col">
      <div className="w-32 shrink-0 sm:h-40 sm:w-full">
        <WarehouseArt tone={w.tone} label={w.name} />
      </div>
      <div className="min-w-0 flex-1 p-4">
        <h3 className="truncate text-base font-bold">{w.name}</h3>
        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
          <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">{w.city}, {w.state}</span>
        </p>
        <div className="mt-3 flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Capacity</span>
          <span className={`font-semibold ${high ? "text-orange-600" : ""}`}>{w.capacity}%</span>
        </div>
        <div
          role="progressbar"
          aria-label={`${w.name} capacity`}
          aria-valuenow={w.capacity}
          aria-valuemin={0}
          aria-valuemax={100}
          className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted"
        >
          <div className={`h-full rounded-full ${high ? "bg-orange-500" : "bg-primary"}`} style={{ width: `${w.capacity}%` }} />
        </div>
      </div>
    </Card>
  );
}
