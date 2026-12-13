import {
  LayoutDashboard,
  MapPin,
  Package,
  Truck,
  Users,
  ClipboardList,
  Warehouse,
  BarChart3,
  Settings,
  Sparkles, FileText, Clock
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext"; // ✅ NEW!

const menu = [
  { icon: LayoutDashboard, label: "Overview", path: "/overview" },
  { icon: MapPin, label: "Live Tracking", path: "/tracking" },
  { icon: Package, label: "Shipments", path: "/shipments" },
  { icon: Truck, label: "Vehicles", path: "/vehicles" },
  { icon: Users, label: "Drivers", path: "/drivers" },
  { icon: ClipboardList, label: "Dispatch Board", path: "/dispatch" },
  { icon: Warehouse, label: "Warehouses", path: "/warehouses" },
  { icon: BarChart3, label: "Analytics", path: "/analytics" },
  { icon: Settings, label: "Settings", path: "/settings" },
  { label: "AI Insights", path: "/ai-insights", icon: Sparkles },
  { label: "Reports", path: "/reports", icon: FileText },
  // ✅ NEW - Sirf Admin ko dikhega!
  { label: "Pending Approvals", path: "/admin-approvals", icon: Clock, adminOnly: true },
];

export default function Sidebar({ open, setOpen }) {
  const location = useLocation();
  const { user } = useAuth(); // ✅ NEW - Login wala kaun hai?

  // ✅ NEW - Admin nahi hai toh Pending Approvals hata do!
  const visibleMenu = menu.filter((item) => {
    if (item.adminOnly && user?.role !== "admin") return false;
    return true;
  });

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}
      <aside
        className={`fixed left-0 top-0 h-screen w- bg-[#0F172A] text-white flex flex-col z-50 transition-transform duration-200 lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="p-4 flex items-center gap-2 border-b border-[#1E293B] shrink-0">
          <div className="w-8 h-8 bg-[#2563EB] rounded-lg flex items-center justify-center">
            <Truck className="w-5 h-5" />
          </div>
          <div>
            <div className="font-bold text-sm">LogiCraft</div>
            <div className="text- text-[#94A3B8]">
              Logistics & Fleet Management
            </div>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {visibleMenu.map((item) => {
            const active =
              location.pathname === item.path ||
              (item.path === "/" && location.pathname === "/overview");
            return (
              <Link
                key={item.label}
                to={item.path}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition ${active ? "bg-[#2563EB] text-white" : "text-[#94A3B8] hover:bg-[#1E293B] hover:text-white"}`}
              >
                <item.icon className="w-5 h-5 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-3 shrink-0">
          <div className="bg-[#1E293B] rounded-lg px-3 py-2 flex items-center gap-2 text-xs text-[#94A3B8] border border-[#334155]">
            <span className="w-2 h-2 bg-[#16A34A] rounded-full animate-pulse"></span>
            System Online
          </div>
        </div>
      </aside>
    </>
  );
}