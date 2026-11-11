import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";
import ChartCard from "./ChartCard";
import { tooltipStyle, axisTick, gridStroke } from "./chartTheme";

export default function DeliveryTrend({ data }) {
  return (
    <ChartCard title="Delivery Trend">
      <div className="h-64 sm:h-72">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 5, right: 8, left: -20, bottom: 0 }}>
            <CartesianGrid stroke={gridStroke} strokeOpacity={0.1} vertical={false} />
            <XAxis dataKey="day" tick={axisTick} tickLine={false} axisLine={false} />
            <YAxis tick={axisTick} tickLine={false} axisLine={false} />
            <Tooltip contentStyle={tooltipStyle} />
            <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
            <Line type="monotone" dataKey="Delivered" stroke="#2563EB" strokeWidth={2.5} dot={false} />
            <Line type="monotone" dataKey="Scheduled" stroke="#22C55E" strokeWidth={2.5} dot={false} />
            <Line type="monotone" dataKey="Delayed" stroke="#EF4444" strokeWidth={2.5} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}
