import { useState, useEffect, useRef } from "react";
import { io } from "socket.io-client";
import { Bell, Package, Truck, Sparkles, CheckCheck, X } from "lucide-react";
import api from "@/api/api";
import { useNavigate } from "react-router-dom";

const getIcon = (type) => {
  if (type === "vehicle") return { icon: Truck, bg: "bg-[#DBEAFE]", color: "text-[#2563EB]" };
  if (type === "ai") return { icon: Sparkles, bg: "bg-[#FEF3C7]", color: "text-[#D97706]" };
  return { icon: Package, bg: "bg-[#DCFCE7]", color: "text-[#16A34A]" };
};

const timeAgo = (date) => {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
};

export default function NotificationBell() {
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();

  const load = async () => {
    try {
      const res = await api.get("/notifications");
      setNotifications(res.data.data?.notifications || []);
      setUnread(res.data.data?.unreadCount || 0);
    } catch (e) {}
  };

  useEffect(() => {
    load();
    const socket = io(import.meta.env.VITE_API_URL?.replace("/api", "") || "https://logicraft-d1m1.onrender.com", {
  transports: ["websocket", "polling"]
});
    socket.on("notification:new", (notif) => {
      setNotifications(prev => [notif, ...prev].slice(0, 20));
      setUnread(prev => prev + 1);
    });
    return () => socket.disconnect();
  }, []);

  useEffect(() => {
    const close = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const markAll = async () => {
    try { await api.put("/notifications/read-all"); } catch (e) {}
    setUnread(0);
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  const onClickNotif = async (n) => {
    if (!n.isRead) {
      try { await api.put(`/notifications/${n._id}/read`); } catch (e) {}
      setUnread(prev => Math.max(0, prev - 1));
      setNotifications(prev => prev.map(x => x._id === n._id ? { ...x, isRead: true } : x));
    }
    setOpen(false);
    if (n.link) navigate(n.link);
  };

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen(!open)} className={`relative flex h-10 w-10 items-center justify-center rounded-full transition ${open ? "bg-[#EFF6FF] dark:bg-[#1E3A8A]/30" : "hover:bg-[#F1F5F9] dark:hover:bg-[#0F172A]"}`}>
        <Bell className={`h-5 w-5 ${open ? "text-[#2563EB]" : "text-[#64748B] dark:text-[#94A3B8]"}`} />
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#EF4444] px-1 text- font-bold text-white ring-2 ring-white dark:ring-[#1E293B] animate-pulse">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w- max-w- overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-[0_20px_50px_rgba(0,0,0,0.15)] dark:border-[#334155] dark:bg-[#1E293B] z-50">
          <div className="flex items-center justify-between border-b border-[#F1F5F9] px-4 py-3 dark:border-[#334155]">
            <div>
              <h3 className="text-sm font-bold text-[#0F172A] dark:text-white">Notifications</h3>
              <p className="text- text-[#64748B]">{unread > 0 ? `${unread} unread` : "All caught up!"}</p>
            </div>
            <div className="flex items-center gap-2">
              {unread > 0 && <button onClick={markAll} className="flex items-center gap-1 text-xs font-medium text-[#2563EB] hover:underline"><CheckCheck className="h-3.5 w-3.5" />Mark all read</button>}
              <button onClick={() => setOpen(false)} className="rounded-full p-1 hover:bg-[#F1F5F9] dark:hover:bg-[#334155]"><X className="h-4 w-4 text-[#64748B]" /></button>
            </div>
          </div>

          <div className="max-h- overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F1F5F9] dark:bg-[#0F172A]"><Bell className="h-6 w-6 text-[#94A3B8]" /></div>
                <p className="text-sm font-medium text-[#0F172A] dark:text-white">No notifications yet</p>
                <p className="text-xs text-[#64748B]">Jab koi shipment bane ya update ho - Yahan dikhega!</p>
              </div>
            ) : notifications.map(n => {
              const { icon: Icon, bg, color } = getIcon(n.type);
              return (
                <button key={n._id} onClick={() => onClickNotif(n)} className={`flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-[#F8FAFC] dark:hover:bg-[#0F172A] ${!n.isRead ? "bg-[#EFF6FF]/60 dark:bg-[#1E3A8A]/10" : ""}`}>
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${bg}`}><Icon className={`h-4 w-4 ${color}`} /></span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="truncate text-sm font-semibold text-[#0F172A] dark:text-white">{n.title}</span>
                      {!n.isRead && <span className="h-2 w-2 shrink-0 rounded-full bg-[#2563EB]" />}
                    </span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-[#64748B] dark:text-[#94A3B8]">{n.message}</span>
                    <span className="mt-1 block text- text-[#94A3B8]">{timeAgo(n.createdAt)}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="border-t border-[#F1F5F9] bg-[#F8FAFC] px-4 py-2.5 text-center dark:border-[#334155] dark:bg-[#0F172A]">
            <span className="text- text-[#64748B]">Real-time • Socket.io Live</span>
          </div>
        </div>
      )}
    </div>
  );
}