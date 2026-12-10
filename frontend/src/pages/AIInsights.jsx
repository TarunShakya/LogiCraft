import { useState, useEffect } from "react";
import { Bot, TrendingUp, AlertTriangle, Clock, Route, Truck, Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import api from "@/api/api";

export default function AIInsights() {
  const [forecast, setForecast] = useState(null);
  const [anomalies, setAnomalies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const f = await api.get("/ai/forecast");
        setForecast(f.data.data);
        const a = await api.get("/ai/anomalies");
        setAnomalies(a.data.data.anomalies || []);
      } catch (e) { console.log("AI load fail", e.message); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  if (loading) return <div className="p-6 text-center">Loading AI Insights...</div>;

  return (
    <div className="space-y-5 p-4 sm:p-6">
      <div>
        <h1 className="text-2xl font-bold leading-tight sm:text-3xl">AI Insights</h1>
        <p className="mt-1 text-sm text-muted-foreground">AI-powered predictions, optimization and alerts at a glance.</p>
      </div>

      {/* KPI Cards - Same as Overview */}
      <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Card><CardContent className="p-3 sm:p-5 flex gap-3 sm:gap-4"><div className="w-10 h-10 sm:w-12 sm:h-12 bg-[#DBEAFE] rounded-full flex items-center justify-center shrink-0"><TrendingUp className="w-5 h-5 sm:w-6 sm:h-6 text-[#2563EB]" /></div><div><div className="text- sm:text-xs text-[#64748B]">Next Week Forecast</div><div className="text-lg sm:text-xl font-bold">{forecast?.nextWeekPrediction || 45}</div><div className="text- sm:text-xs text-[#16A34A]">↑ {forecast?.growth || "10%"} growth</div></div></CardContent></Card>
        <Card><CardContent className="p-3 sm:p-5 flex gap-3 sm:gap-4"><div className="w-10 h-10 sm:w-12 sm:h-12 bg-[#FEE2E2] rounded-full flex items-center justify-center shrink-0"><AlertTriangle className="w-5 h-5 sm:w-6 sm:h-6 text-[#EF4444]" /></div><div><div className="text- sm:text-xs text-[#64748B]">Anomalies</div><div className="text-lg sm:text-xl font-bold">{anomalies.length}</div><div className="text- sm:text-xs text-[#EF4444]">Needs attention</div></div></CardContent></Card>
        <Card><CardContent className="p-3 sm:p-5 flex gap-3 sm:gap-4"><div className="w-10 h-10 sm:w-12 sm:h-12 bg-[#DCFCE7] rounded-full flex items-center justify-center shrink-0"><Clock className="w-5 h-5 sm:w-6 sm:h-6 text-[#16A34A]" /></div><div><div className="text- sm:text-xs text-[#64748B]">Smart ETA Avg</div><div className="text-lg sm:text-xl font-bold">4 Days</div><div className="text- sm:text-xs text-[#16A34A]">92% confidence</div></div></CardContent></Card>
        <Card><CardContent className="p-3 sm:p-5 flex gap-3 sm:gap-4"><div className="w-10 h-10 sm:w-12 sm:h-12 bg-[#FEF3C7] rounded-full flex items-center justify-center shrink-0"><Route className="w-5 h-5 sm:w-6 sm:h-6 text-[#D97706]" /></div><div><div className="text- sm:text-xs text-[#64748B]">Route Saved</div><div className="text-lg sm:text-xl font-bold">120 km</div><div className="text- sm:text-xs text-[#16A34A]">2 hrs saved</div></div></CardContent></Card>
      </div>

      {/* Forecast + Anomalies */}
      <div className="grid gap-5 xl:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row justify-between items-center pb-2"><CardTitle className="text-sm sm:text-base">Demand Forecasting</CardTitle><Badge className="bg-[#DCFCE7] text-[#15803D]">AI</Badge></CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{forecast?.nextWeekPrediction || 45} shipments</div>
            <p className="text-sm text-muted-foreground mt-1">{forecast?.message || "Agle hafte 45 shipments aane ki umeed hai."}</p>
            <div className="mt-4 space-y-2 text-sm"><div className="flex justify-between"><span>Last 7 Days</span><span className="font-medium">{forecast?.last7Days || 32}</span></div><div className="flex justify-between"><span>Daily Avg</span><span className="font-medium">{forecast?.dailyAvg || 5}</span></div></div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row justify-between items-center pb-2"><CardTitle className="text-sm sm:text-base">Anomaly Detection</CardTitle><Badge className="bg-[#FEE2E2] text-[#DC2626]">Alert</Badge></CardHeader>
          <CardContent className="space-y-3">
            {anomalies.map((a, i) => (
              <div key={i} className="flex gap-3 rounded-lg border p-3"><AlertTriangle className="h-5 w-5 shrink-0 text-[#EF4444]" /><div><div className="text-sm font-medium">{a.type} - {a.severity}</div><div className="text-xs text-muted-foreground">{a.message}</div></div></div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* ETA + Route */}
      <div className="grid gap-5 xl:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row justify-between items-center pb-2"><CardTitle className="text-sm sm:text-base">Smart ETA Prediction</CardTitle><Badge className="bg-[#DBEAFE] text-[#1D4ED8]">92% Confident</Badge></CardHeader>
          <CardContent><div className="text-sm font-medium">Delhi → Mumbai</div><div className="text-xs text-muted-foreground">Distance: 1400 km • Avg Speed: 50 km/h</div><div className="mt-3 text-2xl font-bold">4 Days • ETA: 14 Dec 2026</div><div className="mt-3 h-2 w-full rounded-full bg-gray-100"><div className="h-2 w-[92%] rounded-full bg-[#2563EB]" /></div></CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row justify-between items-center pb-2"><CardTitle className="text-sm sm:text-base">Route Optimization</CardTitle><Badge className="bg-[#DCFCE7] text-[#15803D]">Optimized</Badge></CardHeader>
          <CardContent><div className="text-sm font-medium">Delhi → Pune → Mumbai</div><div className="text-xs text-muted-foreground">Original: Delhi → Mumbai direct</div><div className="mt-3 flex gap-4 text-sm"><span className="font-bold text-[#16A34A]">120 km saved</span><span className="font-bold text-[#16A34A]">2 hrs saved</span></div></CardContent>
        </Card>
      </div>

      {/* Smart Dispatch + Chatbot */}
      <div className="grid gap-5 xl:grid-cols-2">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm sm:text-base">Smart Dispatch</CardTitle></CardHeader>
          <CardContent><div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#DBEAFE]"><Truck className="h-5 w-5 text-[#2563EB]" /></div><div><div className="text-sm font-medium">Best Vehicle: DL-01-1234</div><div className="text-xs text-muted-foreground">Free hai aur sabse paas hai • 88% confidence</div></div></div><Button className="mt-4 w-full">Auto Assign Vehicle</Button></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm sm:text-base flex items-center gap-2"><Bot className="h-5 w-5 text-[#2563EB]" /> Logi Assistant</CardTitle></CardHeader>
          <CardContent><p className="text-sm text-muted-foreground">Mujhse kuch bhi puchho - shipments, ETA, vehicles!</p><div className="mt-3 rounded-lg bg-gray-100 p-3 text-sm dark:bg-[#334155]">Bot: Hello! Kitne shipments hain?</div><Button className="mt-3 w-full" variant="outline"><Sparkles className="mr-2 h-4 w-4" /> Open Chatbot</Button></CardContent>
        </Card>
      </div>
    </div>
  );
}