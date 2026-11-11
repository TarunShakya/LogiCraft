// Mock data (matches the design). Replace with your API data later.
export const warehouses = [
  { id: "wh-mumbai", name: "Mumbai Warehouse", city: "Mumbai", state: "Maharashtra", capacity: 78, tone: "#2563EB" },
  { id: "wh-bangalore", name: "Bangalore Warehouse", city: "Bangalore", state: "Karnataka", capacity: 62, tone: "#0D9488" },
  { id: "wh-delhi", name: "Delhi Warehouse", city: "Delhi", state: "NCR", capacity: 81, tone: "#EA580C" },
  { id: "wh-chennai", name: "Chennai Warehouse", city: "Chennai", state: "Tamil Nadu", capacity: 66, tone: "#7C3AED" },
];

export const inventory = [
  { label: "Electronics", value: 1248, color: "#2563EB" },
  { label: "Clothing", value: 920, color: "#F59E0B" },
  { label: "Food & Beverages", value: 760, color: "#22C55E" },
  { label: "Others", value: 400, color: "#8B5CF6" },
];

export const movements = [
  { id: 1, warehouse: "Mumbai Warehouse", type: "inward", units: 500, time: "May 4, 10:25 AM" },
  { id: 2, warehouse: "Bangalore Warehouse", type: "outward", units: 300, time: "May 4, 12:15 PM" },
  { id: 3, warehouse: "Delhi Warehouse", type: "inward", units: 450, time: "May 4, 02:30 PM" },
  { id: 4, warehouse: "Chennai Warehouse", type: "outward", units: 200, time: "May 4, 04:20 PM" },
  { id: 5, warehouse: "Mumbai Warehouse", type: "inward", units: 350, time: "May 4, 05:45 PM" },
];
