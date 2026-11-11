import { Calendar, ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/card";

const TAGS = {
  high: { label: "High", pill: "bg-red-500/10 text-red-700 dark:text-red-400", bar: "border-l-red-500" },
  medium: { label: "Medium", pill: "bg-orange-500/10 text-orange-700 dark:text-orange-400", bar: "border-l-orange-500" },
  low: { label: "Low", pill: "bg-blue-500/10 text-blue-700 dark:text-blue-400", bar: "border-l-blue-500" },
  ontime: { label: "On Time", pill: "bg-green-500/10 text-green-700 dark:text-green-400", bar: "border-l-green-500" },
  delayed: { label: "Delayed", pill: "bg-red-500/10 text-red-700 dark:text-red-400", bar: "border-l-red-500" },
  completed: { label: "Completed", pill: "bg-green-500/10 text-green-700 dark:text-green-400", bar: "border-l-green-500" },
};

const NEXT = { pending: "Start", progress: "Mark complete" };

export default function DispatchCard({ item, onMove }) {
  const tag = TAGS[item.tag];
  return (
    <Card className={`border-l-4 p-4 ${tag.bar}`}>
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-bold">{item.id}</h3>
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${tag.pill}`}>{tag.label}</span>
      </div>
      <p className="mt-1.5 text-sm">
        {item.from} <span aria-label="to">→</span> {item.to}
      </p>
      <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
        {item.when}
      </p>
      {NEXT[item.stage] && (
        <button
          type="button"
          onClick={() => onMove(item.id)}
          className="mt-3 flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
        >
          {NEXT[item.stage]}
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      )}
    </Card>
  );
}
