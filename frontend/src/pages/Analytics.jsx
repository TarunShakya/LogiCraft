import { useState, useEffect } from "react";
import { Calendar, ChevronDown } from "lucide-react";
import { kpis as mockKpis, deliveryTrend as mockTrend, fleet as mockFleet, topRoutes as mockRoutes, fuel as mockFuel } from "@/data/analytics";
import KpiCards from "@/components/analytics/KpiCards";
import DeliveryTrend from "@/components/analytics/DeliveryTrend";
import FleetUtilization from "@/components/analytics/FleetUtilization";
import TopRoutes from "@/components/analytics/TopRoutes";
import FuelConsumption from "@/components/analytics/FuelConsumption";
import api from "@/api/api"; // <-- 1. ADD

export default function Analytics() {
  const [kpis, setKpis] = useState(mockKpis);
  const [deliveryTrend, setDeliveryTrend] = useState(mockTrend);
  const [fleet, setFleet] = useState(mockFleet);
  const [topRoutes, setTopRoutes] = useState(mockRoutes);
  const [fuel, setFuel] = useState(mockFuel);
  const [loading, setLoading] = useState(true);

  // <-- 2. Backend se fetch
  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await api.get("/shipments/stats/dashboard");
        console.log("ANALYTICS API:", res.data);
        
        if (res.data.data) {
          const d = res.data.data;
          // Tumhara getDashboardStats: { shipments: { total, pending, assigned, in_transit, delivered, cancelled }, vehicles: { total, available, on_trip } }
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
          // Fleet ke liye
          if (d.vehicles) {
            setFleet([
              { name: "Available", value: d.vehicles.available || 0 },
              { name: "On Trip", value: d.vehicles.on_trip || 0 },
              { name: "Total", value: d.vehicles.total || 0 }
            ]);
          }
        }
      } catch (err) {
        console.error("Analytics fetch fail - mock dikhega", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);
  if (loading) {
    return <div className="p-6 text-center">Loading analytics...</div>;
  }

  return (
    <div className="space-y-5 p-4 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold leading-tight sm:text-3xl">Analytics</h1>
          <p className="mt-1 text-sm text-muted-foreground">Deliveries, fleet usage and fuel costs at a glance.</p>
        </div>
        <button type="button" className="flex h-11 w-full items-center gap-2 rounded-lg border bg-card px-3.5 text-sm sm:w-auto">
          <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="flex-1 whitespace-nowrap text-left">Apr 28, 2025 – May 4, 2025</span>
          <ChevronDown className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
        </button>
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