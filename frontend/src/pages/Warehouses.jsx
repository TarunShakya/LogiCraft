import { useMemo, useState, useEffect } from "react";
import { Plus, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { warehouses as mockWarehouses, inventory as mockInventory, movements as mockMovements } from "@/data/warehouses";
import WarehouseCard from "@/components/warehouses/WarehouseCard";
import InventorySummary from "@/components/warehouses/InventorySummary";
import StockMovement from "@/components/warehouses/StockMovement";
import api from "@/api/api";
import { useAuth } from "../context/AuthContext";
import { useGlobalSearch } from "@/context/SearchContext";

export default function Warehouses() {
  const { user } = useAuth();
  const { globalQuery } = useGlobalSearch();
  const canManage = user?.role === 'admin';

  const [warehouses, setWarehouses] = useState([]);
  const [inventory, setInventory] = useState(mockInventory);
  const [movements, setMovements] = useState(mockMovements);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  // ✅ Add Warehouse Modal
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: "", city: "", state: "", capacity: "", address: "" });
  const [adding, setAdding] = useState(false);

  const fetchWarehouses = async () => {
    try {
      const res = await api.get("/warehouses");
      const rawData = res.data.data?.warehouses || res.data.data || res.data.warehouses || res.data || [];
      const dataArray = Array.isArray(rawData) ? rawData : [];
      const mapped = dataArray.map((w) => ({
        ...w,
        id: w._id?.slice(-6) || w.id,
        name: w.name || "Warehouse",
        city: w.location?.city || w.city || "Delhi",
        state: w.location?.state || w.state || "Delhi",
        capacity: w.capacity || 1000,
        used: w.usedCapacity || w.used || 0,
      }));
      setWarehouses(mapped.length > 0 ? mapped : []);
      if (res.data.inventory) setInventory(res.data.inventory);
      if (res.data.movements) setMovements(res.data.movements);
    } catch (err) {
      console.error("Warehouses fetch fail", err);
      try { setWarehouses(mockWarehouses); } catch {}
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchWarehouses(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.name || !form.city) return alert("Name aur City required!");
    setAdding(true);
    try {
      await api.post("/warehouses", {
        name: form.name,
        location: { city: form.city, state: form.state || "Delhi", address: form.address || form.city },
        city: form.city,
        state: form.state || "Delhi",
        capacity: Number(form.capacity) || 1000,
        usedCapacity: 0,
      });
      alert("Warehouse added! ✅");
      setShowAdd(false);
      setForm({ name: "", city: "", state: "", capacity: "", address: "" });
      fetchWarehouses();
    } catch (err) {
      alert(err.response?.data?.message || "Add failed!");
    } finally { setAdding(false); }
  };

  const rows = useMemo(() => {
    const q = (globalQuery || query).trim().toLowerCase();
    return warehouses.filter((w) => !q || [w.name, w.city, w.state].some((x) => x.toLowerCase().includes(q)));
  }, [warehouses, query, globalQuery]);

  if (loading) return <div className="p-6 text-center">Loading warehouses...</div>;

  return (
    <div className="space-y-5 p-4 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold leading-tight sm:text-3xl">Warehouses</h1>
          <p className="mt-1 text-sm text-muted-foreground">Monitor capacity, inventory and stock movement across locations.</p>
        </div>
        {canManage && <Button type="button" onClick={() => setShowAdd(true)} className="h-11 w-full gap-2 rounded-lg sm:w-auto"><Plus className="h-4 w-4" aria-hidden="true" />Add Warehouse</Button>}
      </div>

      <div className="relative sm:max-w-sm">
        <Search className="pointer-events-none absolute left-3 top- h-4 w-4 text-muted-foreground" aria-hidden="true" />
        <Input aria-label="Search warehouses" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search warehouses..." className="h-11 pl-9" />
      </div>

      {rows.length === 0 ? (
        <Card className="px-5 py-10 text-center text-sm text-muted-foreground">No warehouses match your search. Try another name or city.</Card>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {rows.map((w) => <li key={w.id}><WarehouseCard warehouse={w} canManage={canManage} /></li>)}
        </ul>
      )}

      <div className="grid items-start gap-5 xl:grid-cols-2">
        <InventorySummary items={inventory} />
        <StockMovement items={movements} />
      </div>

      {/* ✅ Add Warehouse Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setShowAdd(false)}>
          <form onSubmit={handleAdd} onClick={e => e.stopPropagation()} className="w-full max-w-md rounded-xl bg-white p-6 dark:bg-[#1E293B] space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-bold">Add Warehouse</h2>
              <button type="button" onClick={() => setShowAdd(false)}><X className="h-5 w-5" /></button>
            </div>
            <Input placeholder="Warehouse Name (e.g. Delhi Hub)" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
            <Input placeholder="City (e.g. Delhi)" value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} required />
            <Input placeholder="State (e.g. Delhi)" value={form.state} onChange={e => setForm({ ...form, state: e.target.value })} />
            <Input placeholder="Address" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} />
            <Input placeholder="Capacity" type="number" value={form.capacity} onChange={e => setForm({ ...form, capacity: e.target.value })} />
            <Button type="submit" disabled={adding} className="w-full h-11">{adding ? "Adding..." : "Add Warehouse"}</Button>
          </form>
        </div>
      )}
    </div>
  );
}