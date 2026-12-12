import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import api from "@/api/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Truck, Package, Clock, CheckCircle, Calendar, FileText, MapPin, Users, X, Lock } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip, PieChart, Pie, Cell } from "recharts";
import { useAuth } from "../context/AuthContext";
import { useGlobalSearch } from "@/context/SearchContext";

const getCurrentWeek = () => {
  const today = new Date();
  const day = today.getDay();
  const monday = new Date(today);
  monday.setDate(today.getDate() - ((day + 6) % 7));
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  const opts = { month: "short", day: "numeric", year: "numeric" };
  return `${monday.toLocaleDateString("en-US", opts)} - ${sunday.toLocaleDateString("en-US", opts)}`;
};

export default function Overview() {
  const { user } = useAuth();
  const { globalQuery } = useGlobalSearch();

  // ✅ RBAC - Role ko lowercase karke compare karo (Admin / ADMIN / admin sab chalega)
  const role = (user?.role || "").toLowerCase();
  const isAdmin = role === "admin";
  const isDispatcher = role === "dispatcher";
  const isDriver = role === "driver";
  const isViewer = role === "viewer" || role === "user";

  const canCreate = isAdmin || isDispatcher;
  const canViewAnalytics = isAdmin || isDispatcher;
  const canAssignDriver = isAdmin || isDispatcher; // 🔥 Sirf Admin + Dispatcher assign kar sakta hai
  const canViewDrivers = isAdmin || isDispatcher; // Driver / Viewer ko drivers list bhi nahi

  const [dateRange, setDateRange] = useState("7");
  const [showPicker, setShowPicker] = useState(false);
  const [allShipments, setAllShipments] = useState([]);
  const [allVehicles, setAllVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const navigate = useNavigate();
  const [stats, setStats] = useState({ totalVehicles: 0, totalShipments: 0, delayed: 0, onTimeRate: 0 });
  const [recent, setRecent] = useState([]);

  // ✅ Assign Driver Modal
  const [showAssign, setShowAssign] = useState(false);
  const [assignShipmentId, setAssignShipmentId] = useState("");
  const [assignDriverId, setAssignDriverId] = useState("");
  const [assignVehicleId, setAssignVehicleId] = useState("");
  const [assigning, setAssigning] = useState(false);
  const [assignMsg, setAssignMsg] = useState("");

  const loadAll = async () => {
    try {
      const r2 = await api.get("/shipments");
      const list = r2.data.data?.shipments || r2.data.data || [];
      if (Array.isArray(list)) { setAllShipments(list); setRecent(list.slice(0, 5)); }
    } catch (e) {}
    try {
      const vRes = await api.get("/vehicles");
      const vList = vRes.data.data?.vehicles || vRes.data.data || [];
      if (Array.isArray(vList)) setAllVehicles(vList);
    } catch (e) {}
    // ✅ RBAC: Drivers list sirf Admin/Dispatcher hi fetch karega
    if (canViewDrivers) {
      try {
        const dRes = await api.get("/drivers");
        const dList = dRes.data.data?.drivers || dRes.data.data || [];
        if (Array.isArray(dList)) setDrivers(dList);
      } catch (e) {}
    }
    try {
      const res = await api.get("/shipments/stats/dashboard");
      const d = res.data.data || {};
      const s = d.shipments || {};
      const v = d.vehicles || {};
      if (s.total !== undefined) {
        setStats({
          totalVehicles: v.total ?? 0,
          totalShipments: s.total ?? 0,
          delayed: s.pending ?? 0,
          onTimeRate: s.total ? Math.round((s.delivered / s.total) * 1000) / 10 : 0,
        });
      }
    } catch (e) {}
  };

  useEffect(() => { loadAll(); }, []);

  const filteredShipments = useMemo(() => {
    let list = [...allShipments];
    if (dateRange !== "all") {
      const days = parseInt(dateRange);
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - days);
      list = list.filter(s => new Date(s.createdAt || s.updatedAt) >= cutoff);
    }
    const q = (globalQuery || "").trim().toLowerCase();
    if (q) {
      list = list.filter(s => {
        const origin = typeof s.origin === "object" ? s.origin?.city : s.origin;
        const dest = typeof s.destination === "object" ? s.destination?.city : s.destination;
        return [s.trackingId || "", origin || "", dest || "", s.status || ""].some(x => x.toLowerCase().includes(q));
      });
    }
    // ✅ RBAC: Driver ko sirf apni shipments dikhengi
    if (isDriver && user?._id) {
      list = list.filter(s => {
        const dId = typeof s.driver === "object" ? s.driver?._id : s.driver;
        const adId = typeof s.assignedDriver === "object" ? s.assignedDriver?._id : s.assignedDriver;
        return String(dId) === String(user._id) || String(adId) === String(user._id);
      });
    }
    return list;
  }, [allShipments, dateRange, globalQuery, isDriver, user?._id]);

  useEffect(() => {
    setRecent(filteredShipments.slice(0, 5));
    if (dateRange !== "all" || globalQuery) {
      setStats(prev => ({
        ...prev,
        totalShipments: filteredShipments.length,
        delayed: filteredShipments.filter(s => s.status === 'pending').length,
        onTimeRate: filteredShipments.length ? Math.round((filteredShipments.filter(s => s.status === 'delivered').length / filteredShipments.length) * 1000) / 10 : 0,
      }));
    }
  }, [filteredShipments, dateRange, globalQuery]);

  const trendData = useMemo(() => {
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    return days.map((day, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      const key = d.toISOString().slice(0, 10);
      const count = allShipments.filter(s => (s.createdAt || s.updatedAt || "").slice(0, 10) === key).length;
      return { day, value: count };
    });
  }, [allShipments]);

  const fleetData = useMemo(() => {
    const total = allVehicles.length || stats.totalVehicles || 1;
    const active = allVehicles.filter(v => ["available", "active", "onroute", "on_trip"].includes((v.status || "").toLowerCase())).length;
    const maintenance = allVehicles.filter(v => (v.status || "").toLowerCase() === "maintenance").length;
    const idle = Math.max(total - active - maintenance, 0);
    return [
      { name: "Active", value: active, color: "#16A34A" },
      { name: "Idle", value: idle, color: "#3B82F6" },
      { name: "Maintenance", value: maintenance, color: "#F59E0B" },
      { name: "Out of Service", value: 0, color: "#EF4444" },
    ];
  }, [allVehicles, stats.totalVehicles]);

  const totalVehiclesReal = allVehicles.length || stats.totalVehicles;
  const activeCount = fleetData[0].value;
  const activePct = totalVehiclesReal ? Math.round((activeCount / totalVehiclesReal) * 100) : 0;

  const unassignedShipments = useMemo(
    () => allShipments.filter(s => !s.driver && !s.assignedDriver && ["pending", "created"].includes((s.status || "pending").toLowerCase())),
    [allShipments]
  );

  const openAssign = () => {
    // ✅ RBAC Guard 1: Modal kholne se pehle
    if (!canAssignDriver) {
      alert(`Access Denied: ${role || "viewer"} ko Assign Driver ki permission nahi hai. Sirf Admin / Dispatcher assign kar sakta hai.`);
      return;
    }
    setAssignMsg("");
    setAssignShipmentId(unassignedShipments[0]?._id || allShipments[0]?._id || "");
    setAssignDriverId("");
    setAssignVehicleId("");
    setShowAssign(true);
  };

  const handleAssignDriver = async () => {
    // ✅ RBAC Guard 2: Assign dabane se pehle - Frontend bypass bhi nahi kar payega
    if (!canAssignDriver) {
      setAssignMsg("❌ Access Denied: Tumhe Assign Driver ki permission nahi hai.");
      return;
    }
    if (!assignShipmentId) return setAssignMsg("❌ Pehle shipment select karo");
    if (!assignDriverId) return setAssignMsg("❌ Pehle driver select karo");
    setAssigning(true);
    setAssignMsg("");
    try {
      await api.put(`/shipments/${assignShipmentId}/assign`, {
        driverId: assignDriverId,
        driver: assignDriverId,
        vehicleId: assignVehicleId || undefined,
        vehicle: assignVehicleId || undefined,
        status: "assigned",
      });
      setAssignMsg("✅ Driver assign ho gaya!");
    } catch (e1) {
      // Agar backend me 403 aaya - Matlab backend RBAC ne rok diya
      if (e1.response?.status === 403) {
        setAssignMsg("❌ Access Denied (Backend): Tumhara role assign nahi kar sakta.");
        setAssigning(false);
        return;
      }
      try {
        await api.put(`/shipments/${assignShipmentId}`, {
          driver: assignDriverId,
          assignedDriver: assignDriverId,
          vehicle: assignVehicleId || undefined,
          assignedVehicle: assignVehicleId || undefined,
          status: "assigned",
        });
        setAssignMsg("✅ Driver assign ho gaya!");
      } catch (e2) {
        if (e2.response?.status === 403) setAssignMsg("❌ Access Denied (Backend): Tumhara role assign nahi kar sakta.");
        else setAssignMsg(`❌ Assign fail: ${e2.response?.data?.message || e2.message}`);
        setAssigning(false);
        return;
      }
    }
    setAssigning(false);
    await loadAll();
    setTimeout(() => setShowAssign(false), 800);
  };

  return (
    <div className="space-y-4 sm:space-y-6 w-full max-w-full overflow-hidden">
      <div className="flex flex-col gap-3 sm:flex-row sm:justify-between sm:items-center">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-[#0F172A] dark:text-white truncate">Good morning, {user?.name || 'Tarun'}!</h1>
          <p className="text-xs sm:text-sm text-[#64748B] dark:text-[#94A3B8] mt-1 line-clamp-2">Here&apos;s what&apos;s happening with your logistics operations today. • {filteredShipments.length} shipments • Role: <b className="uppercase">{role || "viewer"}</b> {globalQuery && `• Search: ${globalQuery}`}</p>
        </div>
        <div className="relative">
          <div onClick={() => setShowPicker(!showPicker)} className="flex items-center gap-2 bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] dark:text-white rounded-lg px-3 sm:px-4 py-2 text-xs sm:text-sm shadow-sm shrink-0 w-fit cursor-pointer hover:bg-[#F8FAFC] dark:hover:bg-[#334155]">
            <Calendar className="w-4 h-4 shrink-0" />
            <span className="whitespace-nowrap text-xs sm:text-sm">{dateRange === "7" ? "Last 7 days" : dateRange === "30" ? "Last 30 days" : dateRange === "90" ? "Last 90 days" : "All Time"} • {getCurrentWeek()}</span>
            <span>▼</span>
          </div>
          {showPicker && (
            <div className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-lg shadow-lg z-20 p-2">
              {[{ label: "Last 7 days", value: "7" }, { label: "Last 30 days", value: "30" }, { label: "Last 90 days", value: "90" }, { label: "All Time", value: "all" }].map((opt) => (
                <div key={opt.value} onClick={() => { setDateRange(opt.value); setShowPicker(false) }} className={`px-3 py-2 text-xs sm:text-sm rounded-lg cursor-pointer hover:bg-[#F1F5F9] dark:hover:bg-[#334155] ${dateRange === opt.value ? 'bg-[#DBEAFE] text-[#2563EB] font-medium' : 'dark:text-white'}`}>{opt.label}</div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-4 sm:gap-6">
        <div className="xl:col-span-3 space-y-4 sm:space-y-6 min-w-0">
          <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <Card className="min-w-0"><CardContent className="p-3 sm:p-5 flex gap-3 sm:gap-4"><div className="w-10 h-10 sm:w-12 sm:h-12 bg-[#DBEAFE] rounded-full flex items-center justify-center shrink-0"><Truck className="w-5 h-5 sm:w-6 sm:h-6 text-[#2563EB]" /></div><div className="min-w-0 flex-1"><div className="text-xs text-[#64748B] dark:text-[#94A3B8] truncate">Total Vehicles</div><div className="text-lg sm:text-xl font-bold">{totalVehiclesReal}</div><div className="text-xs text-[#16A34A] mt-0.5 truncate">Real fleet</div></div></CardContent></Card>
            <Card className="min-w-0"><CardContent className="p-3 sm:p-5 flex gap-3 sm:gap-4"><div className="w-10 h-10 sm:w-12 sm:h-12 bg-[#DCFCE7] rounded-full flex items-center justify-center shrink-0"><Package className="w-5 h-5 sm:w-6 sm:h-6 text-[#16A34A]" /></div><div className="min-w-0 flex-1"><div className="text-xs text-[#64748B] dark:text-[#94A3B8] truncate">Deliveries</div><div className="text-lg sm:text-xl font-bold">{stats.totalShipments}</div><div className="text-xs text-[#16A34A] mt-0.5 truncate">Real shipments</div></div></CardContent></Card>
            <Card className="min-w-0"><CardContent className="p-3 sm:p-5 flex gap-3 sm:gap-4"><div className="w-10 h-10 sm:w-12 sm:h-12 bg-[#FEE2E2] rounded-full flex items-center justify-center shrink-0"><Clock className="w-5 h-5 sm:w-6 sm:h-6 text-[#EF4444]" /></div><div className="min-w-0 flex-1"><div className="text-xs text-[#64748B] dark:text-[#94A3B8] truncate">Delayed</div><div className="text-lg sm:text-xl font-bold">{stats.delayed}</div><div className="text-xs text-[#EF4444] mt-0.5 truncate">Pending shipments</div></div></CardContent></Card>
            <Card className="min-w-0"><CardContent className="p-3 sm:p-5 flex gap-3 sm:gap-4"><div className="w-10 h-10 sm:w-12 sm:h-12 bg-[#DCFCE7] rounded-full flex items-center justify-center shrink-0"><CheckCircle className="w-5 h-5 sm:w-6 sm:h-6 text-[#16A34A]" /></div><div className="min-w-0 flex-1"><div className="text-xs text-[#64748B] dark:text-[#94A3B8] truncate">On-time Rate</div><div className="text-lg sm:text-xl font-bold">{stats.onTimeRate}%</div><div className="text-xs text-[#16A34A] mt-0.5 truncate">Real delivered %</div></div></CardContent></Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
            <Card className="lg:col-span-2 min-w-0 overflow-hidden">
              <CardHeader className="flex flex-row items-center justify-between pb-2 px-4 sm:px-6"><CardTitle className="text-sm sm:text-base">Deliveries Trend</CardTitle><div className="text-xs border border-[#E2E8F0] dark:border-[#334155] rounded-full px-2 sm:px-3 py-1 bg-white dark:bg-[#0F172A]">Last 7 days • Real</div></CardHeader>
              <CardContent className="px-2 sm:px-6">
                <div className="w-full" style={{ height: 280, minWidth: 0 }}>
                  <ResponsiveContainer width="100%" height={280}>
                    <AreaChart data={trendData} margin={{ top: 10, right: 5, left: -10, bottom: 0 }}>
                      <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 10 }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10 }} width={30} />
                      <Tooltip contentStyle={{ borderRadius: "12px", fontSize: "11px" }} />
                      <Area type="monotone" dataKey="value" stroke="#2563EB" strokeWidth={2.5} fill="#DBEAFE" fillOpacity={0.6} dot={{ r: 4, fill: "#2563EB", stroke: "#fff", strokeWidth: 2 }} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card className="min-w-0 overflow-hidden">
              <CardHeader className="pb-2 px-4 sm:px-6"><CardTitle className="text-sm sm:text-base">Live Fleet Map</CardTitle></CardHeader>
              <CardContent className="px-4 sm:px-6">
                <div className="w-full rounded-xl relative overflow-hidden border border-[#E2E8F0] dark:border-[#334155]" style={{ height: 220, minHeight: 220, background: "#E8F5E9" }}>
                  <div className="absolute inset-0" style={{ backgroundImage: "linear-gradient(#C8E6C9 1px, transparent 1px), linear-gradient(90deg, #C8E6C9 1px, transparent 1px)", backgroundSize: "30px 30px", opacity: 0.5 }} />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-xs bg-white dark:bg-[#1E293B] dark:text-white px-3 py-1 rounded-full border shadow-sm z-10">Delhi NCR - Live • {totalVehiclesReal} vehicles</div>
                  </div>
                  <div className="absolute top-[20%] left-[30%] w-3 h-3 bg-[#16A34A] rounded-full border-2 border-white animate-pulse z-10"></div>
                  <div className="absolute top-[35%] left-[60%] w-3 h-3 bg-[#2563EB] rounded-full border-2 border-white z-10"></div>
                  <div className="absolute top-[55%] left-[25%] w-3 h-3 bg-[#16A34A] rounded-full border-2 border-white animate-pulse z-10"></div>
                  <div className="absolute top-[30%] left-[75%] w-3 h-3 bg-[#EF4444] rounded-full border-2 border-white z-10"></div>
                  <div className="absolute top-[65%] left-[55%] w-3 h-3 bg-[#F59E0B] rounded-full border-2 border-white z-10"></div>
                  <div className="absolute top-[12%] left-[50%] w-3 h-3 bg-[#16A34A] rounded-full border-2 border-white animate-pulse z-10"></div>
                </div>
                <div className="flex flex-wrap gap-2 sm:gap-3 mt-3 text-xs">
                  <span className="flex items-center gap-1"><span className="w-2 h-2 bg-[#16A34A] rounded-full"></span>On Route ({activeCount})</span>
                  <span className="flex items-center gap-1"><span className="w-2 h-2 bg-[#2563EB] rounded-full"></span>Idle ({fleetData[1].value})</span>
                  <span className="flex items-center gap-1"><span className="w-2 h-2 bg-[#F59E0B] rounded-full"></span>Maint ({fleetData[2].value})</span>
                  <span className="flex items-center gap-1"><span className="w-2 h-2 bg-[#EF4444] rounded-full"></span>Delayed ({stats.delayed})</span>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
            <Card className="lg:col-span-2 min-w-0 overflow-hidden">
              <CardHeader className="flex flex-row justify-between items-center pb-2 px-4 sm:px-6"><CardTitle className="text-sm sm:text-base">Recent Shipments</CardTitle><span onClick={() => navigate("/shipments")} className="text-xs text-[#2563EB] cursor-pointer font-medium hover:underline">View All</span></CardHeader>
              <CardContent className="px-0 sm:px-6"><div className="overflow-x-auto -mx-4 sm:mx-0"><div className="min-w- px-4 sm:px-0"><table className="w-full text-xs sm:text-sm"><thead><tr className="text-xs text-[#64748B] bg-[#F8FAFC] dark:bg-[#0F172A] dark:text-[#94A3B8]"><th className="text-left py-2.5 px-3 rounded-l-lg">Tracking ID</th><th className="text-left">Origin</th><th className="text-left">Destination</th><th className="text-left">Status</th><th className="text-left rounded-r-lg">ETA</th></tr></thead><tbody>{recent.length === 0 ? (<tr><td colSpan="5" className="py-6 text-center text-[#64748B]">No shipments yet - Create one!</td></tr>) : (recent.map((s) => { const origin = typeof s.origin === "object" ? s.origin?.city : s.origin; const dest = typeof s.destination === "object" ? s.destination?.city : s.destination; const status = s.status || "pending"; const badgeColor = status === "delivered" ? "bg-[#DCFCE7] text-[#15803D]" : status === "in_transit" || status === "assigned" ? "bg-[#DBEAFE] text-[#1D4ED8]" : status === "cancelled" ? "bg-[#FEE2E2] text-[#DC2626]" : "bg-[#FEF3C7] text-[#D97706]"; return (<tr key={s._id} className="border-b border-[#F1F5F9] dark:border-[#334155]"><td className="py-3 px-3 font-medium">{s.trackingId || s._id?.slice(-6) || "LG-0000"}</td><td>{origin || "—"}</td><td>{dest || "—"}</td><td><Badge className={badgeColor}>{status}</Badge></td><td>{s.estimatedDelivery ? new Date(s.estimatedDelivery).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "—"}</td></tr>); }))}</tbody></table></div></div></CardContent>
            </Card>
            <Card className="min-w-0">
              <CardHeader className="pb-2 px-4 sm:px-6"><CardTitle className="text-sm sm:text-base">Fleet Status</CardTitle></CardHeader>
              <CardContent className="px-4 sm:px-6">
                <div className="flex justify-center">
                  <div className="relative" style={{ width: 200, height: 200, minWidth: 200, minHeight: 200 }}>
                    <PieChart width={200} height={200}>
                      <Pie data={fleetData} cx="50%" cy="50%" innerRadius={48} outerRadius={72} dataKey="value" stroke="none">
                        {fleetData.map((e, i) => (<Cell key={i} fill={e.color} />))}
                      </Pie>
                    </PieChart>
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                      <div className="text-lg sm:text-xl font-bold text-[#0F172A] dark:text-white">{totalVehiclesReal}</div>
                      <div className="text-xs text-[#64748B] dark:text-[#94A3B8]">Total Vehicles</div>
                    </div>
                  </div>
                </div>
                <div className="mt-4 space-y-2 text-xs sm:text-sm"><div className="flex justify-between"><span className="flex items-center gap-2"><span className="w-2.5 h-2.5 bg-[#16A34A] rounded-full"></span>Active</span><span className="font-medium">{activeCount} ({activePct}%)</span></div><div className="flex justify-between"><span className="flex items-center gap-2"><span className="w-2.5 h-2.5 bg-[#3B82F6] rounded-full"></span>Idle</span><span className="font-medium">{fleetData[1].value}</span></div><div className="flex justify-between"><span className="flex items-center gap-2"><span className="w-2.5 h-2.5 bg-[#F59E0B] rounded-full"></span>Maintenance</span><span className="font-medium">{fleetData[2].value}</span></div></div>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="space-y-4 sm:space-y-6 min-w-0">
          <Card className="min-w-0">
            <CardHeader className="flex flex-row justify-between items-center pb-2 px-4 sm:px-6"><CardTitle className="text-sm sm:text-base">Recent Activity</CardTitle><span onClick={() => navigate("/shipments")} className="text-xs text-[#2563EB] font-medium cursor-pointer hover:underline">View All</span></CardHeader>
            <CardContent className="space-y-3 sm:space-y-4 px-4 sm:px-6">
              {recent.length === 0 ? (<div className="text-xs text-[#64748B] text-center py-4">No activity yet</div>) : (recent.slice(0, 6).map((s) => { const origin = typeof s.origin === "object" ? s.origin?.city : s.origin; const dest = typeof s.destination === "object" ? s.destination?.city : s.destination; const isDelivered = s.status === "delivered"; const isDelayed = s.status === "cancelled"; return (<div key={s._id} className="flex gap-2 sm:gap-3"><div className={`w-7 h-7 sm:w-8 sm:h-8 ${isDelivered ? "bg-[#DCFCE7]" : isDelayed ? "bg-[#FEE2E2]" : "bg-[#DBEAFE]"} rounded-full flex items-center justify-center shrink-0`}>{isDelivered ? (<CheckCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#16A34A]" />) : isDelayed ? (<Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#EF4444]" />) : (<Package className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#2563EB]" />)}</div><div className="flex-1 min-w-0"><div className="text-xs font-medium truncate">{isDelivered ? `Shipment ${s.trackingId || "LG-0000"} delivered` : `Shipment ${s.trackingId || "LG-0000"} ${s.status}`}</div><div className="text-xs text-[#64748B] dark:text-[#94A3B8] truncate">{origin} → {dest}</div></div><div className="text-xs text-[#94A3B8] shrink-0">{s.createdAt ? new Date(s.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : ""}</div></div>); }))}
            </CardContent>
          </Card>
          <Card className="min-w-0">
            <CardHeader className="pb-2 px-4 sm:px-6"><CardTitle className="text-sm sm:text-base">Quick Actions</CardTitle></CardHeader>
            <CardContent className="space-y-2 sm:space-y-2.5 px-4 sm:px-6">
              {canCreate && (<button onClick={() => navigate("/shipments")} className="w-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-lg py-2.5 text-xs sm:text-sm font-medium transition">+ Create Shipment</button>)}

              {/* ✅ RBAC: Assign Driver - Sirf Admin/Dispatcher ko enabled, baaki ko Lock */}
              {canAssignDriver ? (
                <button onClick={openAssign} className="w-full border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] dark:text-white rounded-lg py-2.5 text-xs sm:text-sm flex items-center gap-2 px-3 sm:px-4 hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] transition"><Users className="w-4 h-4 shrink-0" /><span className="truncate">Assign Driver {unassignedShipments.length > 0 && `(${unassignedShipments.length} pending)`}</span></button>
              ) : (
                <button onClick={openAssign} title={`Only Admin / Dispatcher can assign. Your role: ${role}`} className="w-full border border-[#E2E8F0] dark:border-[#334155] bg-gray-50 dark:bg-[#0F172A] text-gray-400 rounded-lg py-2.5 text-xs sm:text-sm flex items-center gap-2 px-3 sm:px-4 cursor-not-allowed opacity-70"><Lock className="w-4 h-4 shrink-0" /><span className="truncate">Assign Driver • Locked ({role})</span></button>
              )}

              <button onClick={() => navigate("/tracking")} className="w-full border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] dark:text-white rounded-lg py-2.5 text-xs sm:text-sm flex items-center gap-2 px-3 sm:px-4 hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] transition"><MapPin className="w-4 h-4 shrink-0" /><span className="truncate">View Live Map</span></button>
              {canViewAnalytics && (<button onClick={() => navigate("/analytics")} className="w-full border border-[#E2E8F0] dark:border-[#334155] bg-white dark:bg-[#0F172A] dark:text-white rounded-lg py-2.5 text-xs sm:text-sm flex items-center gap-2 px-3 sm:px-4 hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] transition"><FileText className="w-4 h-4 shrink-0" /><span className="truncate">View Reports</span></button>)}
              {isViewer && <p className="text-xs text-center text-[#64748B]">Viewer mode - Sirf dekh sakte ho, change nahi kar sakte.</p>}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* ✅ Assign Driver Modal - Sirf RBAC pass hone par hi khulega */}
      {showAssign && canAssignDriver && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setShowAssign(false)}>
          <div className="w-full max-w-md rounded-xl bg-white dark:bg-[#1E293B] p-5 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold dark:text-white">Assign Driver</h3>
              <button onClick={() => setShowAssign(false)} className="rounded-full p-1 hover:bg-gray-100 dark:hover:bg-[#334155]"><X className="h-4 w-4" /></button>
            </div>
            <p className="mt-1 text-xs text-[#64748B]">Shipment ko driver + vehicle assign karo. Status <b>assigned</b> ho jayega. • Role: <b>{role}</b></p>

            <label className="mt-4 block text-xs font-medium">Shipment *</label>
            <select value={assignShipmentId} onChange={(e) => setAssignShipmentId(e.target.value)} className="mt-1 h-11 w-full rounded-lg border bg-white px-3 text-sm dark:bg-[#0F172A] dark:text-white">
              <option value="">Select Shipment</option>
              {allShipments.map(s => (
                <option key={s._id} value={s._id}>
                  {s.trackingId || s._id?.slice(-6)} • {typeof s.origin === "object" ? s.origin?.city : s.origin} → {typeof s.destination === "object" ? s.destination?.city : s.destination} • {s.status}
                </option>
              ))}
            </select>

            <label className="mt-3 block text-xs font-medium">Driver *</label>
            <select value={assignDriverId} onChange={(e) => setAssignDriverId(e.target.value)} className="mt-1 h-11 w-full rounded-lg border bg-white px-3 text-sm dark:bg-[#0F172A] dark:text-white">
              <option value="">Select Driver</option>
              {drivers.map(d => <option key={d._id} value={d._id}>{d.name} • {d.phone || d.licenseNumber || ""} • {d.status || ""}</option>)}
            </select>
            {drivers.length === 0 && <p className="mt-1 text-xs text-red-500">No drivers found - Pehle Drivers page se driver banao.</p>}

            <label className="mt-3 block text-xs font-medium">Vehicle (Optional)</label>
            <select value={assignVehicleId} onChange={(e) => setAssignVehicleId(e.target.value)} className="mt-1 h-11 w-full rounded-lg border bg-white px-3 text-sm dark:bg-[#0F172A] dark:text-white">
              <option value="">Select Vehicle (Optional)</option>
              {allVehicles.map(v => <option key={v._id} value={v._id}>{v.vehicleNumber || v._id?.slice(-6)} • {v.type || ""} • {v.status || ""}</option>)}
            </select>

            {assignMsg && <p className="mt-3 text-sm">{assignMsg}</p>}

            <div className="mt-5 flex gap-2">
              <button onClick={() => setShowAssign(false)} className="flex-1 rounded-lg border py-2.5 text-sm">Cancel</button>
              <button onClick={handleAssignDriver} disabled={assigning || !canAssignDriver} className="flex-1 rounded-lg bg-[#2563EB] py-2.5 text-sm font-medium text-white disabled:opacity-50">
                {assigning ? "Assigning..." : "Assign Driver"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}