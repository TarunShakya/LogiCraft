import { useMemo, useState, useEffect } from "react";
import { Plus, Search, Calendar, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { stats as mockStats } from "@/data/shipments"; // <-- mock stats fallback ke liye rakho
import StatCards from "@/components/shipments/StatCards";
import FilterSelect from "@/components/shipments/FilterSelect";
import ShipmentsTable from "@/components/shipments/ShipmentsTable";
import Pagination from "@/components/shipments/Pagination";
import { QuickActions, RecentShipments } from "@/components/shipments/SidePanels";
import api from "@/api/api"; // <-- 1. ADD

const STATUSES = [["intransit", "In Transit"], ["delivered", "Delivered"], ["delayed", "Delayed"], ["pending", "Pending"]];

export default function Shipments() {
  const [shipments, setShipments] = useState([]); // <-- 2. State banao
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(mockStats);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [origin, setOrigin] = useState("all");
  const [destination, setDestination] = useState("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selected, setSelected] = useState(new Set());

  // <-- 3. Backend se fetch
   useEffect(() => {
    const fetchShipments = async () => {
      try {
        const res = await api.get("/shipments");
        console.log("SHIPMENTS API:", res.data);
        // FIX: Backend structure: { data: { shipments: [...] } }
        const rawData = res.data.data?.shipments || res.data.data || res.data.shipments || res.data || [];
        const dataArray = Array.isArray(rawData) ? rawData : [];
        
        // Backend data ko tumhare UI format me map karo
       
const mapped = dataArray.map((s) => ({
  ...s, // <-- PEHLE spread karo
  id: s.trackingId || s._id?.slice(-6) || s.id,
  origin: typeof s.origin === 'object' ? (s.origin.city || s.origin.address || "Mumbai") : (s.origin || "Mumbai"),
  destination: typeof s.destination === 'object' ? (s.destination.city || s.destination.address || "Delhi") : (s.destination || "Delhi"),
  status: (s.status || "In Transit").toLowerCase().replace(/\s+/g, ""),
  eta: s.eta || s.estimatedDelivery || "May 5, 10:30 AM",
}));
        console.log("MAPPED:", mapped);
        setShipments(mapped.length > 0 ? mapped : []);
        if (res.data.stats) setStats(res.data.stats);
      } catch (err) {
        console.error("Shipments fetch fail", err);
        // Fail hone pe mock data
        try {
          const { shipments: mockShipments } = await import("@/data/shipments");
          setShipments(mockShipments);
        } catch {}
      } finally {
        setLoading(false);
      }
    };
    fetchShipments();
  }, []);
   

  const unique = (key) => [...new Set(shipments.map((s) => s[key]))].sort();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return shipments.filter(
      (s) =>
        (status === "all" || s.status === status) &&
        (origin === "all" || s.origin === origin) &&
        (destination === "all" || s.destination === destination) &&
        (!q || [s.id, s.origin, s.destination].some((v) => v.toLowerCase().includes(q)))
    );
  }, [shipments, query, status, origin, destination]);

  const rows = filtered.slice((page - 1) * pageSize, page * pageSize);
  const reset = (setter) => (v) => { setter(v); setPage(1); };

  const toggle = (id) => setSelected((prev) => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const toggleAll = () => setSelected((prev) => {
    const n = new Set(prev);
    const all = rows.every((r) => n.has(r.id));
    rows.forEach((r) => (all ? n.delete(r.id) : n.add(r.id)));
    return n;
  });

  if (loading) {
    return <div className="p-6 text-center">Loading shipments...</div>;
  }

  return (
    <div className="space-y-5 p-4 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold leading-tight sm:text-3xl">Shipments</h1>
          <p className="mt-1 text-sm text-muted-foreground">Manage and track all your shipments in real-time.</p>
        </div>
        <Button type="button" className="h-11 w-full gap-2 rounded-lg sm:w-auto"><Plus className="h-4 w-4" aria-hidden="true" />Create Shipment</Button>
      </div>

      <StatCards stats={stats} />

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Card className="overflow-hidden">
          <div className="grid grid-cols-2 items-end gap-3 p-4 md:grid-cols-4 xl:grid-cols-[minmax(180px,1.4fr)_repeat(3,minmax(0,1fr))]">
            <div className="relative col-span-2 md:col-span-4 xl:col-span-1">
              <Search className="pointer-events-none absolute left-3 top- h-4 w-4 text-muted-foreground" aria-hidden="true" />
              <Input aria-label="Search shipments" value={query} onChange={(e) => reset(setQuery)(e.target.value)} placeholder="Search by tracking ID, origin, destination..." className="h-10 pl-9" />
            </div>
            <FilterSelect label="Status" value={status} onChange={reset(setStatus)}>
              <option value="all">All Statuses</option>
              {STATUSES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </FilterSelect>
            <FilterSelect label="Origin" value={origin} onChange={reset(setOrigin)}>
              <option value="all">All Origins</option>
              {unique("origin").map((o) => <option key={o}>{o}</option>)}
            </FilterSelect>
            <FilterSelect label="Destination" value={destination} onChange={reset(setDestination)}>
              <option value="all">All Destinations</option>
              {unique("destination").map((d) => <option key={d}>{d}</option>)}
            </FilterSelect>
            <button type="button" className="col-span-2 flex h-10 items-center gap-2 rounded-lg border bg-card px-3 text-sm md:col-span-1">
              <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="flex-1 truncate text-left">Apr 28 – May 4, 2025</span>
              <ChevronDown className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            </button>
          </div>
          <div className="border-t">
            <ShipmentsTable rows={rows} selected={selected} onToggle={toggle} onToggleAll={toggleAll} />
          </div>
          <Pagination page={page} pageSize={pageSize} total={filtered.length} onPage={setPage} onPageSize={(n) => { setPageSize(n); setPage(1); }} />
        </Card>

        <div className="space-y-5">
          <QuickActions />
          <RecentShipments items={shipments.slice(0, 5)} />
        </div>
      </div>
    </div>
  );
}