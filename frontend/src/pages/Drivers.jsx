import { useMemo, useState, useEffect } from "react";
import { Plus, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { drivers as mockDrivers } from "@/data/drivers";
import FilterSelect from "@/components/shipments/FilterSelect";
import DriversTable from "@/components/drivers/DriversTable";
import { DRIVER_STATUS_OPTIONS } from "@/components/drivers/DriverStatus";
import api from "@/api/api";
import { useAuth } from "../context/AuthContext";
import { useGlobalSearch } from "@/context/SearchContext";

const hideLabel = "[&>span:first-child]:sr-only";

export default function Drivers() {
  const { user } = useAuth();
  const { globalQuery } = useGlobalSearch();
  const canManage = user?.role === 'admin';

  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [vehicle, setVehicle] = useState("all");

  // ✅ Add Driver Modal
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", licenseNumber: "", experience: "" });
  const [adding, setAdding] = useState(false);

  const fetchDrivers = async () => {
    try {
      let res;
      try { res = await api.get("/drivers"); }
      catch {
        try { res = await api.get("/users?role=driver"); }
        catch { res = await api.get("/users"); }
      }
      const rawData = res.data.data?.drivers || res.data.data?.users || res.data.data || res.data.drivers || res.data.users || res.data || [];
      const dataArray = Array.isArray(rawData) ? rawData : [];
      const mapped = dataArray.map((d) => ({
        ...d,
        id: d._id?.slice(-6) || d.id,
        name: d.name || d.fullName || "Driver",
        phone: d.phone || d.phoneNumber || "",
        vehicle: d.vehicle?.vehicleNumber || d.vehicleNumber || d.assignedVehicle || d.vehicle || "N/A",
        status: (d.status || "available").toLowerCase().replace(/\s+/g, ""),
      }));
      setDrivers(mapped.length > 0 ? mapped : []);
    } catch (err) {
      console.error("Drivers fetch fail", err);
      try { setDrivers(mockDrivers); } catch {}
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDrivers(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.name || !form.phone) return alert("Name aur Phone required!");
    setAdding(true);
    try {
      await api.post("/drivers", {
        name: form.name,
        email: form.email || `${form.name.toLowerCase().replace(/\s+/g, ".")}@logicraft.com`,
        phone: form.phone,
        licenseNumber: form.licenseNumber || `DL-${Date.now().toString().slice(-6)}`,
        experience: Number(form.experience) || 0,
        status: "available",
      });
      alert("Driver added! ✅");
      setShowAdd(false);
      setForm({ name: "", email: "", phone: "", licenseNumber: "", experience: "" });
      fetchDrivers();
    } catch (err) {
      alert(err.response?.data?.message || "Add failed! Backend me /drivers POST check karo.");
    } finally { setAdding(false); }
  };

  const vehicleIds = [...new Set(drivers.map((d) => d.vehicle))].sort();

  const rows = useMemo(() => {
    const q = (globalQuery || query).trim().toLowerCase();
    return drivers.filter(
      (d) =>
        (status === "all" || d.status === status) &&
        (vehicle === "all" || d.vehicle === vehicle) &&
        (!q || [d.name, d.phone, d.vehicle].some((x) => x.toLowerCase().includes(q)))
    );
  }, [drivers, query, globalQuery, status, vehicle]);

  if (loading) return <div className="p-6 text-center">Loading drivers...</div>;

  return (
    <div className="space-y-5 p-4 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold leading-tight sm:text-3xl">Drivers</h1>
          <p className="mt-1 text-sm text-muted-foreground">Manage your drivers, assignments and availability.</p>
        </div>
        {canManage && <Button type="button" onClick={() => setShowAdd(true)} className="h-11 w-full gap-2 rounded-lg sm:w-auto"><Plus className="h-4 w-4" aria-hidden="true" />Add Driver</Button>}
      </div>

      <Card className="overflow-hidden">
        <div className="grid grid-cols-2 items-center gap-3 p-4 md:grid-cols-[minmax(200px,1fr)_180px_180px]">
          <div className="relative col-span-2 md:col-span-1">
            <Search className="pointer-events-none absolute left-3 top- h-4 w-4 text-muted-foreground" aria-hidden="true" />
            <Input aria-label="Search drivers" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search drivers..." className="h-10 pl-9" />
          </div>
          <FilterSelect label="Status" className={hideLabel} value={status} onChange={setStatus}>
            <option value="all">All Statuses</option>
            {DRIVER_STATUS_OPTIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </FilterSelect>
          <FilterSelect label="Vehicle" className={hideLabel} value={vehicle} onChange={setVehicle}>
            <option value="all">All Vehicles</option>
            {vehicleIds.map((v) => <option key={v}>{v}</option>)}
          </FilterSelect>
        </div>
        <div className="border-t">
          <DriversTable rows={rows} canManage={canManage} />
        </div>
        <p className="border-t px-4 py-3 text-xs text-muted-foreground">
          Showing {rows.length === 0 ? 0 : 1}–{rows.length} of {drivers.length} drivers
        </p>
      </Card>

      {/* ✅ Add Driver Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setShowAdd(false)}>
          <form onSubmit={handleAdd} onClick={e => e.stopPropagation()} className="w-full max-w-md rounded-xl bg-white p-6 dark:bg-[#1E293B] space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-bold">Add Driver</h2>
              <button type="button" onClick={() => setShowAdd(false)}><X className="h-5 w-5" /></button>
            </div>
            <Input placeholder="Driver Name (e.g. Ramesh Kumar)" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
            <Input placeholder="Email" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
            <Input placeholder="Phone (e.g. 9876543210)" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} required />
            <Input placeholder="License Number" value={form.licenseNumber} onChange={e => setForm({ ...form, licenseNumber: e.target.value })} />
            <Input placeholder="Experience (years)" type="number" value={form.experience} onChange={e => setForm({ ...form, experience: e.target.value })} />
            <Button type="submit" disabled={adding} className="w-full h-11">{adding ? "Adding..." : "Add Driver"}</Button>
          </form>
        </div>
      )}
    </div>
  );
}