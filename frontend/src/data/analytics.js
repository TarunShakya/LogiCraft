// Mock data (matches the design). Replace with your API data later.
export const kpis = [
  { key: "deliveries", label: "Total Deliveries", value: "246", delta: "8%", tone: "green" },
  { key: "ontime", label: "On-Time Rate", value: "94.8%", delta: "2.4%", tone: "green" },
  { key: "fleet", label: "Fleet Utilization", value: "78%", delta: "6%", tone: "green" },
  { key: "fuel", label: "Total Fuel Cost", value: "₹1,24,000", delta: "12%", tone: "orange" },
];

export const deliveryTrend = [
  { day: "Apr 28", Delivered: 30, Scheduled: 10, Delayed: 3 },
  { day: "Apr 29", Delivered: 34, Scheduled: 12, Delayed: 2 },
  { day: "Apr 30", Delivered: 36, Scheduled: 11, Delayed: 4 },
  { day: "May 1", Delivered: 33, Scheduled: 14, Delayed: 2 },
  { day: "May 2", Delivered: 38, Scheduled: 12, Delayed: 3 },
  { day: "May 3", Delivered: 35, Scheduled: 13, Delayed: 2 },
  { day: "May 4", Delivered: 40, Scheduled: 15, Delayed: 2 },
];

// 128 vehicles. Utilization 78% = (In Transit + Idle) / fleet.
export const fleet = [
  { name: "In Transit", value: 62, color: "#2563EB" },
  { name: "Idle", value: 38, color: "#22C55E" },
  { name: "Maintenance", value: 20, color: "#F59E0B" },
  { name: "Out of Service", value: 8, color: "#EF4444" },
];

export const topRoutes = [
  { route: "Delhi → Mumbai", deliveries: 45, onTime: 90, delay: 4 },
  { route: "Bangalore → Hyderabad", deliveries: 38, onTime: 95, delay: 2 },
  { route: "Chennai → Coimbatore", deliveries: 28, onTime: 89, delay: 11 },
  { route: "Pune → Jaipur", deliveries: 21, onTime: 90, delay: 7 },
];

export const fuel = [
  { day: "Apr 28", Diesel: 820, CNG: 310 },
  { day: "Apr 29", Diesel: 760, CNG: 280 },
  { day: "Apr 30", Diesel: 900, CNG: 340 },
  { day: "May 1", Diesel: 840, CNG: 300 },
  { day: "May 2", Diesel: 880, CNG: 330 },
  { day: "May 3", Diesel: 790, CNG: 290 },
  { day: "May 4", Diesel: 860, CNG: 320 },
];
