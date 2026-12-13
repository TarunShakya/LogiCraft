import { useMemo, useState, useEffect } from "react";
import { Plus, Search, Calendar, ChevronDown, X, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import StatCards from "@/components/shipments/StatCards";
import FilterSelect from "@/components/shipments/FilterSelect";
import ShipmentsTable from "@/components/shipments/ShipmentsTable";
import Pagination from "@/components/shipments/Pagination";
import { QuickActions, RecentShipments } from "@/components/shipments/SidePanels";
import api from "@/api/api";
import { useGlobalSearch } from "@/context/SearchContext";
import { useAuth } from "../context/AuthContext";

const STATUSES = [["intransit", "In Transit"], ["delivered", "Delivered"], ["delayed", "Delayed"], ["pending", "Pending"]];

// ✅ INVOICE - Ek shipment ka GST Invoice banake PDF me kholega
const downloadInvoice = (s) => {
  if (!s) return;
  const weight = Number(s.cargo?.weight || s.weight || 10);
  const ratePerKg = 15;
  const subtotal = weight * ratePerKg;
  const gst = Math.round(subtotal * 0.18);
  const total = subtotal + gst;
  const invoiceNo = `INV-${new Date().getFullYear()}-${String(s.id || "0000").replace(/[^A-Z0-9]/gi, "").slice(-4)}`;
  const date = s.createdAt ? new Date(s.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : new Date().toLocaleDateString("en-IN");
  const origin = typeof s.origin === "object" ? (s.origin?.city || s.origin?.address || "") : (s.origin || "");
  const dest = typeof s.destination === "object" ? (s.destination?.city || s.destination?.address || "") : (s.destination || "");

  const html = `
  <html><head><title>Invoice ${invoiceNo}</title>
  <style>body{font-family:Arial;padding:32px;color:#0F172A;max-width:700px;margin:auto}h1{color:#2563EB;margin:0}.top{display:flex;justify-content:space-between;border-bottom:2px solid #2563EB;padding-bottom:16px}.meta{margin:20px 0;display:flex;justify-content:space-between}table{width:100%;border-collapse:collapse;margin-top:16px}th,td{border:1px solid #E2E8F0;padding:10px;text-align:left;font-size:14px}th{background:#F1F5F9}.total{font-weight:bold}.right{text-align:right}.footer{margin-top:24px;font-size:12px;color:#64748B;text-align:center}</style>
  </head><body>
  <div class="top"><div><h1>LogiCraft</h1><p style="margin:4px 0;color:#64748B;">Logistics & Supply Chain<br/>Delhi, India • support@logicraft.com</p></div><div style="text-align:right;"><h2 style="margin:0;">TAX INVOICE</h2><p>Invoice No: <b>${invoiceNo}</b><br/>Date: ${date}<br/>Tracking ID: <b>${s.id || s.trackingId || ""}</b></p></div></div>
  <div class="meta"><div><b>Billed To:</b><br/>${s.customerName || "Valued Customer"}<br/>${dest}<br/>Status: ${s.status || "pending"}</div><div><b>Shipment:</b><br/>${origin} → ${dest}<br/>ETA: ${s.eta && s.eta !== "—" ? new Date(s.eta).toLocaleDateString("en-IN") : "—"}</div></div>
  <table><tr><th>Description</th><th>Weight</th><th>Rate</th><th class="right">Amount</th></tr>
  <tr><td>Freight Charges - ${origin} to ${dest}<br/><span style="color:#64748B;font-size:12px;">Cargo: ${s.cargo?.type || s.description || "General Goods"}</span></td><td>${weight} kg</td><td>₹${ratePerKg}/kg</td><td class="right">₹${subtotal.toLocaleString("en-IN")}</td></tr>
  <tr><td colspan="3" class="right">Subtotal</td><td class="right">₹${subtotal.toLocaleString("en-IN")}</td></tr>
  <tr><td colspan="3" class="right">GST (18%)</td><td class="right">₹${gst.toLocaleString("en-IN")}</td></tr>
  <tr><td colspan="3" class="right total">Total Amount</td><td class="right total">₹${total.toLocaleString("en-IN")}</td></tr></table>
  <p><b>Amount in Words:</b> Rupees ${total.toLocaleString("en-IN")} Only</p>
  <div class="footer">This is a computer generated invoice. Thank you for choosing LogiCraft!<br/>GSTIN: 07ABCDE1234F1Z5 • PAN: ABCDE1234F</div>
  <script>window.onload = () => window.print();<\/script>
  </body></html>`;

  const w = window.open("", "_blank");
  w.document.write(html);
  w.document.close();
};

export default function Shipments() {
  const { user } = useAuth();
  const { globalQuery } = useGlobalSearch();
  const canCreate = user?.role === 'admin' || user?.role === 'dispatcher';
  const canDelete = user?.role === 'admin';

  const [shipments, setShipments] = useState([]);
  const [allShipments, setAllShipments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState([]);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [origin, setOrigin] = useState("all");
  const [destination, setDestination] = useState("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selected, setSelected] = useState(new Set());
  const [dateRange, setDateRange] = useState("all");
  const [showPicker, setShowPicker] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ originCity: "", destCity: "", originAddress: "", destAddress: "", weight: "", description: "" });
  const [creating, setCreating] = useState(false);

  const loadShipments = async () => {
    try {
      const res = await api.get("/shipments");
      const rawData = res.data.data?.shipments || res.data.data || res.data.shipments || res.data || [];
      const dataArray = Array.isArray(rawData) ? rawData : [];
      const mapped = dataArray.map((s) => ({
        ...s,
        id: s.trackingId || s._id?.slice(-6) || s.id,
        origin: typeof s.origin === 'object' ? (s.origin.city || s.origin.address || "—") : (s.origin || "—"),
        destination: typeof s.destination === 'object' ? (s.destination.city || s.destination.address || "—") : (s.destination || "—"),
        status: (s.status || "pending").toLowerCase().replace(/\s+/g, ""),
        eta: s.eta || s.estimatedDelivery || "—",
        createdAt: s.createdAt || s.updatedAt,
      }));
      setShipments(mapped);
      setAllShipments(mapped);
      setStats([
         { key: 'total', label: 'Total Shipments', value: mapped.length, delta: '', note: 'All shipments', tone: 'blue', trend: false },
  { key: 'transit', label: 'In Transit', value: mapped.filter(s => s.status === 'intransit' || s.status === 'in_transit' || s.status === 'assigned' || s.status === 'intransit').length, delta: '', note: 'On the way', tone: 'blue', trend: false },
  { key: 'delivered', label: 'Delivered', value: mapped.filter(s => s.status === 'delivered').length, delta: '', note: 'Completed', tone: 'green', trend: true },
  { key: 'delayed', label: 'Delayed / Pending', value: mapped.filter(s => s.status === 'pending' || s.status === 'delayed').length, delta: '', note: 'Needs attention', tone: 'red', trend: false },
      ]);
    } catch (err) {
      console.error("Shipments fetch fail", err);
      setShipments([]);
      setAllShipments([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadShipments(); }, []);

  useEffect(() => {
    if (allShipments.length === 0) return;
    if (dateRange === "all") { setShipments(allShipments); return; }
    const days = parseInt(dateRange);
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    const filteredByDate = allShipments.filter((s) => {
      if (!s.createdAt) return true;
      return new Date(s.createdAt) >= cutoff;
    });
    setShipments(filteredByDate);
  }, [dateRange, allShipments]);

  useEffect(() => { setPage(1); }, [globalQuery]);

  const unique = (key) => [...new Set(shipments.map((s) => s[key]))].sort();

  const filtered = useMemo(() => {
    const q = (globalQuery || query).trim().toLowerCase();
    return shipments.filter(
      (s) =>
        (status === "all" || s.status === status) &&
        (origin === "all" || s.origin === origin) &&
        (destination === "all" || s.destination === destination) &&
        (!q || [s.id, s.origin, s.destination].some((v) => v.toLowerCase().includes(q)))
    );
  }, [shipments, query, globalQuery, status, origin, destination]);

  const rows = filtered.slice((page - 1) * pageSize, page * pageSize);
  const reset = (setter) => (v) => { setter(v); setPage(1); };

  const toggle = (id) => setSelected((prev) => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const toggleAll = () => setSelected((prev) => {
    const n = new Set(prev);
    const all = rows.every((r) => n.has(r.id));
    rows.forEach((r) => (all ? n.delete(r.id) : n.add(r.id)));
    return n;
  });

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!canCreate) return alert("You don't have permission to create shipment!");
    if (!form.originCity || !form.destCity) return alert("Origin & Destination required!");
    setCreating(true);
    try {
      const res = await api.post("/shipments", {
        origin: { city: form.originCity, address: form.originAddress || form.originCity, pincode: "110001" },
        destination: { city: form.destCity, address: form.destAddress || form.destCity, pincode: "400001" },
        weight: Number(form.weight) || 10,
        description: form.description || "General goods",
        status: "pending",
      });
      alert("Shipment created!");
      setShowCreate(false);
      setForm({ originCity: "", destCity: "", originAddress: "", destAddress: "", weight: "", description: "" });
      loadShipments();
    } catch (err) {
      alert(err.response?.data?.message || "Create failed!");
    } finally { setCreating(false); }
  };

  const handleDeleteSelected = async () => {
    if (!canDelete) return alert("Only Admin can delete!");
    if (selected.size === 0) return alert("Select shipments first!");
    if (!confirm(`Delete ${selected.size} shipments?`)) return;
    try {
      for (const id of selected) {
        const ship = shipments.find(s => s.id === id);
        if (ship?._id) await api.delete(`/shipments/${ship._id}`);
      }
      alert("Deleted!");
      setSelected(new Set());
      loadShipments();
    } catch (e) { alert("Delete failed: " + e.message); }
  };

  // ✅ Selected ka Invoice download karo
  const handleDownloadSelectedInvoice = () => {
    if (selected.size === 0) return alert("Pehle shipment select karo!");
    const firstId = [...selected][0];
    const ship = shipments.find(s => s.id === firstId);
    downloadInvoice(ship);
  };

  if (loading) return <div className="p-6 text-center">Loading shipments...</div>;

  return (
    <div className="space-y-5 p-4 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold leading-tight sm:text-3xl">Shipments</h1>
          <p className="mt-1 text-sm text-muted-foreground">Manage and track all your shipments in real-time.</p>
        </div>
        <div className="flex gap-2">
          {selected.size > 0 && (
            <Button type="button" onClick={handleDownloadSelectedInvoice} className="h-11 gap-2 bg-[#16A34A] hover:bg-[#15803D]"><FileText className="h-4 w-4" />Invoice ({selected.size})</Button>
          )}
          {canDelete && selected.size > 0 && <Button type="button" variant="destructive" onClick={handleDeleteSelected} className="h-11">Delete ({selected.size})</Button>}
          {canCreate && <Button type="button" onClick={() => setShowCreate(true)} className="h-11 w-full gap-2 rounded-lg sm:w-auto"><Plus className="h-4 w-4" />Create Shipment</Button>}
        </div>
      </div>

      <StatCards stats={stats} />

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Card className="overflow-hidden">
          <div className="grid grid-cols-2 items-end gap-3 p-4 md:grid-cols-4 xl:grid-cols-[minmax(180px,1.4fr)_repeat(3,minmax(0,1fr))]">
            <div className="relative col-span-2 md:col-span-4 xl:col-span-1">
              <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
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
            <div className="relative col-span-2 md:col-span-1">
              <button type="button" onClick={() => setShowPicker(!showPicker)} className="flex h-10 w-full items-center gap-2 rounded-lg border bg-card px-3 text-sm">
                <Calendar className="h-4 w-4 shrink-0" />
                <span className="flex-1 truncate text-left">{dateRange === "7" ? "Last 7 days" : dateRange === "30" ? "Last 30 days" : dateRange === "90" ? "Last 90 days" : "All Time"}</span>
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              </button>
              {showPicker && (
                <div className="absolute left-0 top-full z-20 mt-2 w-full rounded-lg border bg-card p-2 shadow-lg">
                  {[{ label: "All Time", value: "all" }, { label: "Last 7 days", value: "7" }, { label: "Last 30 days", value: "30" }, { label: "Last 90 days", value: "90" }].map((opt) => (
                    <div key={opt.value} onClick={() => { setDateRange(opt.value); setShowPicker(false); }} className={`cursor-pointer rounded-lg px-3 py-2 text-sm hover:bg-muted ${dateRange === opt.value ? "bg-primary/10 font-medium text-primary" : ""}`}>{opt.label}</div>
                  ))}
                </div>
              )}
            </div>
          </div>
          <div className="border-t">
            {/* ✅ Table ko bhi invoice function de diya - Har row me button aayega */}
            <ShipmentsTable rows={rows} selected={selected} onToggle={toggle} onToggleAll={toggleAll} onInvoice={downloadInvoice} />
          </div>
          <Pagination page={page} pageSize={pageSize} total={filtered.length} onPage={setPage} onPageSize={(n) => { setPageSize(n); setPage(1); }} />
        </Card>

        <div className="space-y-5">
          {canCreate && <QuickActions onCreate={() => setShowCreate(true)} />}
          <RecentShipments items={shipments.slice(0, 5)} />
        </div>
      </div>

      {showCreate && canCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setShowCreate(false)}>
          <form onSubmit={handleCreate} onClick={(e) => e.stopPropagation()} className="w-full max-w-md rounded-xl bg-white p-6 dark:bg-[#1E293B] space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-bold">Create Shipment</h2>
              <button type="button" onClick={() => setShowCreate(false)}><X className="h-5 w-5" /></button>
            </div>
            <Input placeholder="Origin City (e.g. Delhi)" value={form.originCity} onChange={(e) => setForm({ ...form, originCity: e.target.value })} required />
            <Input placeholder="Origin Address" value={form.originAddress} onChange={(e) => setForm({ ...form, originAddress: e.target.value })} />
            <Input placeholder="Destination City (e.g. Mumbai)" value={form.destCity} onChange={(e) => setForm({ ...form, destCity: e.target.value })} required />
            <Input placeholder="Destination Address" value={form.destAddress} onChange={(e) => setForm({ ...form, destAddress: e.target.value })} />
            <Input placeholder="Weight (kg)" type="number" value={form.weight} onChange={(e) => setForm({ ...form, weight: e.target.value })} />
            <Input placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            <Button type="submit" disabled={creating} className="w-full h-11">{creating ? "Creating..." : "Create Shipment"}</Button>
          </form>
        </div>
      )}
    </div>
  );
}