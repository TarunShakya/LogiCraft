import { Truck, User, MapPin, Gauge, Flag, Phone } from "lucide-react";
import { Card } from "@/components/ui/card";
import { StatusPill } from "./status";

function Row({ icon: Icon, label, children }) {
  return (
    <div className="grid grid-cols-1 gap-1 py-4 sm:grid-cols-[170px_1fr] sm:items-center sm:gap-4">
      <dt className="flex items-center gap-2 text-sm text-muted-foreground">
        <Icon className="h-4 w-4" aria-hidden="true" />
        {label}
      </dt>
      <dd className="text-sm">{children}</dd>
    </div>
  );
}

export default function VehicleDetails({ vehicle }) {
  if (!vehicle) return null;
  const driverName = typeof vehicle.driver === 'string' ? vehicle.driver : (vehicle.driver?.name || 'Unassigned');
const initials = driverName.split(" ").map((n) => n[0]).join("");
  return (
    <Card>
      <div className="flex items-center justify-between px-5 py-4">
        <h2 className="text-base font-semibold">Selected Vehicle Details</h2>
        <button type="button" className="text-sm font-medium text-primary hover:underline">View full details</button>
      </div>
      <div className="px-5 pb-2">
        <div className="flex items-center gap-4 rounded-xl bg-muted/50 p-4">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Truck className="h-7 w-7" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xl font-bold">{vehicle.id}</p>
            <p className="text-sm text-muted-foreground">{vehicle.plate}</p>
          </div>
          <StatusPill status={vehicle.status} />
        </div>
        <dl className="divide-y">
          <Row icon={User} label="Driver">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">{initials}</span>
              <div>
                <p className="font-medium">{vehicle.driver.name}</p>
                <p className="flex items-center gap-1 text-xs text-primary"><Phone className="h-3 w-3" aria-hidden="true" />{vehicle.driver.phone}</p>
              </div>
            </div>
          </Row>
          <Row icon={MapPin} label="Current Location">
           <p className="font-medium">{vehicle.coords ?? (vehicle.position?.[0] != null ? `${vehicle.position[0].toFixed(4)}° N, ${vehicle.position[1].toFixed(4)}° E` : 'Delhi, India')}</p>
            <p className="text-xs text-muted-foreground">{vehicle.location}</p>
          </Row>
          <Row icon={Gauge} label="Current Speed"><span className="font-medium">{vehicle.speed} km/h</span></Row>
          <Row icon={Flag} label="Next Stop">
           <p className="font-medium">{vehicle.nextStop?.name || vehicle.destination || 'Mumbai'}</p>
           <p className="text-xs text-muted-foreground">ETA: {vehicle.nextStop?.eta || '—'}</p>
          </Row>
        </dl>
      </div>
    </Card>
  );
}
