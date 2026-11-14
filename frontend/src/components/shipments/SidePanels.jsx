import { Link } from "react-router-dom";
import { PackagePlus, MapPin, Truck, UserPlus, Clock } from "lucide-react";
import { Card } from "@/components/ui/card";
import { StatusPill } from "@/components/tracking/status";

const ACTIONS = [
  { label: "Create Shipment", sub: "New delivery request", icon: PackagePlus, tone: "bg-blue-500/10 text-blue-600", to: "/shipments" },
  { label: "Track Shipment", sub: "Track by ID", icon: MapPin, tone: "bg-blue-500/10 text-blue-600", to: "/tracking" },
  { label: "Add Vehicle", sub: "Register new vehicle", icon: Truck, tone: "bg-green-500/10 text-green-600", to: "/vehicles" },
  { label: "Add Driver", sub: "Onboard driver", icon: UserPlus, tone: "bg-purple-500/10 text-purple-600", to: "/drivers" },
];

export function QuickActions({ onCreate }) {
  return (
    <Card className="p-5">
      <h2 className="mb-4 text-base font-semibold">Quick Actions</h2>
      <div className="grid grid-cols-2 gap-3">
        {/* Create Shipment - Modal kholega, navigate nahi karega! */}
        <button type="button" onClick={onCreate} className="flex flex-col gap-2 rounded-xl border p-3.5 text-left transition-colors hover:bg-muted/50">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600"><PackagePlus className="h-4 w-4" /></span>
          <span>
            <span className="block text-sm font-semibold">Create Shipment</span>
            <span className="block text-xs text-muted-foreground">New delivery request</span>
          </span>
        </button>

        {/* Baaki 3 - Navigate karenge */}
        {ACTIONS.slice(1).map((a) => (
          <Link key={a.label} to={a.to} className="flex flex-col gap-2 rounded-xl border p-3.5 transition-colors hover:bg-muted/50">
            <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${a.tone}`}><a.icon className="h-4 w-4" aria-hidden="true" /></span>
            <span>
              <span className="block text-sm font-semibold">{a.label}</span>
              <span className="block text-xs text-muted-foreground">{a.sub}</span>
            </span>
          </Link>
        ))}
      </div>
    </Card>
  );
}

export function RecentShipments({ items }) {
  return (
    <Card>
      <div className="flex items-center justify-between px-5 py-4">
        <h2 className="text-base font-semibold">Recent Shipments</h2>
        <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="text-sm font-medium text-primary hover:underline">View all</button>
      </div>
      <ul className="divide-y border-t">
        {items.map((r) => (
          <li key={r.id} className="flex items-start gap-3 px-5 py-3.5">
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${r.status === "delayed" ? "bg-red-500/10 text-red-600" : "bg-primary/10 text-primary"}`}>
              {r.status === "delayed" ? <Clock className="h-4 w-4" aria-hidden="true" /> : <Truck className="h-4 w-4" aria-hidden="true" />}
            </span>
            <div className="min-w-0 flex-1 text-xs text-muted-foreground">
              <p className="text-sm font-semibold text-foreground">{r.id}</p>
              <p className="truncate">{r.origin} → {r.destination}</p>
              <p>ETA: {r.eta}</p>
            </div>
            <StatusPill status={r.status} />
          </li>
        ))}
      </ul>
    </Card>
  );
}
