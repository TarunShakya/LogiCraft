import { useState, useEffect } from "react";
import { Search, Menu, Sun, Moon } from "lucide-react";
import NotificationBell from "@/components/NotificationBell";
import { useGlobalSearch } from "@/context/SearchContext";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

export default function Header({ setSidebarOpen, darkMode, setDarkMode }) {
  const { globalQuery, setGlobalQuery } = useGlobalSearch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  // ✅ PROFILE PHOTO - Settings se aayi photo yahan dikhegi!
  const [headerPhoto, setHeaderPhoto] = useState(() => localStorage.getItem("logicraft_profile_photo") || "");

  useEffect(() => {
    const update = () => setHeaderPhoto(localStorage.getItem("logicraft_profile_photo") || user?.photo || "");
    update();
    window.addEventListener("profile-photo-updated", update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener("profile-photo-updated", update);
      window.removeEventListener("storage", update);
    };
  }, [user?.photo]);

  const handleSearch = (e) => {
    const value = e.target.value;
    setGlobalQuery(value);
    // Agar Overview / Analytics / Dashboard pe ho, toh Shipments pe le jao - Wahan search dikhega
    if (value && (location.pathname === "/overview" || location.pathname === "/" || location.pathname === "/analytics")) {
      navigate("/shipments");
    }
  };

  return (
    <header className="sticky top-0 z-30 flex min-h- w-full items-center justify-between gap-6 border-b border-[#1E293B] bg-[#0F172A] px-6 py-4">
      <div className="flex min-w-0 flex-1 items-center gap-4">
        <button onClick={() => setSidebarOpen(true)} className="shrink-0 rounded-lg p-2.5 hover:bg-white/10 lg:hidden">
          <Menu className="h-5 w-5 text-white" />
        </button>

        <div className="flex h-11 w-full max-w-md items-center gap-2.5 rounded-full border border-[#334155] bg-[#1E293B] px-4">
          <Search className="h-4 w-4 shrink-0 text-[#94A3B8]" />
          <input
            value={globalQuery}
            onChange={handleSearch}
            placeholder="Search shipments, drivers, vehicles..."
            className="w-full bg-transparent text-sm text-white outline-none placeholder:text-[#64748B]"
          />
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <NotificationBell />
        <button onClick={() => setDarkMode(!darkMode)} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#334155] bg-[#1E293B] hover:bg-[#334155]">
          {darkMode ? <Sun className="h-5 w-5 text-[#FBBF24]" /> : <Moon className="h-5 w-5 text-[#94A3B8]" />}
        </button>
        <div
          className="flex shrink-0 cursor-pointer items-center gap-3 border-l border-[#334155] pl-4"
          onClick={() => navigate("/settings")}
          title="Go to Settings"
        >
          {/* ✅ PHOTO - Agar Settings se photo hai toh wahi, nahi toh purana avatar */}
          {headerPhoto ? (
            <img src={headerPhoto} className="h-10 w-10 shrink-0 rounded-full object-cover ring-2 ring-[#2563EB]" alt="avatar" />
          ) : (
            <img src="https://i.pravatar.cc/32?img=12" className="h-10 w-10 shrink-0 rounded-full object-cover" alt="avatar" />
          )}
          <div className="hidden leading-tight sm:block">
            <div className="whitespace-nowrap text-sm font-semibold text-white">{user?.name || "Tarun Shakya"}</div>
            <div className="text-xs capitalize text-[#94A3B8]">{user?.role || "Admin"}</div>
          </div>
        </div>
      </div>
    </header>
  );
}