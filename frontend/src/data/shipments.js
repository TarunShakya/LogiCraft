const base = [
  ["Standard", "Mumbai", "Delhi", "intransit", "May 6, 10:30 AM", "LogiTrans"],
  ["Express", "Bangalore", "Hyderabad", "delivered", "May 4, 02:15 PM", "FastTrack"],
  ["Standard", "Chennai", "Coimbatore", "delayed", "May 5, 06:45 PM", "SkyLogix"],
  ["Bulk", "Pune", "Jaipur", "intransit", "May 6, 09:20 AM", "CargoMove"],
  ["Standard", "Kolkata", "Patna", "delivered", "May 4, 11:10 AM", "LogiTrans"],
  ["Express", "Ahmedabad", "Surat", "intransit", "May 7, 01:30 PM", "FastTrack"],
  ["Standard", "Lucknow", "Kanpur", "pending", "May 8, 10:00 AM", "SkyLogix"],
  ["Refrigerated", "Delhi", "Ranchi", "delivered", "May 5, 08:45 AM", "ColdChain"],
  ["Standard", "Indore", "Bhopal", "intransit", "May 6, 04:20 PM", "CargoMove"],
  ["Express", "Chandigarh", "Amritsar", "delayed", "May 5, 07:15 PM", "LogiTrans"],
];

// 128 mock rows (the 10 samples repeat). Replace with your API data later.
export const shipments = Array.from({ length: 128 }, (_, i) => {
  const [type, origin, destination, status, eta, carrier] = base[i % base.length];
  return { id: `LG-${1001 + i}`, type, origin, destination, status, eta, carrier };
});

export const stats = [
  { key: "total", label: "Total Shipments", value: 128, note: "from last week", delta: "12%", tone: "blue", trend: "up" },
  { key: "transit", label: "In Transit", value: 62, note: "of total", delta: "48%", tone: "blue", icon: "pin" },
  { key: "delivered", label: "Delivered", value: 54, note: "of total", delta: "42%", tone: "green", icon: "check" },
  { key: "delayed", label: "Delayed", value: 12, note: "of total", delta: "9%", tone: "red", trend: "up", icon: "clock" },
];
