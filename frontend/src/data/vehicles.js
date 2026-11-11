const base = [
  ["TRK-001", "DL 01 AB 1234", "Truck (Large)", "Ramesh Kumar", "Delhi", "Jaipur", "onroute", "white"],
  ["TRK-002", "DL 02 CD 5678", "Truck (Medium)", "Suresh Yadav", "Delhi", null, "idle", "silver"],
  ["TRK-003", "DL 03 EF 9012", "Truck (Large)", "Amit Singh", "Delhi", "Lucknow", "onroute", "blue"],
  ["VAN-004", "UP 16 GH 3456", "Van (Light)", null, "Lucknow", null, "maintenance", "white"],
  ["TRK-005", "DL 05 IJ 7890", "Truck (Medium)", "Vikram Singh", "Mumbai", "Pune", "onroute", "red"],
  ["TRK-006", "DL 06 KL 2345", "Truck (Large)", "Rahul Verma", "Bangalore", null, "idle", "yellow"],
  ["VAN-007", "MH 12 MN 4567", "Van (Light)", "Pankaj Sharma", "Pune", "Nashik", "onroute", "white"],
  ["TRK-008", "RJ 14 OP 8901", "Truck (Large)", null, "Jaipur", null, "outofservice", "blue"],
  ["VAN-009", "KA 01 QR 1122", "Van (Light)", "Deepak Yadav", "Bangalore", null, "idle", "white"],
  ["TRK-010", "TN 09 ST 3344", "Truck (Medium)", "Sanjay Patel", "Chennai", "Coimbatore", "onroute", "red"],
  ["TRK-011", "GJ 18 UV 5566", "Truck (Large)", "Manoj Kumar", "Ahmedabad", null, "maintenance", "white"],
  ["VAN-012", "HR 26 WX 7788", "Van (Light)", "Ajay Sharma", "Delhi", "Chandigarh", "onroute", "blue"],
];

// 25 mock vehicles (first 12 match the design; the rest reuse those with new IDs). Replace with API data later.
export const vehicles = Array.from({ length: 25 }, (_, i) => {
  const [id, plate, type, driver, from, to, status, color] = base[i % base.length];
  const n = String(i + 1).padStart(3, "0");
  return {
    id: i < 12 ? id : `${id.slice(0, 3)}-${n}`,
    plate: i < 12 ? plate : plate.replace(/\d{4}$/, String(1000 + ((i * 377) % 9000))),
    type, driver, from, to, status, color,
  };
});

export const vehicleStats = [
  { key: "total", label: "Total Vehicles", value: 25, delta: "4%", note: "from last month", tone: "blue", up: true },
  { key: "available", label: "Available", value: 18, delta: "72%", note: "of fleet", tone: "green" },
  { key: "maintenance", label: "In Maintenance", value: 4, delta: "16%", note: "of fleet", tone: "orange" },
  { key: "out", label: "Out of Service", value: 3, delta: "12%", note: "of fleet", tone: "red" },
];
