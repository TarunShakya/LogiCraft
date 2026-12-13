import { useMemo, useState, useEffect } from "react";
import { Truck, Plus, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import FilterSelect from "@/components/shipments/FilterSelect";
import VehicleStats from "@/components/vehicles/VehicleStats";
import VehicleCard from "@/components/vehicles/VehicleCard";
import VehiclePagination from "@/components/vehicles/VehiclePagination";
import api from "@/api/api";
import { useAuth } from "../context/AuthContext";
import { useGlobalSearch } from "@/context/SearchContext";

const PAGE_SIZE = 12;
const STATUSES = [["onroute", "On Route"], ["idle", "Idle"], ["maintenance", "Maintenance"], ["outofservice", "Out of Service"]];
const hideLabel = "[&>span:first-child]:sr-only";

export default function Vehicles() {
  const { user } = useAuth();
  const { globalQuery } = useGlobalSearch();
  const canManage = user?.role === 'admin';

  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [type, setType] = useState("all");
  const [status, setStatus] = useState("all");
  const [location, setLocation] = useState("all");
  const [page, setPage] = useState(1);

  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ vehicleNumber: "", type: "Truck", capacity: "", fuelType: "Diesel", locationCity: "" });
  const [adding, setAdding] = useState(false);

  const fetchVehicles = async () => {
    try {
      const res = await api.get("/vehicles");
      const rawData = res.data.data?.vehicles || res.data.data || res.data.vehicles || res.data || [];
      const dataArray = Array.isArray(rawData) ? rawData : [];
      const mapped = dataArray.map((v) => ({
        ...v,
        id: v.vehicleNumber || v.plate || v._id?.slice(-6) || v.id,
        plate: v.vehicleNumber || v.plate || v.id,
        type: v.type || v.vehicleType || "Truck",
        status: (v.status || "idle").toLowerCase().replace(/\s+/g, ""),
        from: typeof v.location === 'object' ? (v.location.city || "Delhi") : (v.currentLocation || v.from || "Delhi"),
        driver: v.driver?.name || v.driverName || v.driver || "",
      }));
      setVehicles(mapped);
    } catch (err) {
      console.error("Vehicles fetch fail", err);
      setVehicles([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchVehicles(); }, []);

  // ✅ REAL STATS - Vehicles se calculate, Mock nahi!
  const vehicleStats = useMemo(() => {
    const total = vehicles.length;
    const available = vehicles.filter(v => v.status === "available" || v.status === "idle" || v.status === "onroute").length;
    const maintenance = vehicles.filter(v => v.status === "maintenance").length;
    const out = vehicles.filter(v => v.status === "outofservice" || v.status === "inactive").length;
    return [
      { key: "total", label: "Total Vehicles", value: total, tone: "blue", delta: "", note: "Real fleet" },
      { key: "available", label: "Available", value: available, tone: "green", delta: "", note: "Ready to go" },
      { key: "maintenance", label: "In Maintenance", value: maintenance, tone: "orange", delta: "", note: "In workshop" },
      { key: "out", label: "Out of Service", value: out, tone: "red", delta: "", note: "Not available" },
    ];
  }, [vehicles]);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.vehicleNumber) return alert("Vehicle Number required!");
    setAdding(true);
    try {
      await api.post("/vehicles", {
        vehicleNumber: form.vehicleNumber,
        type: form.type,
        capacity: Number(form.capacity) || 1000,
        fuelType: form.fuelType,
        status: "available",
        location: { city: form.locationCity || "Delhi" },
      });
      alert("Vehicle added! ✅");
      setShowAdd(false);
      setForm({ vehicleNumber: "", type: "Truck", capacity: "", fuelType: "Diesel", locationCity: "" });
      fetchVehicles();
    } catch (err) {
      alert(err.response?.data?.message || "Add failed!");
    } finally { setAdding(false); }
  };

  const unique = (key) => [...new Set(vehicles.map((v) => v[key]))].sort();

  const filtered = useMemo(() => {
    const q = (globalQuery || query).trim().toLowerCase();
    return vehicles.filter(
      (v) =>
        (type === "all" || v.type === type) &&
        (status === "all" || v.status === status) &&
        (location === "all" || v.from === location) &&
        (!q || [v.id, v.plate, v.type, v.driver ?? ""].some((x) => x.toLowerCase().includes(q)))
    );
  }, [vehicles, query, globalQuery, type, status, location]);

  const rows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const reset = (setter) => (v) => { setter(v); setPage(1); };
  const clear = () => { setQuery(""); setType("all"); setStatus("all"); setLocation("all"); setPage(1); };

  if (loading) return <div className="p-6 text-center">Loading vehicles...</div>;

  return (
    <div className="space-y-5 p-4 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground sm:flex">
            <Truck className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-2xl font-bold leading-tight sm:text-3xl">Vehicles</h1>
            <p className="mt-1 text-sm text-muted-foreground">Manage your fleet, track availability and maintenance status.</p>
          </div>
        </div>
        {canManage && <Button type="button" onClick={() => setShowAdd(true)} className="h-11 w-full gap-2 rounded-lg sm:w-auto"><Plus className="h-4 w-4" aria-hidden="true" />Add Vehicle</Button>}
      </div>

      <VehicleStats stats={vehicleStats} />

      <Card className="grid grid-cols-2 items-center gap-3 p-4 md:grid-cols-3 xl:grid-cols-[minmax(200px,1.6fr)_repeat(3,minmax(0,1fr))_auto]">
        <div className="relative col-span-2 md:col-span-3 xl:col-span-1">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" aria-hidden="true" />
          <Input aria-label="Search vehicles" value={query} onChange={(e) => reset(setQuery)(e.target.value)} placeholder="Search by registration number, model, driver..." className="h-10 pl-9" />
        </div>
        <FilterSelect label="Vehicle type" className={hideLabel} value={type} onChange={reset(setType)}>
          <option value="all">All Vehicle Types</option>
          {unique("type").map((t) => <option key={t}>{t}</option>)}
        </FilterSelect>
        <FilterSelect label="Status" className={hideLabel} value={status} onChange={reset(setStatus)}>
          <option value="all">All Statuses</option>
          {STATUSES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </FilterSelect>
        <FilterSelect label="Location" className={`col-span-2 md:col-span-1 ${hideLabel}`} value={location} onChange={reset(setLocation)}>
          <option value="all">All Locations</option>
          {unique("from").map((c) => <option key={c}>{c}</option>)}
        </FilterSelect>
        <button type="button" onClick={clear} className="col-span-2 text-sm font-medium text-primary hover:underline md:col-span-3 xl:col-span-1 xl:px-2">Clear Filters</button>
      </Card>

      {rows.length === 0 ? (
        <Card className="px-5 py-10 text-center text-sm text-muted-foreground">No vehicles match these filters. Clear the filters or try another search.</Card>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3 2xl:grid-cols-4">
          {rows.map((v) => (
            <li key={v.id || v._id}><VehicleCard vehicle={v} canManage={canManage} /></li>
          ))}
        </ul>
      )}

      <VehiclePagination page={page} pageSize={PAGE_SIZE} total={filtered.length} onPage={setPage} />

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setShowAdd(false)}>
          <form onSubmit={handleAdd} onClick={e => e.stopPropagation()} className="w-full max-w-md rounded-xl bg-white p-6 dark:bg-slate-800 space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-bold">Add Vehicle</h2>
              <button type="button" onClick={() => setShowAdd(false)}><X className="h-5 w-5" /></button>
            </div>
            <Input placeholder="Vehicle Number (e.g. DL01AB1234)" value={form.vehicleNumber} onChange={e => setForm({ ...form, vehicleNumber: e.target.value })} required />
            <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className="w-full h-10 border rounded-lg px-3 text-sm">
              <option>Truck</option><option>Van</option><option>Mini Truck</option><option>Container</option>
            </select>
            <Input placeholder="Capacity (kg)" type="number" value={form.capacity} onChange={e => setForm({ ...form, capacity: e.target.value })} />
            <select value={form.fuelType} onChange={e => setForm({ ...form, fuelType: e.target.value })} className="w-full h-10 border rounded-lg px-3 text-sm">
              <option>Diesel</option><option>Petrol</option><option>CNG</option><option>Electric</option>
            </select>
            <Input placeholder="Location City (e.g. Delhi)" value={form.locationCity} onChange={e => setForm({ ...form, locationCity: e.target.value })} />
            <Button type="submit" disabled={adding} className="w-full h-11">{adding ? "Adding..." : "Add Vehicle"}</Button>
          </form>
        </div>
      )}
    </div>
  );
}