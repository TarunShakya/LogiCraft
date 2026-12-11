import { useMemo, useState, useEffect } from "react";
import { MapPin, Calendar, ChevronDown } from "lucide-react";
import { io } from "socket.io-client";
import api from "@/api/api";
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

// 🔥 Socket helper - Backend se aaye shipment ko tumhare UI wale format me badlo
const mapShipment = (s) => ({
  id: s.trackingId || s._id?.slice(-6),
  _id: s._id,
  origin: typeof s.origin === "object" ? s.origin?.city : s.origin,
  destination: typeof s.destination === "object" ? s.destination?.city : s.destination,
  status: s.status || "pending",
  createdAt: s.createdAt || s.updatedAt,
  vehicleId: s.vehicle || s.assignedVehicle,
  eta: s.estimatedDelivery ? new Date(s.estimatedDelivery).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "—",
});

export default function LiveTracking() {
  const [vehicleFilter, setVehicleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedId, setSelectedId] = useState(null);
  const [vehicles, setVehicles] = useState([]);
  const [shipments, setShipments] = useState([]);
  const [activity, setActivity] = useState([]);
  const [dateRange, setDateRange] = useState("all");
  const [showPicker, setShowPicker] = useState(false);
  const [allShipments, setAllShipments] = useState([]);
  const [connected, setConnected] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  useEffect(() => {
    const load = async () => {
      let vList = [];
      let sList = [];
      try {
        const vRes = await api.get("/vehicles");
        console.log("LIVE VEHICLES API:", vRes.data);
        vList = vRes.data.data?.vehicles || vRes.data.data || [];
      } catch (e) { console.log("Vehicles fail", e.message); }
      try {
        const sRes = await api.get("/shipments");
        console.log("LIVE SHIPMENTS API:", sRes.data);
        sList = sRes.data.data?.shipments || sRes.data.data || [];
      } catch (e) { console.log("Shipments fail", e.message); }

      const mappedShipments = (Array.isArray(sList) ? sList : []).map((s) => ({
        id: s.trackingId || s._id?.slice(-6),
        _id: s._id,
        origin: typeof s.origin === "object" ? s.origin?.city : s.origin,
        destination: typeof s.destination === "object" ? s.destination?.city : s.destination,
        status: s.status || "pending",
        createdAt: s.createdAt || s.updatedAt,
        vehicleId: s.vehicle || s.assignedVehicle,
        eta: s.estimatedDelivery ? new Date(s.estimatedDelivery).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "—",
      }));
      setShipments(mappedShipments);
      setAllShipments(mappedShipments);

      const mappedActivity = mappedShipments.slice(0, 5).map((s) => ({
        id: s._id,
        icon: s.status === 'delivered' ? 'delivered' : s.status === 'in_transit' || s.status === 'assigned' ? 'waypoint' : s.status === 'cancelled' ? 'alert' : 'waypoint',
        tone: s.status === 'delivered' ? 'green' : s.status === 'in_transit' || s.status === 'assigned' ? 'blue' : s.status === 'cancelled' ? 'red' : 'orange',
        ref: s.id,
        title: `Shipment ${s.status}`,
        detail: `${s.origin} → ${s.destination}`,
        time: "Just now",
      }));
      setActivity(mappedActivity);

      const mappedVehicles = (Array.isArray(vList) ? vList : []).map((v, i) => {
        const myShipment = mappedShipments.find((s) => s.vehicleId === v._id) || mappedShipments[0];
        const destCity = myShipment?.destination || "—";
        const originCity = myShipment?.origin || v.location?.city || "Delhi";
        return {
          id: v.vehicleNumber || v._id?.slice(-6) || `TRK-00${i + 1}`,
          _id: v._id,
          plate: v.vehicleNumber || `TRK-00${i + 1}`,
          vehicleNumber: v.vehicleNumber,
          type: v.type || "truck",
          status: v.status === "available" || v.status === "active" ? "onroute" : v.status === "maintenance" ? "maintenance" : v.status === "idle" ? "idle" : "onroute",
          driver: {
            name: v.currentDriver?.name || v.driverName || (typeof v.driver === "string" ? v.driver : "") || "Unassigned",
            phone: v.currentDriver?.phone || v.driverPhone || "9876543210",
          },
          coords: v.location?.city || originCity,
          location: v.location?.city || originCity,
          position: v.location?.coordinates ? [v.location.coordinates[1], v.location.coordinates[0]] : [28.6139 + i * 0.05, 77.209 + i * 0.05],
          speed: v.speed || 45 + i * 5,
          fuel: 70 - i * 5,
          nextStop: myShipment ? { name: destCity, eta: myShipment.eta || "On the way" } : { name: "No active shipment", eta: "—" },
          destination: destCity,
          origin: originCity,
        };
      });
      setVehicles(mappedVehicles);
      if (mappedVehicles.length > 0) setSelectedId(mappedVehicles[0].id);
    };
    load();
  }, []);

  // 🔥 SOCKET - Sirf ye naya hai - UI same hai!
  useEffect(() => {
    const socket = io("http://localhost:5000");
    socket.on("connect", () => setConnected(true));
    socket.on("disconnect", () => setConnected(false));

    // Naya shipment - Upar add karo - Bina reload!
    socket.on("shipment:created", (newShipment) => {
      const mapped = mapShipment(newShipment);
      setAllShipments(prev => [mapped, ...prev]);
      setShipments(prev => [mapped, ...prev]);
      setLastUpdated(new Date());
    });

    // Status change - List me update karo - Bina reload!
    socket.on("shipment:update", (updated) => {
      const mapped = mapShipment(updated);
      setAllShipments(prev => prev.map(s => s._id === mapped._id ? { ...s, ...mapped } : s));
      setShipments(prev => prev.map(s => s._id === mapped._id ? { ...s, ...mapped } : s));
      setLastUpdated(new Date());
      // Activity me bhi upar add karo
      setActivity(prev => [{
        id: mapped._id,
        icon: mapped.status === 'delivered' ? 'delivered' : mapped.status === 'in_transit' || mapped.status === 'assigned' ? 'waypoint' : mapped.status === 'cancelled' ? 'alert' : 'waypoint',
        tone: mapped.status === 'delivered' ? 'green' : mapped.status === 'in_transit' || mapped.status === 'assigned' ? 'blue' : mapped.status === 'cancelled' ? 'red' : 'orange',
        ref: mapped.id,
        title: `Shipment ${mapped.status}`,
        detail: `${mapped.origin} → ${mapped.destination}`,
        time: "Just now",
      }, ...prev].slice(0, 5));
    });

    return () => socket.disconnect();
  }, []);

  useEffect(() => {
    if (allShipments.length === 0) return;
    if (dateRange === "all") {
      setShipments(allShipments);
      return;
    }
    const days = parseInt(dateRange);
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    const filtered = allShipments.filter((s) => {
      if (!s.createdAt) return true;
      return new Date(s.createdAt) >= cutoff;
    });
    setShipments(filtered);
  }, [dateRange, allShipments]);

  const filtered = useMemo(
    () => vehicles.filter((v) => (vehicleFilter === "all" || v.id === vehicleFilter) && (statusFilter === "all" || v.status === statusFilter)),
    [vehicleFilter, statusFilter]
  );
  const selected = vehicles.find((v) => v.id === selectedId) ?? filtered[0];

  return (
    <div className="space-y-5 p-4 sm:p-6">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <MapPin className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-2xl font-bold leading-tight sm:text-3xl">Live Tracking</h1>
            <p className="mt-1 text-sm text-muted-foreground">Track your vehicles, shipments and deliveries in real-time. {connected ? "🟢 LIVE Connected" : "🔴 Connecting..."} • Last Updated: {lastUpdated.toLocaleTimeString("en-IN")}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-[minmax(220px,1fr)_160px_160px] xl:w-">
         <div className="relative col-span-2 sm:col-span-1">
  <button type="button" onClick={() => setShowPicker(!showPicker)} className="flex h-11 w-full items-center gap-2.5 rounded-lg border bg-card px-3.5 text-left text-sm">
    <Calendar className="h-4 w-4 shrink-0" />
    <span className="flex-1 truncate">
      {dateRange === "7" ? "Last 7 days" : dateRange === "30" ? "Last 30 days" : dateRange === "90" ? "Last 90 days" : "All Time"} - Live
    </span>
    <ChevronDown className="h-4 w-4 text-muted-foreground" />
  </button>
  {showPicker && (
    <div className="absolute left-0 top-full z-20 mt-2 w-full rounded-lg border bg-card p-2 shadow-lg">
      {[
        { label: "All Time", value: "all" },
        { label: "Last 7 days", value: "7" },
        { label: "Last 30 days", value: "30" },
        { label: "Last 90 days", value: "90" },
      ].map((opt) => (
        <div key={opt.value} onClick={() => { setDateRange(opt.value); setShowPicker(false); }} className={`cursor-pointer rounded-lg px-3 py-2 text-sm hover:bg-muted ${dateRange === opt.value ? "bg-primary/10 font-medium text-primary" : ""}`}>
          {opt.label}
        </div>
      ))}
    </div>
  )}
</div>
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

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
        <FleetMap vehicles={filtered} selected={selected} onSelect={setSelectedId} />
        <LiveVehicles vehicles={filtered} selectedId={selected?.id} onSelect={setSelectedId} />
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <ActiveShipments shipments={shipments} />
        <VehicleDetails vehicle={selected} />
      </div>

      <RecentActivity items={activity} />
    </div>
  );
}