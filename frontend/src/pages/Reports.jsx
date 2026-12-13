import { useState, useEffect, useMemo } from "react";
import { Calendar, Download, TrendingUp, Package, CheckCircle, IndianRupee } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import api from "@/api/api";

export default function Reports() {
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState("30");

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get("/shipments");
        const raw = res.data.data?.shipments || res.data.data || res.data.shipments || res.data || [];
        setShipments(Array.isArray(raw) ? raw : []);
      } catch (e) { console.error(e); } finally { setLoading(false); }
    };
    load();
  }, []);

  const filtered = useMemo(() => {
    if (dateRange === "all") return shipments;
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - Number(dateRange));
    return shipments.filter((s) => !s.createdAt || new Date(s.createdAt) >= cutoff);
  }, [shipments, dateRange]);

  const total = filtered.length;
  const delivered = filtered.filter((s) => (s.status || "").toLowerCase() === "delivered").length;
  const inTransit = filtered.filter((s) => ["intransit", "in_transit", "assigned"].includes((s.status || "").toLowerCase())).length;
  const pending = filtered.filter((s) => (s.status || "").toLowerCase() === "pending").length;
  const deliveredPct = total ? Math.round((delivered / total) * 100) : 0;
  const revenue = filtered.reduce((sum, s) => sum + (Number(s.cargo?.weight || s.weight || 10) * 15), 0);
  const gst = Math.round(revenue * 0.18);

  const topRoutes = useMemo(() => {
    const map = {};
    filtered.forEach((s) => {
      const o = typeof s.origin === "object" ? (s.origin?.city || "") : (s.origin || "");
      const d = typeof s.destination === "object" ? (s.destination?.city || "") : (s.destination || "");
      const key = `${o} → ${d}`;
      if (o && d) map[key] = (map[key] || 0) + 1;
    });
    return Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 5);
  }, [filtered]);

  const exportCSV = () => {
    const rows = [["Tracking ID", "Origin", "Destination", "Status", "Weight", "Date"]];
    filtered.forEach((s) => {
      const o = typeof s.origin === "object" ? s.origin?.city : s.origin;
      const d = typeof s.destination === "object" ? s.destination?.city : s.destination;
      rows.push([s.trackingId || s._id, o, d, s.status, s.cargo?.weight || s.weight || "", s.createdAt ? new Date(s.createdAt).toLocaleDateString("en-IN") : ""]);
    });
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `logicraft-report-${dateRange}days.csv`;
    a.click();
  };

  if (loading) return <div className="p-6 text-center">Loading reports...</div>;

  return (
    <div className="space-y-5 p-4 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">Reports</h1>
          <p className="mt-1 text-sm text-muted-foreground">Business performance, revenue & delivery insights.</p>
        </div>
        <div className="flex gap-2">
          <select value={dateRange} onChange={(e) => setDateRange(e.target.value)} className="h-11 rounded-lg border bg-card px-3 text-sm">
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
            <option value="all">All Time</option>
          </select>
          <Button onClick={exportCSV} className="h-11 gap-2"><Download className="h-4 w-4" /> Export CSV</Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card className="p-5"><div className="flex items-center gap-2 text-sm text-muted-foreground"><Package className="h-4 w-4 text-[#2563EB]" /> Total Shipments</div><div className="mt-2 text-3xl font-bold">{total}</div><div className="text-xs text-muted-foreground">In selected period</div></Card>
        <Card className="p-5"><div className="flex items-center gap-2 text-sm text-muted-foreground"><CheckCircle className="h-4 w-4 text-[#16A34A]" /> Delivered %</div><div className="mt-2 text-3xl font-bold">{deliveredPct}%</div><div className="text-xs text-muted-foreground">{delivered} of {total} delivered</div></Card>
        <Card className="p-5"><div className="flex items-center gap-2 text-sm text-muted-foreground"><TrendingUp className="h-4 w-4 text-[#F59E0B]" /> In Transit / Pending</div><div className="mt-2 text-3xl font-bold">{inTransit + pending}</div><div className="text-xs text-muted-foreground">{inTransit} in transit • {pending} pending</div></Card>
        <Card className="p-5"><div className="flex items-center gap-2 text-sm text-muted-foreground"><IndianRupee className="h-4 w-4 text-[#16A34A]" /> Revenue (Est.)</div><div className="mt-2 text-3xl font-bold">₹{revenue.toLocaleString("en-IN")}</div><div className="text-xs text-muted-foreground">+ GST ₹{gst.toLocaleString("en-IN")} = ₹{(revenue + gst).toLocaleString("en-IN")}</div></Card>
      </div>

      {/* Delivered Progress + Top Routes */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="p-5">
          <h3 className="font-bold">Delivery Performance</h3>
          <div className="mt-4 space-y-3">
            {[{ label: "Delivered", val: delivered, color: "#16A34A" }, { label: "In Transit", val: inTransit, color: "#2563EB" }, { label: "Pending", val: pending, color: "#F59E0B" }].map((x) => (
              <div key={x.label}>
                <div className="flex justify-between text-sm"><span>{x.label}</span><span className="font-medium">{x.val} ({total ? Math.round((x.val / total) * 100) : 0}%)</span></div>
                <div className="mt-1 h-2.5 rounded-full bg-[#F1F5F9]"><div className="h-2.5 rounded-full" style={{ width: `${total ? (x.val / total) * 100 : 0}%`, background: x.color }} /></div>
              </div>
            ))}
          </div>
        </Card>
        <Card className="p-5">
          <h3 className="font-bold">Top Routes</h3>
          <div className="mt-4 space-y-2">
            {topRoutes.length === 0 && <p className="text-sm text-muted-foreground">No data in this period.</p>}
            {topRoutes.map(([route, count], i) => (
              <div key={route} className="flex items-center justify-between rounded-lg border p-3 text-sm"><span><b>#{i + 1}</b> {route}</span><span className="rounded-full bg-[#EFF6FF] px-2 py-0.5 text-xs font-medium text-[#2563EB]">{count} shipments</span></div>
            ))}
          </div>
        </Card>
      </div>

      {/* Recent Table */}
      <Card className="overflow-hidden">
        <div className="border-b p-4 font-bold">Recent Shipments in Period ({filtered.length})</div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b bg-[#F8FAFC] text-left text-xs text-muted-foreground"><th className="p-3">Tracking ID</th><th className="p-3">Route</th><th className="p-3">Status</th><th className="p-3">Date</th></tr></thead>
            <tbody>
              {filtered.slice(0, 10).map((s) => {
                const o = typeof s.origin === "object" ? s.origin?.city : s.origin;
                const d = typeof s.destination === "object" ? s.destination?.city : s.destination;
                return <tr key={s._id || s.trackingId} className="border-b"><td className="p-3 font-medium">{s.trackingId || s._id?.slice(-6)}</td><td className="p-3">{o} → {d}</td><td className="p-3">{s.status}</td><td className="p-3">{s.createdAt ? new Date(s.createdAt).toLocaleDateString("en-IN") : "—"}</td></tr>;
              })}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && <p className="p-6 text-center text-sm text-muted-foreground">No shipments in this period.</p>}
      </Card>
    </div>
  );
}