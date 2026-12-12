import { useMemo, useState, useEffect } from "react";
import { Plus, Calendar, ChevronDown, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { initialItems as mockItems } from "@/data/dispatch";
import FilterSelect from "@/components/shipments/FilterSelect";
import DispatchColumn from "@/components/dispatch/DispatchColumn";
import api from "@/api/api";
import { useAuth } from "../context/AuthContext";

const COLUMNS = [
  { key: "pending", title: "Pending" },
  { key: "progress", title: "In Progress" },
  { key: "completed", title: "Completed" },
];

export default function DispatchBoard() {
  const { user } = useAuth();
  const canAssign = user?.role === 'admin' || user?.role === 'dispatcher';

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [region, setRegion] = useState("all");
  const [tab, setTab] = useState("pending");

  // ✅ Assign Modal ke liye
  const [showAssign, setShowAssign] = useState(false);
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [assignShipmentId, setAssignShipmentId] = useState("");
  const [assignVehicleId, setAssignVehicleId] = useState("");
  const [assignDriverId, setAssignDriverId] = useState("");
  const [assignLoading, setAssignLoading] = useState(false);

  const fetchShipments = async () => {
    try {
      const res = await api.get("/shipments");
      const rawData = res.data.data?.shipments || res.data.data || res.data.shipments || res.data || [];
      const dataArray = Array.isArray(rawData) ? rawData : [];
      const mapped = dataArray.map((s) => {
        let stage = "pending";
        const backendStatus = (s.status || "").toLowerCase();
        if (backendStatus === "pending") stage = "pending";
        else if (["assigned", "in_transit", "on_trip", "onroute", "intransit", "progress"].includes(backendStatus)) stage = "progress";
        else if (["delivered", "completed"].includes(backendStatus)) stage = "completed";
        const originCity = typeof s.origin === "object" ? s.origin?.city : s.origin;
        const destCity = typeof s.destination === "object" ? s.destination?.city : s.destination;
        return {
          ...s,
          id: s._id || s.id,
          stage,
          backendStatus,
          region: s.destination?.state || s.destination?.city || s.origin?.city || "North",
          title: `${originCity || "—"} → ${destCity || "—"}`,
          tag: stage === "completed" ? "completed" : "ontime",
        };
      });
      setItems(mapped.length > 0 ? mapped : mockItems);
    } catch (err) {
      console.error("Dispatch fetch fail - mock dikhega", err);
      setItems(mockItems);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchShipments(); }, []);

  const openAssign = async () => {
    setShowAssign(true);
    try {
      const vRes = await api.get("/vehicles");
      const vList = vRes.data.data?.vehicles || vRes.data.data || [];
      setVehicles(Array.isArray(vList) ? vList.filter(v => v.status === "available") : []);
    } catch (e) { setVehicles([]); }
    try {
      const dRes = await api.get("/drivers");
      const dList = dRes.data.data?.drivers || dRes.data.data || [];
      setDrivers(Array.isArray(dList) ? dList : []);
    } catch (e) { setDrivers([]); }
    const firstPending = items.find(i => i.stage === "pending");
    if (firstPending) setAssignShipmentId(firstPending.id);
  };

  const doAssign = async () => {
    if (!assignShipmentId || !assignVehicleId || !assignDriverId) {
      alert("Shipment, Vehicle aur Driver - teeno chuno!");
      return;
    }
    setAssignLoading(true);
    try {
      await api.put(`/shipments/${assignShipmentId}/assign`, { vehicleId: assignVehicleId, driverId: assignDriverId });
      alert("Assigned! ✅");
      setShowAssign(false);
      setAssignVehicleId(""); setAssignDriverId("");
      await fetchShipments();
    } catch (e) {
      alert(e.response?.data?.message || "Assign fail!");
    }
    setAssignLoading(false);
  };

  const regions = [...new Set(items.map((i) => i.region))].sort();
  const visible = useMemo(() => items.filter((i) => region === "all" || i.region === region), [items, region]);
  const byStage = (key) => visible.filter((i) => i.stage === key);

  // ✅ FIX: Sahi Flow - pending → assigned → in_transit → delivered
  const move = async (id) => {
    const item = items.find(i => i.id === id);
    if (!item) return;
    const status = (item.backendStatus || item.status || "pending").toLowerCase();
    let nextStatus = "";
    if (status === "pending") nextStatus = "assigned"; // Pending wale ko pehle Assigned karo - Vehicle ke bina Assigned nahi hoga!
    else if (status === "assigned") nextStatus = "in_transit";
    else if (status === "in_transit") nextStatus = "delivered";
    else return;

    // Agar pending hai toh pehle Assign Modal kholo - Seedha in_transit mat karo!
    if (status === "pending") {
      setAssignShipmentId(id);
      openAssign();
      return;
    }

    try {
      await api.put(`/shipments/${id}/status`, { status: nextStatus });
      await fetchShipments();
    } catch (err) {
      alert(err.response?.data?.message || "Status update failed!");
    }
  };

  if (loading) return <div className="p-6 text-center">Loading dispatch board...</div>;

  return (
    <div className="space-y-5 p-4 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold leading-tight sm:text-3xl">Dispatch Board</h1>
          <p className="mt-1 text-sm text-muted-foreground">Assign shipments and follow them from pending to completed.</p>
        </div>
        {canAssign && <Button type="button" onClick={openAssign} className="h-11 w-full gap-2 rounded-lg sm:w-auto"><Plus className="h-4 w-4" aria-hidden="true" />Assign Shipment</Button>}
      </div>

      <div className="grid grid-cols-2 items-end gap-3 sm:max-w-">
        <FilterSelect label="Region" value={region} onChange={setRegion}>
          <option value="all">All Regions</option>
          {regions.map((r) => <option key={r}>{r}</option>)}
        </FilterSelect>
        <div>
          <span className="mb-1 block text-xs text-muted-foreground">Date range</span>
          <button type="button" className="flex h-10 w-full items-center gap-2 rounded-lg border bg-card px-3 text-sm">
            <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="flex-1 truncate text-left">Apr 28 – May 4, 2025</span>
            <ChevronDown className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div role="tablist" aria-label="Dispatch stages" className="grid grid-cols-3 gap-1 rounded-xl border bg-muted/40 p-1 lg:hidden">
        {COLUMNS.map((c) => (
          <button key={c.key} type="button" role="tab" aria-selected={tab === c.key} onClick={() => setTab(c.key)} className={`rounded-lg px-2 py-2 text-xs font-semibold sm:text-sm ${tab === c.key ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"}`}>
            {c.title} ({byStage(c.key).length})
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {COLUMNS.map((c) => (
          <DispatchColumn key={c.key} title={c.title} items={byStage(c.key)} onMove={move} className={`${tab === c.key ? "block" : "hidden"} lg:block`} />
        ))}
      </div>

      {/* ✅ Assign Modal - Naya hai, UI same hai! */}
      {showAssign && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setShowAssign(false)}>
          <div className="bg-white dark:bg-[#1E293B] rounded-xl w-full max-w-md p-5 space-y-4" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-bold">Assign Shipment</h2>
              <button onClick={() => setShowAssign(false)}><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-3">
              <div><label className="text-xs text-muted-foreground">Shipment</label><select value={assignShipmentId} onChange={e => setAssignShipmentId(e.target.value)} className="w-full h-11 border rounded-lg px-3 text-sm"><option value="">Select Shipment</option>{items.filter(i => i.stage === "pending").map(s => <option key={s.id} value={s.id}>{s.title} - {String(s.id).slice(-6)}</option>)}</select></div>
              <div><label className="text-xs text-muted-foreground">Vehicle (Available Only)</label><select value={assignVehicleId} onChange={e => setAssignVehicleId(e.target.value)} className="w-full h-11 border rounded-lg px-3 text-sm"><option value="">Select Vehicle</option>{vehicles.map(v => <option key={v._id} value={v._id}>{v.vehicleNumber} - {v.type}</option>)}</select>{vehicles.length === 0 && <p className="text-xs text-red-500 mt-1">Koi available vehicle nahi hai! Vehicles page pe jao.</p>}</div>
              <div><label className="text-xs text-muted-foreground">Driver</label><select value={assignDriverId} onChange={e => setAssignDriverId(e.target.value)} className="w-full h-11 border rounded-lg px-3 text-sm"><option value="">Select Driver</option>{drivers.map(d => <option key={d._id} value={d._id}>{d.name} - {d.email}</option>)}</select></div>
            </div>
            <Button onClick={doAssign} disabled={assignLoading} className="w-full h-11">{assignLoading ? "Assigning..." : "Assign Now"}</Button>
          </div>
        </div>
      )}
    </div>
  );
}