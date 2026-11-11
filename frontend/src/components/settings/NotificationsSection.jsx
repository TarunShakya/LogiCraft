import { useState, useEffect } from "react";
import SectionCard from "./SectionCard";
import Toggle from "./Toggle";
import api from "@/api/api"; // <-- 1. ADD

const INITIAL = [
  { key: "delays", label: "Delay alerts", sub: "Get notified when a shipment is running late.", on: true },
  { key: "delivered", label: "Delivery updates", sub: "Know when a shipment is delivered.", on: true },
  { key: "maintenance", label: "Maintenance reminders", sub: "Service due dates for your vehicles.", on: true },
  { key: "email", label: "Email notifications", sub: "Receive alerts in your inbox.", on: false },
  { key: "weekly", label: "Weekly report", sub: "A summary of deliveries and fleet usage.", on: false },
];

export default function NotificationsSection() {
  const [items, setItems] = useState(INITIAL);
  const [loading, setLoading] = useState(true);

  // <-- 2. Backend se fetch
  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await api.get("/auth/me"); // Ya /users/me/preferences
        console.log("NOTIFICATIONS API:", res.data);
        const prefs = res.data.data?.user?.notifications || res.data.user?.notifications || res.data.notifications;
        if (prefs) {
          setItems(prev => prev.map(i => ({
            ...i,
            on: prefs[i.key] !== undefined ? prefs[i.key] : i.on
          })));
        }
      } catch (err) {
        console.error("Notifications fetch fail - mock dikhega", err);
      } finally {
        setLoading(false);
      }
    };
    fetchNotifications();
  }, []);

  const set = async (key, on) => {
    setItems((l) => l.map((i) => (i.key === key ? { ...i, on } : i)));
    
    // Backend me bhi save karo
    try {
     await api.put("/settings/notifications", { [key]: on });
      console.log(`Notification ${key} updated to ${on}`);
    } catch (err) {
      console.error("Failed to save notification", err);
    }
  };

  if (loading) {
    return (
      <SectionCard title="Notifications" description="Choose which alerts you receive.">
        <div className="p-6 text-center text-sm text-muted-foreground">Loading preferences...</div>
      </SectionCard>
    );
  }

  return (
    <SectionCard title="Notifications" description="Choose which alerts you receive.">
      <ul className="divide-y rounded-xl border">
        {items.map((i) => (
          <li key={i.key} className="flex items-center justify-between gap-4 p-4">
            <div>
              <p className="text-sm font-semibold">{i.label}</p>
              <p className="text-xs text-muted-foreground">{i.sub}</p>
            </div>
            <Toggle checked={i.on} onChange={(v) => set(i.key, v)} label={i.label} />
          </li>
        ))}
      </ul>
    </SectionCard>
  );
}