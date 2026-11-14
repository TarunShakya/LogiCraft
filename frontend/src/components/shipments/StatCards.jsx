import { Truck, MapPin, CheckCircle2, Clock, ArrowUp } from "lucide-react";
import { Card } from "@/components/ui/card";

const ICONS = { total: Truck, transit: MapPin, delivered: CheckCircle2, delayed: Clock };
const TONES = {
  blue: "bg-blue-500/10 text-blue-600",
  green: "bg-green-500/10 text-green-600",
  red: "bg-red-500/10 text-red-600",
};
const DELTA = { blue: "text-blue-600", green: "text-green-600", red: "text-red-600" };

export default function StatCards({ stats }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      {stats.map((s) => {
        const Icon = ICONS[s.key] || Truck;
        return (
          <Card key={s.key} className="flex items-center gap-3 p-4 sm:gap-4 sm:p-5">
            <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full sm:h-14 sm:w-14 ${TONES[s.tone]}`}>
              <Icon className="h-6 w-6" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{s.label}</p>
              <p className="text-2xl font-bold leading-tight sm:text-3xl">{s.value}</p>
              <p className="flex items-center gap-1 text-xs text-muted-foreground">
                {s.trend && <ArrowUp className={`h-3 w-3 ${DELTA[s.tone]}`} aria-hidden="true" />}
                <span className={`font-semibold ${DELTA[s.tone]}`}>{s.delta}</span>
                <span className="truncate">{s.note}</span>
              </p>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
