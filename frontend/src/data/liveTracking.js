export const vehicles = [
  { id: "TRK-001", plate: "DL 01 AB 1234", status: "onroute", speed: 52, position: [28.7041, 77.1025], route: [[28.7041, 77.1025], [28.66, 77.15], [28.6139, 77.209]], driver: { name: "Suresh Yadav", phone: "+91 87654 32109" }, location: "Rohini, Delhi", nextStop: { name: "Delhi Warehouse", eta: "May 4, 07:30 PM" } },
  { id: "TRK-002", plate: "DL 02 CD 5678", status: "idle", speed: 0, position: [28.5355, 77.391], route: [], driver: { name: "Amit Singh", phone: "+91 90000 11122" }, location: "Noida, Uttar Pradesh", nextStop: { name: "Noida Hub", eta: "Not scheduled" } },
  { id: "TRK-003", plate: "DL 03 EF 9012", status: "onroute", speed: 54, position: [28.6139, 77.209], route: [[28.7041, 77.1025], [28.66, 77.15], [28.6139, 77.209]], driver: { name: "Ramesh Kumar", phone: "+91 98765 43210" }, location: "Delhi, India", coords: "28.6139° N, 77.2090° E", nextStop: { name: "Delhi Warehouse", eta: "May 4, 06:45 PM" } },
  { id: "TRK-004", plate: "DL 04 GH 3456", status: "maintenance", speed: 0, position: [28.5562, 77.1], route: [], driver: { name: "Vikram Singh", phone: "+91 99887 77665" }, location: "Mahipalpur, Delhi", nextStop: { name: "Jaipur Service Center", eta: "May 5, 10:00 AM" } },
  { id: "TRK-005", plate: "DL 05 IJ 7890", status: "onroute", speed: 68, position: [28.4595, 77.0266], route: [], driver: { name: "Pawan Kumar", phone: "+91 98765 22110" }, location: "Gurugram, Haryana", nextStop: { name: "Kolkata Warehouse", eta: "May 6, 11:10 AM" } },
  { id: "TRK-006", plate: "DL 06 KL 2345", status: "delayed", speed: 32, position: [28.6692, 77.4538], route: [], driver: { name: "Neha Gupta", phone: "+91 98999 44332" }, location: "Ghaziabad, Uttar Pradesh", nextStop: { name: "Coimbatore Hub", eta: "May 5, 08:45 PM" } },
];

export const shipments = [
  { id: "SH-1001", origin: "Mumbai", destination: "Delhi", status: "onroute", eta: "May 6, 10:30 AM", vehicle: "TRK-003" },
  { id: "SH-1002", origin: "Bangalore", destination: "Hyderabad", status: "delivered", eta: "May 4, 02:15 PM", vehicle: "TRK-001" },
  { id: "SH-1003", origin: "Chennai", destination: "Coimbatore", status: "delayed", eta: "May 5, 06:45 PM", vehicle: "TRK-006" },
  { id: "SH-1004", origin: "Pune", destination: "Jaipur", status: "intransit", eta: "May 6, 09:20 AM", vehicle: "TRK-002" },
  { id: "SH-1005", origin: "Kolkata", destination: "Patna", status: "onroute", eta: "May 4, 11:10 AM", vehicle: "TRK-005" },
];

export const activity = [
  { id: 1, ref: "TRK-003", title: "Reached waypoint", detail: "Delhi → Jaipur", time: "2m ago", tone: "green", icon: "waypoint" },
  { id: 2, ref: "SH-1002", title: "Delivered successfully", detail: "Bangalore → Hyderabad", time: "12m ago", tone: "green", icon: "delivered" },
  { id: 3, ref: "TRK-005", title: "Departed warehouse", detail: "Kolkata Warehouse", time: "28m ago", tone: "blue", icon: "warehouse" },
  { id: 4, ref: "TRK-004", title: "Maintenance scheduled", detail: "Jaipur Service Center", time: "1h ago", tone: "orange", icon: "wrench" },
  { id: 5, ref: "SH-1003", title: "Delayed by 2 hours", detail: "Chennai → Coimbatore", time: "2h ago", tone: "red", icon: "alert" },
];
