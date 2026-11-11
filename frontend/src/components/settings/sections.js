import { User, Users, Bell, SlidersHorizontal, ShieldCheck, Plug } from "lucide-react";

export const SECTIONS = [
  { key: "profile", label: "Profile", icon: User },
  { key: "users", label: "Users & Roles", icon: Users },
  { key: "notifications", label: "Notifications", icon: Bell },
  { key: "preferences", label: "System Preferences", icon: SlidersHorizontal },
  { key: "security", label: "Security", icon: ShieldCheck },
  { key: "integrations", label: "Integrations", icon: Plug },
];
