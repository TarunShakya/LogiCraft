export const STATUS = {
  onroute: { label: "On Route", color: "#22C55E", dot: "bg-green-500", pill: "bg-green-500/10 text-green-700 dark:text-green-400", tile: "bg-green-500/10 text-green-600" },
  idle: { label: "Idle", color: "#3B82F6", dot: "bg-blue-500", pill: "bg-blue-500/10 text-blue-700 dark:text-blue-400", tile: "bg-blue-500/10 text-blue-600" },
  maintenance: { label: "Maintenance", color: "#F97316", dot: "bg-orange-500", pill: "bg-orange-500/10 text-orange-700 dark:text-orange-400", tile: "bg-orange-500/10 text-orange-600" },
  delayed: { label: "Delayed", color: "#EF4444", dot: "bg-red-500", pill: "bg-red-500/10 text-red-700 dark:text-red-400", tile: "bg-red-500/10 text-red-600" },
  delivered: { label: "Delivered", color: "#22C55E", dot: "bg-green-500", pill: "bg-green-500/10 text-green-700 dark:text-green-400", tile: "" },
  outofservice: { label: "Out of Service", color: "#EF4444", dot: "bg-red-500", pill: "bg-red-500/10 text-red-700 dark:text-red-400", tile: "bg-red-500/10 text-red-600" },
  pending: { label: "Pending", color: "#F97316", dot: "bg-orange-500", pill: "bg-orange-500/10 text-orange-700 dark:text-orange-400", tile: "" },
  intransit: { label: "In Transit", color: "#3B82F6", dot: "bg-blue-500", pill: "bg-blue-500/10 text-blue-700 dark:text-blue-400", tile: "" },
  // <-- ADD fallback keys
  available: { label: "Available", color: "#22C55E", dot: "bg-green-500", pill: "bg-green-500/10 text-green-700 dark:text-green-400", tile: "bg-green-500/10 text-green-600" },
  active: { label: "Active", color: "#22C55E", dot: "bg-green-500", pill: "bg-green-500/10 text-green-700 dark:text-green-400", tile: "bg-green-500/10 text-green-600" },
};

export function StatusPill({ status, className = "" }) {
  // SAFE: Agar status nahi mila to idle pe fallback + label ko original status dikhao
  const s = STATUS[status] || STATUS[status?.toLowerCase()] || { 
    label: status || "Unknown", 
    dot: "bg-gray-500", 
    pill: "bg-gray-500/10 text-gray-700 dark:text-gray-400" 
  };
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${s.pill} ${className}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} aria-hidden="true" />
      {s.label}
    </span>
  );
}