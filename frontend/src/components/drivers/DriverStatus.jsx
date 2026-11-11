const CONFIG = {
  onduty: { label: "On Duty", dot: "bg-green-500", pill: "bg-green-500/10 text-green-700 dark:text-green-400" },
  onroute: { label: "On Route", dot: "bg-blue-500", pill: "bg-blue-500/10 text-blue-700 dark:text-blue-400" },
  available: { label: "Available", dot: "bg-emerald-500", pill: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400" },
  onleave: { label: "On Leave", dot: "bg-red-500", pill: "bg-red-500/10 text-red-700 dark:text-red-400" },
};

export const DRIVER_STATUS_OPTIONS = [["onduty", "On Duty"], ["onroute", "On Route"], ["available", "Available"], ["onleave", "On Leave"]];

export default function DriverStatus({ status }) {
  const s = CONFIG[status];
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${s.pill}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} aria-hidden="true" />
      {s.label}
    </span>
  );
}
