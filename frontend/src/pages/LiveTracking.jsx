import { useMemo, useState } from "react";
import { MapPin, Calendar, ChevronDown } from "lucide-react";
import { vehicles, shipments, activity } from "@/data/liveTracking";
import FleetMap from "@/components/tracking/FleetMap";
import LiveVehicles from "@/components/tracking/LiveVehicles";
import ActiveShipments from "@/components/tracking/ActiveShipments";
import VehicleDetails from "@/components/tracking/VehicleDetails";
import RecentActivity from "@/components/tracking/RecentActivity";

const filterClass =
  "h-11 w-full appearance-none rounded-lg border bg-card pl-3.5 pr-9 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring";

function Select({ label, value, onChange, children }) {
  return (
    <div className="relative">
      <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className={filterClass}>
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-3.5 h-4 w-4 text-muted-foreground" aria-hidden="true" />
    </div>
  );
}

export default function LiveTracking() {
  const [vehicleFilter, setVehicleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedId, setSelectedId] = useState("TRK-003");

  const filtered = useMemo(
    () => vehicles.filter((v) => (vehicleFilter === "all" || v.id === vehicleFilter) && (statusFilter === "all" || v.status === statusFilter)),
    [vehicleFilter, statusFilter]
  );
  const selected = vehicles.find((v) => v.id === selectedId) ?? filtered[0];

  return (
    <div className="space-y-5 p-4 sm:p-6">
      {/* Title + filters */}
      <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <MapPin className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-2xl font-bold leading-tight sm:text-3xl">Live Tracking</h1>
            <p className="mt-1 text-sm text-muted-foreground">Track your vehicles, shipments and deliveries in real-time.</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-[minmax(220px,1fr)_160px_160px] xl:w-[640px]">
          <button type="button" className="col-span-2 flex h-11 items-center gap-2.5 rounded-lg border bg-card px-3.5 text-left text-sm sm:col-span-1">
            <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="flex-1 truncate">Apr 28, 2025 – May 4, 2025</span>
            <ChevronDown className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          </button>
          <Select label="Filter by vehicle" value={vehicleFilter} onChange={setVehicleFilter}>
            <option value="all">All Vehicles</option>
            {vehicles.map((v) => <option key={v.id} value={v.id}>{v.id}</option>)}
          </Select>
          <Select label="Filter by status" value={statusFilter} onChange={setStatusFilter}>
            <option value="all">All Statuses</option>
            <option value="onroute">On Route</option>
            <option value="idle">Idle</option>
            <option value="maintenance">Maintenance</option>
            <option value="delayed">Delayed</option>
          </Select>
        </div>
      </div>

      {/* Map + live vehicles */}
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
        <FleetMap vehicles={filtered} selected={selected} onSelect={setSelectedId} />
        <LiveVehicles vehicles={filtered} selectedId={selected?.id} onSelect={setSelectedId} />
      </div>

      {/* Shipments + details */}
      <div className="grid gap-5 xl:grid-cols-2">
        <ActiveShipments shipments={shipments} />
        <VehicleDetails vehicle={selected} />
      </div>

      <RecentActivity items={activity} />
    </div>
  );
}
