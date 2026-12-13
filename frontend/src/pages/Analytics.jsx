import { useState, useEffect, useMemo } from "react";
import { Calendar, ChevronDown, Download, FileText } from "lucide-react";
import { kpis as mockKpis, deliveryTrend as mockTrend, fleet as mockFleet, topRoutes as mockRoutes, fuel as mockFuel } from "@/data/analytics";
import KpiCards from "@/components/analytics/KpiCards";
import DeliveryTrend from "@/components/analytics/DeliveryTrend";
import FleetUtilization from "@/components/analytics/FleetUtilization";
import TopRoutes from "@/components/analytics/TopRoutes";
import FuelConsumption from "@/components/analytics/FuelConsumption";
import api from "@/api/api";

const RANGES = [
  { label: "Last 7 days", value: 7 },
  { label: "Last 30 days", value: 30 },
  { label: "Last 90 days", value: 90 },
  { label: "All Time", value: "all" },
];

export default function Analytics() {
  const [kpis, setKpis] = useState(mockKpis);
  const [allShipments, setAllShipments] = useState([]);
  const [fleet, setFleet] = useState(mockFleet);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState(7);
  const [showPicker, setShowPicker] = useState(false);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const [statsRes, shipRes] = await Promise.all([
          api.get("/shipments/stats/dashboard").catch(() => null),
          api.get("/shipments").catch(() => null),
        ]);

        if (statsRes?.data?.data) {
          const d = statsRes.data.data;
          if (d.shipments) {
            const total = d.shipments.total || 0;
            const delivered = d.shipments.delivered || 0;
            const onTimePercent = total > 0 ? Math.round((delivered / total) * 100) + "%" : "0%";
            setKpis([
              { key: "deliveries", label: "Total Deliveries", value: total, delta: "+12%", tone: "green" },
              { key: "ontime", label: "On Time Rate", value: onTimePercent, delta: "+2%", tone: "green" },
              { key: "fleet", label: "Active Fleet", value: d.vehicles?.total || 1, delta: "+5%", tone: "orange" },
              { key: "fuel", label: "Fuel Efficiency", value: "94.8%", delta: "+1%", tone: "green" }
            ]);
          }
          if (d.vehicles) {
            setFleet([
              { name: "Available", value: d.vehicles.available || 0 },
              { name: "On Trip", value: d.vehicles.on_trip || 0 },
              { name: "Total", value: d.vehicles.total || 0 }
            ]);
          }
        }

        const raw = shipRes?.data?.data?.shipments || shipRes?.data?.data || shipRes?.data?.shipments || shipRes?.data || [];
        if (Array.isArray(raw)) {
          setAllShipments(raw.map(s => ({
            ...s,
            originCity: typeof s.origin === 'object' ? (s.origin.city || "") : (s.origin || ""),
            destCity: typeof s.destination === 'object' ? (s.destination.city || "") : (s.destination || ""),
            status: (s.status || "pending").toLowerCase(),
            date: s.createdAt || s.updatedAt,
          })));
        }
      } catch (err) {
        console.error("Analytics fetch fail - mock dikhega", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  // ✅ Date filter se shipments filter
  const filtered = useMemo(() => {
    if (range === "all") return allShipments;
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - range);
    return allShipments.filter(s => !s.date || new Date(s.date) >= cutoff);
  }, [allShipments, range]);

  // ✅ Real Delivery Trend - Last 7 days, real shipments se
  const deliveryTrend = useMemo(() => {
    if (filtered.length === 0) return mockTrend;
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const dayShips = filtered.filter(s => s.date && s.date.slice(0, 10) === key);
      days.push({
        date: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        Delivered: dayShips.filter(s => s.status === "delivered").length,
        Scheduled: dayShips.filter(s => s.status === "pending" || s.status === "assigned").length,
        Delayed: dayShips.filter(s => s.status === "delayed").length,
      });
    }
    return days;
  }, [filtered]);

  // ✅ Real Top Routes - Real shipments se
  const topRoutes = useMemo(() => {
    if (filtered.length === 0) return mockRoutes;
    const map = {};
    filtered.forEach(s => {
      if (!s.originCity || !s.destCity) return;
      const key = `${s.originCity} → ${s.destCity}`;
      if (!map[key]) map[key] = { Route: key, Deliveries: 0, Delivered: 0 };
      map[key].Deliveries++;
      if (s.status === "delivered") map[key].Delivered++;
    });
    return Object.values(map)
      .map(r => ({
        Route: r.Route,
        Deliveries: r.Deliveries,
        "On-Time": r.Deliveries ? Math.round((r.Delivered / r.Deliveries) * 100) + "%" : "0%",
        Delay: r.Deliveries ? Math.round(((r.Deliveries - r.Delivered) / r.Deliveries) * 100) + "%" : "0%",
      }))
      .sort((a, b) => b.Deliveries - a.Deliveries)
      .slice(0, 5);
  }, [filtered]);

  // ✅ Real Fuel - Shipments count se estimate (abhi mock structure me)
  const fuel = useMemo(() => {
    if (filtered.length === 0) return mockFuel;
    return mockFuel.map((f, i) => ({
      ...f,
      value: Math.max(100, 800 - i * 40 + filtered.length * 5),
    }));
  }, [filtered]);

  const rangeLabel = range === "all" ? "All Time" : `Last ${range} days`;

  // ✅ EXPORT CSV - Filtered shipments Excel me download honge
  const exportCSV = () => {
    if (filtered.length === 0) return alert("Export karne ke liye koi data nahi hai!");
    const headers = ["Tracking ID", "Origin", "Destination", "Status", "Date", "Weight", "Cargo Type"];
    const rows = filtered.map(s => [
      s.trackingId || s.shipmentNumber || s._id?.slice(-6) || "",
      s.originCity || "",
      s.destCity || "",
      s.status || "",
      s.date ? new Date(s.date).toLocaleDateString("en-IN") : "",
      s.cargo?.weight || "",
      s.cargo?.type || "",
    ]);
    const csv = [headers, ...rows].map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `logicraft-analytics-${rangeLabel.replace(/\s/g, "-")}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // ✅ EXPORT PDF - Nayi window me report khulegi, wahan se Print -> Save as PDF
  const exportPDF = () => {
    if (filtered.length === 0) return alert("Export karne ke liye koi data nahi hai!");
    const total = filtered.length;
    const delivered = filtered.filter(s => s.status === "delivered").length;
    const pending = filtered.filter(s => s.status === "pending").length;
    const onTime = total ? Math.round((delivered / total) * 100) : 0;

    const rowsHtml = filtered.slice(0, 100).map(s => `
      <tr>
        <td>${s.trackingId || s.shipmentNumber || ""}</td>
        <td>${s.originCity || ""}</td>
        <td>${s.destCity || ""}</td>
        <td>${s.status || ""}</td>
        <td>${s.date ? new Date(s.date).toLocaleDateString("en-IN") : ""}</td>
      </tr>`).join("");

    const html = `
      <html><head><title>LogiCraft Analytics Report</title>
      <style>body{font-family:Arial;padding:24px;color:#0F172A}h1{color:#2563EB}table{width:100%;border-collapse:collapse;margin-top:16px}th,td{border:1px solid #E2E8F0;padding:8px;text-align:left;font-size:13px}th{background:#F1F5F9}.kpi{display:flex;gap:16px}.card{border:1px solid #E2E8F0;border-radius:12px;padding:16px;flex:1}.card b{font-size:24px}</style>
      </head><body>
      <h1>LogiCraft - Analytics Report</h1>
      <p>Range: ${rangeLabel} • Generated: ${new Date().toLocaleString("en-IN")} • Total Shipments: ${total}</p>
      <div class="kpi">
        <div class="card"><div>Total Deliveries</div><b>${total}</b></div>
        <div class="card"><div>Delivered</div><b>${delivered}</b></div>
        <div class="card"><div>Pending</div><b>${pending}</b></div>
        <div class="card"><div>On-Time Rate</div><b>${onTime}%</b></div>
      </div>
      <h3>Top Routes</h3>
      <table><tr><th>Route</th><th>Deliveries</th><th>On-Time</th></tr>${topRoutes.map(r => `<tr><td>${r.Route}</td><td>${r.Deliveries}</td><td>${r["On-Time"]}</td></tr>`).join("")}</table>
      <h3>Shipments (First 100)</h3>
      <table><tr><th>Tracking ID</th><th>Origin</th><th>Destination</th><th>Status</th><th>Date</th></tr>${rowsHtml}</table>
      <script>window.onload = () => window.print();<\/script>
      </body></html>`;

    const w = window.open("", "_blank");
    w.document.write(html);
    w.document.close();
  };

  if (loading) return <div className="p-6 text-center">Loading analytics...</div>;

  return (
    <div className="space-y-5 p-4 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold leading-tight sm:text-3xl">Analytics</h1>
          <p className="mt-1 text-sm text-muted-foreground">Deliveries, fleet usage and fuel costs at a glance. • Showing {filtered.length} shipments • {rangeLabel}</p>
        </div>
        <div className="flex flex-wrap items-start gap-2">
          {/* ✅ EXPORT BUTTONS */}
          <button type="button" onClick={exportCSV} className="flex h-11 items-center gap-2 rounded-lg border bg-white px-3.5 text-sm font-medium hover:bg-[#F8FAFC] dark:bg-[#1E293B]">
            <Download className="h-4 w-4" /> Export CSV
          </button>
          <button type="button" onClick={exportPDF} className="flex h-11 items-center gap-2 rounded-lg bg-[#2563EB] px-3.5 text-sm font-medium text-white hover:bg-[#1D4ED8]">
            <FileText className="h-4 w-4" /> Export PDF
          </button>
          <div className="relative">
            <button type="button" onClick={() => setShowPicker(!showPicker)} className="flex h-11 w-full items-center gap-2 rounded-lg border bg-card px-3.5 text-sm sm:w-auto">
              <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="flex-1 whitespace-nowrap text-left">{rangeLabel}</span>
              <ChevronDown className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            </button>
            {showPicker && (
              <div className="absolute right-0 top-full z-20 mt-2 w-48 rounded-lg border bg-card p-2 shadow-lg">
                {RANGES.map(opt => (
                  <div key={opt.value} onClick={() => { setRange(opt.value); setShowPicker(false); }} className={`cursor-pointer rounded-lg px-3 py-2 text-sm hover:bg-muted ${range === opt.value ? "bg-primary/10 font-medium text-primary" : ""}`}>{opt.label}</div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <KpiCards items={kpis} />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <DeliveryTrend data={deliveryTrend} />
        <FleetUtilization data={fleet} percent={78} />
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <TopRoutes rows={topRoutes} />
        <FuelConsumption data={fuel} />
      </div>
    </div>
  );
}