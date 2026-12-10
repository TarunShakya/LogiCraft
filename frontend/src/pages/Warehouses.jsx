import { useMemo, useState, useEffect } from "react";
import { Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { warehouses as mockWarehouses, inventory as mockInventory, movements as mockMovements } from "@/data/warehouses";
import WarehouseCard from "@/components/warehouses/WarehouseCard";
import InventorySummary from "@/components/warehouses/InventorySummary";
import StockMovement from "@/components/warehouses/StockMovement";
import api from "@/api/api";
import { useAuth } from "../context/AuthContext";

export default function Warehouses() {
  const { user } = useAuth();
  // RBAC: Sirf Admin warehouse add kar sakta hai
  const canManage = user?.role === 'admin';

  const [warehouses, setWarehouses] = useState([]);
  const [inventory, setInventory] = useState(mockInventory);
  const [movements, setMovements] = useState(mockMovements);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const fetchWarehouses = async () => {
      try {
        const res = await api.get("/warehouses");
        console.log("WAREHOUSES API:", res.data);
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
        console.log("MAPPED WAREHOUSES:", mapped);
        setWarehouses(mapped.length > 0 ? mapped : []);
        if (res.data.inventory) setInventory(res.data.inventory);
        if (res.data.movements) setMovements(res.data.movements);
      } catch (err) {
        console.error("Warehouses fetch fail - mock dikhega", err);
        try {
          setWarehouses(mockWarehouses);
        } catch {}
      } finally {
        setLoading(false);
      }
    };
    fetchWarehouses();
  }, []);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return warehouses.filter((w) => !q || [w.name, w.city, w.state].some((x) => x.toLowerCase().includes(q)));
  }, [warehouses, query]);

  if (loading) {
    return <div className="p-6 text-center">Loading warehouses...</div>;
  }

  return (
    <div className="space-y-5 p-4 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold leading-tight sm:text-3xl">Warehouses</h1>
          <p className="mt-1 text-sm text-muted-foreground">Monitor capacity, inventory and stock movement across locations.</p>
        </div>
        {canManage && <Button type="button" className="h-11 w-full gap-2 rounded-lg sm:w-auto"><Plus className="h-4 w-4" aria-hidden="true" />Add Warehouse</Button>}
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
    </div>
  );
}