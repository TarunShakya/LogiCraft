import { Truck, User, MapPin, MoreVertical, ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { StatusPill } from "@/components/tracking/status";
import VehicleArt from "./VehicleArt";

function Line({ icon: Icon, children, muted }) {
  return (
    <p className={`flex items-center gap-2 truncate text-xs ${muted ? "text-muted-foreground" : "text-foreground/80"}`}>
      <Icon className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
      <span className="truncate">{children}</span>
    </p>
  );
}

export default function VehicleCard({ vehicle: v, onView }) {
  return (
    <Card className="relative flex flex-row gap-3 p-3 sm:flex-col sm:gap-0 sm:p-4">
      <div className="absolute right-2.5 top-2.5 z-10 flex items-center gap-1">
        <StatusPill status={v.status} />
        <button type="button" aria-label={`More actions for ${v.id}`} className="hidden rounded-md p-1 text-muted-foreground hover:bg-muted sm:block">
          <MoreVertical className="h-4 w-4" />
        </button>
      </div>

      <div className="h-20 w-28 shrink-0 self-center rounded-lg bg-muted/40 p-1 sm:h-36 sm:w-full sm:self-auto sm:bg-transparent sm:p-0">
        <VehicleArt type={v.type} color={v.color} label={`${v.type} ${v.id}`} />
      </div>

      <div className="min-w-0 flex-1 pt-8 sm:pt-3">
        <h3 className="text-base font-bold leading-tight">{v.id}</h3>
        <p className="mb-2 text-xs text-muted-foreground">{v.plate}</p>
        <div className="space-y-1.5">
          <Line icon={Truck} muted>{v.type}</Line>
          <Line icon={User} muted>Driver: {v.driver ?? "Not Assigned"}</Line>
          <Line icon={MapPin}>{v.to ? `${v.from} → ${v.to}` : v.from}</Line>
        </div>
        <button
          type="button"
          onClick={() => onView?.(v)}
          className="mt-3 flex w-full items-center justify-between rounded-lg border px-3 py-2 text-xs font-medium text-primary hover:bg-primary/5"
        >
          View Details
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </Card>
  );
}
