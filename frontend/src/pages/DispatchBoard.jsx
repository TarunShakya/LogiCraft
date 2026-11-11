import { useMemo, useState, useEffect } from "react";
import { Plus, Calendar, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { initialItems as mockItems } from "@/data/dispatch";
import FilterSelect from "@/components/shipments/FilterSelect";
import DispatchColumn from "@/components/dispatch/DispatchColumn";
import api from "@/api/api"; // <-- 1. ADD

const COLUMNS = [
  { key: "pending", title: "Pending" },
  { key: "progress", title: "In Progress" },
  { key: "completed", title: "Completed" },
];
const NEXT_STAGE = { pending: "progress", progress: "completed" };
const NEXT_TAG = { pending: "ontime", progress: "completed" };

export default function DispatchBoard() {
  const [items, setItems] = useState([]); // <-- 2. State banao
  const [loading, setLoading] = useState(true);
  const [region, setRegion] = useState("all");
  const [tab, setTab] = useState("pending");

  // <-- 3. Backend se fetch
  useEffect(() => {
    const fetchShipments = async () => {
      try {
        const res = await api.get("/shipments");
        console.log("DISPATCH API:", res.data);
        const rawData = res.data.data?.shipments || res.data.data || res.data.shipments || res.data || [];
        const dataArray = Array.isArray(rawData) ? rawData : [];
        
        const mapped = dataArray.map((s) => {
          // Backend status ko frontend stage me map karo
          let stage = "pending";
          const backendStatus = (s.status || "").toLowerCase();
          if (backendStatus === "pending") stage = "pending";
          else if (["assigned", "in_transit", "on_trip", "onroute", "intransit", "progress"].includes(backendStatus)) stage = "progress";
          else if (["delivered", "completed"].includes(backendStatus)) stage = "completed";
          
          return {
            ...s,
            id: s._id || s.id,
            stage,
            region: s.destination?.state || s.destination?.city || s.origin?.city || "North",
            title: `${s.origin?.city || s.origin} → ${s.destination?.city || s.destination}`,
            tag: stage === "completed" ? "completed" : "ontime",
          };
        });
        console.log("MAPPED DISPATCH:", mapped);
        setItems(mapped.length > 0 ? mapped : mockItems);
      } catch (err) {
        console.error("Dispatch fetch fail - mock dikhega", err);
        setItems(mockItems);
      } finally {
        setLoading(false);
      }
    };
    fetchShipments();
  }, []);

  const regions = [...new Set(items.map((i) => i.region))].sort();

  const visible = useMemo(() => items.filter((i) => region === "all" || i.region === region), [items, region]);
  const byStage = (key) => visible.filter((i) => i.stage === key);

  const move = async (id) => {
    // Optimistic update + backend call
    const item = items.find(i => i.id === id);
    if (!item) return;
    
    const nextStage = NEXT_STAGE[item.stage];
    if (!nextStage) return;

    // Map frontend stage to backend status
    let nextStatus = "assigned";
    if (nextStage === "progress") nextStatus = "in_transit";
    if (nextStage === "completed") nextStatus = "delivered";

    try {
      await api.put(`/shipments/${id}/status`, { status: nextStatus });
      console.log(`Shipment ${id} moved to ${nextStatus}`);
    } catch (err) {
      console.error("Failed to update status", err);
    }

    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, stage: nextStage, tag: NEXT_TAG[i.stage] } : i)));
  };

  if (loading) {
    return <div className="p-6 text-center">Loading dispatch board...</div>;
  }

  return (
    <div className="space-y-5 p-4 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold leading-tight sm:text-3xl">Dispatch Board</h1>
          <p className="mt-1 text-sm text-muted-foreground">Assign shipments and follow them from pending to completed.</p>
        </div>
        <Button type="button" className="h-11 w-full gap-2 rounded-lg sm:w-auto"><Plus className="h-4 w-4" aria-hidden="true" />Assign Shipment</Button>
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

      {/* Phones and tablets: tabs */}
      <div role="tablist" aria-label="Dispatch stages" className="grid grid-cols-3 gap-1 rounded-xl border bg-muted/40 p-1 lg:hidden">
        {COLUMNS.map((c) => (
          <button
            key={c.key}
            type="button"
            role="tab"
            aria-selected={tab === c.key}
            onClick={() => setTab(c.key)}
            className={`rounded-lg px-2 py-2 text-xs font-semibold sm:text-sm ${tab === c.key ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"}`}
          >
            {c.title} ({byStage(c.key).length})
          </button>
        ))}
      </div>

      {/* Columns: one at a time under 1024px, all three side by side above */}
      <div className="grid gap-4 lg:grid-cols-3">
        {COLUMNS.map((c) => (
          <DispatchColumn
            key={c.key}
            title={c.title}
            items={byStage(c.key)}
            onMove={move}
            className={`${tab === c.key ? "block" : "hidden"} lg:block`}
          />
        ))}
      </div>
    </div>
  );
}