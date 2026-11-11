import { useState, useEffect } from "react";
import { Map, MessageSquare, MessageCircle, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import SectionCard from "./SectionCard";
import api from "@/api/api"; // <-- 1. ADD

const INITIAL = [
  { key: "maps", name: "【entity-Google Maps¦canonical_name=Google Maps】", sub: "Live tracking and route maps.", icon: Map, connected: true },
  { key: "slack", name: "Slack", sub: "Send delay alerts to a channel.", icon: MessageSquare, connected: false },
  { key: "whatsapp", name: "WhatsApp Business", sub: "Notify customers about deliveries.", icon: MessageCircle, connected: false },
  { key: "【entity-zapier¦canonical_name=Zapier】", name: "【entity-Zapier¦canonical_name=Zapier】", sub: "Connect LogiCraft to other apps.", icon: Zap, connected: false },
];

export default function IntegrationsSection() {
  const [items, setItems] = useState(INITIAL);
  const [loading, setLoading] = useState(true);

  // <-- 2. Backend se fetch
  useEffect(() => {
    const fetchIntegrations = async () => {
      try {
        const res = await api.get("/auth/me");
        console.log("INTEGRATIONS API:", res.data);
        const userIntegrations = res.data.data?.user?.integrations || res.data.user?.integrations || res.data.integrations;
        if (userIntegrations) {
          setItems(prev => prev.map(i => ({
            ...i,
            connected: userIntegrations[i.key] !== undefined ? userIntegrations[i.key] : i.connected
          })));
        }
      } catch (err) {
        console.error("Integrations fetch fail - mock dikhega", err);
      } finally {
        setLoading(false);
      }
    };
    fetchIntegrations();
  }, []);

  const toggle = async (key) => {
    const current = items.find(i => i.key === key);
    const newConnected = !current.connected;
    
    // UI pehle update
    setItems((l) => l.map((i) => (i.key === key ? { ...i, connected: newConnected } : i)));

    // Backend me bhi save
    try {
      await api.put("/settings/integrations", { [key]: newConnected });
      console.log(`Integration ${key} ${newConnected ? 'connected' : 'disconnected'}`);
    } catch (err) {
      console.error("Failed to save integration", err);
      // Rollback if failed
      setItems((l) => l.map((i) => (i.key === key ? { ...i, connected: !newConnected } : i)));
    }
  };

  if (loading) {
    return (
      <SectionCard title="Integrations" description="Connect LogiCraft to the tools your team already uses.">
        <div className="p-6 text-center text-sm text-muted-foreground">Loading integrations...</div>
      </SectionCard>
    );
  }

  return (
    <SectionCard title="Integrations" description="Connect LogiCraft to the tools your team already uses.">
      <ul className="grid gap-3 sm:grid-cols-2">
        {items.map((i) => (
          <li key={i.key} className="flex flex-col gap-3 rounded-xl border p-4">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"><i.icon className="h-5 w-5" aria-hidden="true" /></span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{i.name}</p>
                <p className="text-xs text-muted-foreground">{i.sub}</p>
              </div>
              {i.connected && <span className="rounded-full bg-green-500/10 px-2 py-0.5 text-xs font-medium text-green-700 dark:text-green-400">Connected</span>}
            </div>
            <Button type="button" variant={i.connected ? "outline" : "default"} onClick={() => toggle(i.key)} className="h-9 w-full">
              {i.connected ? "Disconnect" : "Connect"}
            </Button>
          </li>
        ))}
      </ul>
    </SectionCard>
  );
}