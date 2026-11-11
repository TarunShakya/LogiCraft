import { Card } from "@/components/ui/card";

const R = 60;
const C = 2 * Math.PI * R;

export default function InventorySummary({ items }) {
  const total = items.reduce((sum, i) => sum + i.value, 0);
  let offset = 0;
  return (
    <Card className="p-5">
      <h2 className="mb-4 text-base font-semibold">Inventory Summary</h2>
      <div className="flex flex-col items-center gap-6 sm:flex-row sm:justify-around">
        <div className="relative h-44 w-44 shrink-0">
          <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90" role="img" aria-label={`Inventory by category, ${total.toLocaleString()} total`}>
            <circle cx="80" cy="80" r={R} fill="none" stroke="currentColor" strokeOpacity=".08" strokeWidth="18" />
            {items.map((i) => {
              const len = (i.value / total) * C;
              const circle = (
                <circle key={i.label} cx="80" cy="80" r={R} fill="none" stroke={i.color} strokeWidth="18" strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-offset} />
              );
              offset += len;
              return circle;
            })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-bold">{total.toLocaleString()}</span>
            <span className="text-xs text-muted-foreground">Total Capacity</span>
          </div>
        </div>
        <ul className="w-full max-w-[260px] space-y-3 text-sm">
          {items.map((i) => (
            <li key={i.label} className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: i.color }} aria-hidden="true" />
                {i.label}
              </span>
              <span className="font-semibold">{i.value.toLocaleString()}</span>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}
