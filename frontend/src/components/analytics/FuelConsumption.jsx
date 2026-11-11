import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";
import ChartCard from "./ChartCard";
import { tooltipStyle, axisTick, gridStroke } from "./chartTheme";

export default function FuelConsumption({ data }) {
  return (
    <ChartCard title="Fuel Consumption">
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 5, right: 8, left: -12, bottom: 0 }}>
            <CartesianGrid stroke={gridStroke} strokeOpacity={0.1} vertical={false} />
            <XAxis dataKey="day" tick={axisTick} tickLine={false} axisLine={false} />
            <YAxis tick={axisTick} tickLine={false} axisLine={false} unit=" L" width={52} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "currentColor", fillOpacity: 0.06 }} />
            <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
            <Bar dataKey="Diesel" fill="#2563EB" radius={[4, 4, 0, 0]} />
            <Bar dataKey="CNG" fill="#22C55E" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}
