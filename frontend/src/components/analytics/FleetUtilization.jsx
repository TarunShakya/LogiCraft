import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";
import ChartCard from "./ChartCard";
import { tooltipStyle } from "./chartTheme";

export default function FleetUtilization({ data, percent }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  return (
    <ChartCard title="Fleet Utilization">
      <div className="flex flex-col items-center gap-5 sm:flex-row sm:justify-around xl:flex-col">
        <div className="relative h-48 w-48 shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data} dataKey="value" nameKey="name" innerRadius={62} outerRadius={86} paddingAngle={2} stroke="none">
                {data.map((d) => <Cell key={d.name} fill={d.color} />)}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold text-foreground">{percent}%</span>
            <span className="text-xs">Utilization</span>
          </div>
        </div>
        <ul className="w-full max-w-[280px] space-y-2.5 text-sm text-foreground">
          {data.map((d) => (
            <li key={d.name} className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: d.color }} aria-hidden="true" />
                {d.name}
              </span>
              <span className="font-semibold">
                {d.value} <span className="font-normal text-muted-foreground">({Math.round((d.value / total) * 100)}%)</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </ChartCard>
  );
}
