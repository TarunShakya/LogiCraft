import { useState, useEffect } from "react";
import { UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import SectionCard from "./SectionCard";
import Avatar from "./Avatar";
import api from "@/api/api"; // <-- 1. ADD

const ROLES = ["Admin", "Dispatcher", "Viewer"];
const INITIAL = [
  { id: 1, name: "Tarun Shakya", email: "tarun@gmail.com", role: "Admin" },
  { id: 2, name: "Neha Gupta", email: "neha@logicraft.in", role: "Dispatcher" },
  { id: 3, name: "【entity-Amit Singh¦canonical_name=Amit Singh】", email: "amit@logicraft.in", role: "Dispatcher" },
  { id: 4, name: "【entity-Pawan Kumar¦canonical_name=Pawan Kumar】", email: "pawan@logicraft.in", role: "Viewer" },
];

export default function UsersSection() {
  const [users, setUsers] = useState(INITIAL); // <-- 2. Mock se start
  const [loading, setLoading] = useState(true);

  // <-- 3. Backend se fetch
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await api.get("/auth/users"); // Ya /users, /auth/all
        console.log("USERS API:", res.data);
        const rawData = res.data.data?.users || res.data.data || res.data.users || res.data || [];
        const dataArray = Array.isArray(rawData) ? rawData : [];
        
        if (dataArray.length > 0) {
          const mapped = dataArray.map((u) => ({
            ...u,
            id: u._id || u.id,
            name: u.name || "User",
            email: u.email || "",
            role: u.role ? u.role.charAt(0).toUpperCase() + u.role.slice(1) : "Viewer",
          }));
          console.log("MAPPED USERS:", mapped);
          setUsers(mapped);
        }
      } catch (err) {
        console.error("Users fetch fail - mock dikhega", err);
        // Mock hi rahega - UI nahi tootega
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const setRole = async (id, role) => {
    // Optimistic update
    setUsers((u) => u.map((x) => (x.id === id ? { ...x, role } : x)));
    
    // Backend me bhi update karo
    try {
      await api.put(`/auth/users/${id}/role`, { role: role.toLowerCase() });
      console.log(`User ${id} role updated to ${role}`);
    } catch (err) {
      console.error("Failed to update role", err);
    }
  };

  if (loading) {
    return (
      <SectionCard title="Users & Roles" description="Control who can view and manage your fleet.">
        <div className="p-6 text-center text-sm text-muted-foreground">Loading users...</div>
      </SectionCard>
    );
  }

  return (
    <SectionCard title="Users & Roles" description="Control who can view and manage your fleet.">
      <div className="mb-4 flex justify-end">
        <Button type="button" className="h-10 w-full gap-2 sm:w-auto"><UserPlus className="h-4 w-4" aria-hidden="true" />Invite User</Button>
      </div>
      <ul className="divide-y rounded-xl border">
        {users.map((u) => (
          <li key={u.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <Avatar name={u.name} className="h-10 w-10" />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{u.name}</p>
                <p className="truncate text-xs text-muted-foreground">{u.email}</p>
              </div>
            </div>
            <select
              aria-label={`Role for ${u.name}`}
              value={u.role}
              onChange={(e) => setRole(u.id, e.target.value)}
              className="h-10 rounded-lg border bg-card px-3 text-sm sm:w-40"
            >
              {ROLES.map((r) => <option key={r}>{r}</option>)}
            </select>
          </li>
        ))}
      </ul>
    </SectionCard>
  );
}