import { Package, Target, Gauge, Fuel, ArrowUp } from "lucide-react";
import { Card } from "@/components/ui/card";

const ICONS = { deliveries: Package, ontime: Target, fleet: Gauge, fuel: Fuel };
const TONE = { green: "text-green-600", orange: "text-orange-600" };

export default function KpiCards({ items }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      {items.map((k) => {
        const Icon = ICONS[k.key];
        return (
          <Card key={k.key} className="p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-muted-foreground sm:text-sm">{k.label}</p>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-2 truncate text-2xl font-bold sm:text-3xl">{k.value}</p>
            <p className={`mt-1 flex items-center gap-1 text-xs font-semibold ${TONE[k.tone]}`}>
              <ArrowUp className="h-3 w-3" aria-hidden="true" />
              {k.delta}
              <span className="font-normal text-muted-foreground">vs last week</span>
            </p>
          </Card>
        );
      })}
    </div>
  );
}
