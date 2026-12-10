import { useState, useEffect } from "react";
import { io } from "socket.io-client";
import { MapPin, Truck, RefreshCw, Radio } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import api from "@/api/api";

export default function LiveTracking() {
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [connected, setConnected] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [liveLogs, setLiveLogs] = useState([]);

  const addLog = (msg) => {
    setLiveLogs(prev => [{ time: new Date().toLocaleTimeString("en-IN"), msg }, ...prev].slice(0, 5));
  };

  const load = async () => {
    try {
      const res = await api.get("/shipments");
      const list = res.data.data?.shipments || res.data.data || [];
      if (Array.isArray(list)) setShipments(list);
    } catch (e) { console.log(e.message); }
    setLoading(false);
  };

  useEffect(() => {
    load();

    // 🔥 Socket Connect - Backend se Live suno!
    const socket = io("http://localhost:5000");

    socket.on("connect", () => {
      setConnected(true);
      console.log("🟢 Socket Connected:", socket.id);
      addLog("Live Tracking Connected ✅");
    });

    socket.on("disconnect", () => {
      setConnected(false);
      addLog("Disconnected 🔴");
    });

    // 🔥 Naya shipment bana - List me upar add karo - Bina reload!
    socket.on("shipment:created", (newShipment) => {
      console.log("📦 New Shipment:", newShipment);
      setShipments(prev => [newShipment, ...prev]);
      setLastUpdated(new Date());
      addLog(`New Shipment Created: ${newShipment._id?.slice(-6)}`);
    });

    // 🔥 Status change hua - List me update karo - Bina reload!
    socket.on("shipment:update", (updated) => {
      console.log("🔥 Shipment Updated:", updated);
      setShipments(prev => prev.map(s => {
        const id = s._id || s.id;
        const updatedId = updated._id || updated.id;
        return id === updatedId ? { ...s, ...updated } : s;
      }));
      setLastUpdated(new Date());
      addLog(`Shipment Updated: ${updated._id?.slice(-6)} → ${updated.status}`);
    });

    // 📍 Vehicle location - Baad me Map ke liye
    socket.on("vehicle:location", (data) => {
      console.log("📍 Vehicle Moved:", data);
      setLastUpdated(new Date());
      addLog(`Vehicle Moved: ${data.vehicleId}`);
    });

    return () => socket.disconnect();
  }, []);

  const getStatusColor = (status) => {
    if (status === "delivered") return "bg-[#DCFCE7] text-[#15803D]";
    if (status === "in_transit") return "bg-[#DBEAFE] text-[#1D4ED8]";
    if (status === "assigned") return "bg-[#FEF3C7] text-[#92400E]";
    if (status === "cancelled") return "bg-[#FEE2E2] text-[#DC2626]";
    return "bg-[#F1F5F9] text-[#475569]";
  };

  if (loading) return <div className="p-6 text-center">Loading Live Tracking...</div>;

  return (
    <div className="space-y-5 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl flex items-center gap-2">
            <Radio className="w-7 h-7 text-[#2563EB]" /> Live Tracking
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Real-time - Bina reload ke update hoga!</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge className={connected ? "bg-[#DCFCE7] text-[#15803D]" : "bg-[#FEE2E2] text-[#DC2626]"}>
            <span className={`w-2 h-2 rounded-full mr-1 ${connected ? "bg-green-500 animate-pulse" : "bg-red-500"}`}></span>
            {connected ? "LIVE Connected" : "Disconnected"}
          </Badge>
          <Button size="sm" variant="outline" onClick={load}><RefreshCw className="w-4 h-4 mr-1" /> Refresh</Button>
        </div>
      </div>

      <div className="text-xs text-muted-foreground">
        Last Updated: {lastUpdated.toLocaleTimeString("en-IN")} • Total: {shipments.length} shipments • Socket: {connected ? "ON" : "OFF"}
      </div>

      {/* Live Logs */}
      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-sm">🔴 Live Activity</CardTitle></CardHeader>
        <CardContent>
          {liveLogs.length === 0 ? <p className="text-xs text-muted-foreground">Abhi tak koi live update nahi aaya - Koi shipment update karo, yahan turant dikhega!</p> : liveLogs.map((l, i) => (
            <div key={i} className="text-xs py-1 border-b last:border-0 flex gap-2"><span className="text-muted-foreground">{l.time}</span><span>{l.msg}</span></div>
          ))}
        </CardContent>
      </Card>

      {/* Shipments List */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {shipments.length === 0 ? (
          <Card className="col-span-full"><CardContent className="p-6 text-center text-sm text-muted-foreground">Koi shipment nahi hai!</CardContent></Card>
        ) : shipments.map((s) => (
          <Card key={s._id || s.id}>
            <CardContent className="p-4 space-y-2">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-2"><Truck className="w-5 h-5 text-[#2563EB]" /><span className="font-bold text-sm">#{String(s._id || s.id).slice(-6)}</span></div>
                <Badge className={getStatusColor(s.status)}>{s.status}</Badge>
              </div>
              <div className="text-xs text-muted-foreground flex gap-1"><MapPin className="w-3 h-3" /> {s.origin?.city || s.origin || "Delhi"} → {s.destination?.city || s.destination || "Mumbai"}</div>
              <div className="text-xs">Vehicle: {s.vehicle?.vehicleNumber || "Not Assigned"} • Driver: {s.driver?.name || "Not Assigned"}</div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}