import { Navigation2, PackageCheck, Warehouse, Wrench, AlertTriangle } from "lucide-react";
import { Card } from "@/components/ui/card";

const ICONS = { waypoint: Navigation2, delivered: PackageCheck, warehouse: Warehouse, wrench: Wrench, alert: AlertTriangle };
const TONES = {
  green: "bg-green-500/10 text-green-600",
  blue: "bg-blue-500/10 text-blue-600",
  orange: "bg-orange-500/10 text-orange-600",
  red: "bg-red-500/10 text-red-600",
};

export default function RecentActivity({ items }) {
  return (
    <Card>
      <div className="flex items-center justify-between px-5 py-4">
        <h2 className="text-base font-semibold">Recent Activity</h2>
        <button type="button" className="text-sm font-medium text-primary hover:underline">View all</button>
      </div>
      <ul className="grid gap-3 px-5 pb-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {items.map((a) => {
          const Icon = ICONS[a.icon]|| Navigation2;
          return (
            <li key={a.id} className="flex items-start gap-3 rounded-xl border p-3.5">
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${TONES[a.tone]||TONES.blue}`}>
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0 text-xs">
                <p className="text-sm font-semibold">{a.ref}</p>
                <p className="text-muted-foreground">{a.title}</p>
                <p className="truncate text-muted-foreground">{a.detail}</p>
                <p className="mt-1 text-muted-foreground">{a.time}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
