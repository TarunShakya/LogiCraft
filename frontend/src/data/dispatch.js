// stage: pending | progress | completed. tag: high | medium | low | ontime | delayed | completed
// Mock data (matches the design). Replace with your API data later.
export const initialItems = [
  { id: "LG-1011", from: "Delhi", to: "Jaipur", region: "North", when: "10 May, 10:00 AM", stage: "pending", tag: "high" },
  { id: "LG-1012", from: "Bangalore", to: "Hyderabad", region: "South", when: "10 May, 02:30 PM", stage: "pending", tag: "medium" },
  { id: "LG-1013", from: "Chennai", to: "Coimbatore", region: "South", when: "10 May, 05:00 PM", stage: "pending", tag: "low" },
  { id: "LG-1014", from: "Pune", to: "Nagpur", region: "West", when: "11 May, 09:00 AM", stage: "pending", tag: "medium" },
  { id: "LG-1015", from: "Kolkata", to: "Ranchi", region: "East", when: "11 May, 11:30 AM", stage: "pending", tag: "high" },
  { id: "LG-1016", from: "Ahmedabad", to: "Surat", region: "West", when: "11 May, 03:00 PM", stage: "pending", tag: "low" },

  { id: "LG-1001", from: "Mumbai", to: "Delhi", region: "West", when: "8 May, 10:30 AM", stage: "progress", tag: "ontime" },
  { id: "LG-1002", from: "Bangalore", to: "Mysore", region: "South", when: "8 May, 02:15 PM", stage: "progress", tag: "ontime" },
  { id: "LG-1003", from: "Chennai", to: "Coimbatore", region: "South", when: "8 May, 06:45 PM", stage: "progress", tag: "delayed" },
  { id: "LG-1004", from: "Pune", to: "Jaipur", region: "West", when: "9 May, 09:20 AM", stage: "progress", tag: "ontime" },
  { id: "LG-1005", from: "Kolkata", to: "Patna", region: "East", when: "9 May, 11:10 AM", stage: "progress", tag: "ontime" },
  { id: "LG-1006", from: "Hyderabad", to: "Pune", region: "South", when: "9 May, 01:40 PM", stage: "progress", tag: "ontime" },
  { id: "LG-1007", from: "Surat", to: "Mumbai", region: "West", when: "9 May, 04:00 PM", stage: "progress", tag: "delayed" },
  { id: "LG-1008", from: "Nagpur", to: "Raipur", region: "Central", when: "9 May, 06:30 PM", stage: "progress", tag: "ontime" },

  { id: "LG-0991", from: "Jaipur", to: "Udaipur", region: "North", when: "5 May, 11:20 AM", stage: "completed", tag: "completed" },
  { id: "LG-0992", from: "Delhi", to: "Agra", region: "North", when: "5 May, 02:40 PM", stage: "completed", tag: "completed" },
  { id: "LG-0993", from: "Lucknow", to: "Kanpur", region: "North", when: "5 May, 05:10 PM", stage: "completed", tag: "completed" },
  { id: "LG-0994", from: "Indore", to: "Bhopal", region: "Central", when: "5 May, 06:55 PM", stage: "completed", tag: "completed" },
];
