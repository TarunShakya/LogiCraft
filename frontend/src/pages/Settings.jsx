import { useEffect, useState } from "react";
import { ChevronLeft } from "lucide-react";
import { SECTIONS } from "@/components/settings/sections";
import SettingsNav from "@/components/settings/SettingsNav";
import ProfileSection from "@/components/settings/ProfileSection";
import UsersSection from "@/components/settings/UsersSection";
import NotificationsSection from "@/components/settings/NotificationsSection";
import PreferencesSection from "@/components/settings/PreferencesSection";
import SecuritySection from "@/components/settings/SecuritySection";
import IntegrationsSection from "@/components/settings/IntegrationsSection";
import ProfilePhotoUpload from "@/components/settings/ProfilePhotoUpload";
import api from "@/api/api";
import { useAuth } from "@/context/AuthContext";

const FALLBACK_USER = {
  name: "Tarun Shakya",
  email: "tarun@gmail.com",
  title: "Admin",
  phone: "+91 98765 43210",
  bio: "Logistics & Fleet Management",
  photo: null,
};

export default function Settings() {
  const { user: authUser } = useAuth();
  // RBAC: Sirf Admin Users dekh sakta hai
  const isAdmin = authUser?.role === "admin";

  const [user, setUser] = useState(authUser || FALLBACK_USER);
  const [active, setActive] = useState("profile");
  const [open, setOpen] = useState(false);
  const label = SECTIONS.find((s) => s.key === active)?.label;

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await api.get("/auth/me");
        console.log("SETTINGS API:", res.data);
        const realUser =
          res.data.data?.user || res.data.user || res.data.data || res.data;
        if (realUser) {
          setUser((prev) => ({
            ...prev,
            ...realUser,
            name: realUser.name || prev.name,
            email: realUser.email || prev.email,
            title: realUser.role || realUser.title || prev.title,
            phone: realUser.phone || prev.phone,
          }));
        }
      } catch (err) {
        console.error("Settings fetch fail - using auth user", err);
        if (authUser) {
          setUser((prev) => ({
            ...prev,
            ...authUser,
            name: authUser.name || prev.name,
            email: authUser.email || prev.email,
            title: authUser.role || prev.title,
          }));
        }
      }
    };

    if (!authUser) {
      fetchUser();
    } else {
      setUser((prev) => ({
        ...prev,
        ...authUser,
        name: authUser.name || prev.name,
        email: authUser.email || prev.email,
        title: authUser.role || authUser.title || prev.title,
        phone: authUser.phone || prev.phone,
      }));
    }
  }, [authUser]);

  useEffect(() => {
    document.title = `${open ? label : "Settings"} | LogiCraft`;
  }, [open, label]);

  const select = (key) => {
    // RBAC: Driver/Dispatcher Users tab khol hi nahi sakta
    if (key === "users" && !isAdmin) {
      alert("Only Admin can view Users!");
      return;
    }
    setActive(key);
    setOpen(true);
    window.scrollTo({ top: 0 });
  };

  const updateUser = async (patch) => {
    setUser((u) => ({ ...u, ...patch }));
    try {
      await api.put("/auth/me", patch);
      console.log("User updated in backend");
    } catch (err) {
      console.error("Failed to update user in backend", err);
    }
  };

  // RBAC: Users section sirf Admin ke liye render karo
  const content = {
    // ✅ FIX: Profile me sabse upar Photo Upload Card laga diya!
    profile: (
      <div className="space-y-4">
        <div className="rounded-xl border bg-card p-5">
          <h3 className="mb-4 font-bold">Profile Photo</h3>
          <ProfilePhotoUpload />
        </div>
        <ProfileSection user={user} onChange={updateUser} />
      </div>
    ),
    users: isAdmin ? (
      <UsersSection />
    ) : (
      <ProfileSection user={user} onChange={updateUser} />
    ),
    notifications: <NotificationsSection />,
    preferences: <PreferencesSection />,
    security: <SecuritySection />,
    integrations: <IntegrationsSection />,
  }[active];

  // Nav me bhi Users tab hide karo - agar SettingsNav sections prop leta hai toh
  const visibleSections = SECTIONS.filter((s) => {
    if (s.key === "users" && !isAdmin) return false;
    return true;
  });

  return (
    <div className="space-y-5 p-4 sm:p-6">
      <div>
        <h1 className="text-2xl font-bold leading-tight sm:text-3xl">
          Settings
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your account, preferences and application settings.
        </p>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[260px_minmax(0,1fr)]">
        <div className={`${open ? "hidden" : "block"} lg:block`}>
          <SettingsNav
            active={active}
            onSelect={select}
            user={user}
            sections={visibleSections}
          />
        </div>
        <div
          className={`${open ? "block" : "hidden"} max-w-3xl space-y-4 lg:block`}
        >
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="flex items-center gap-1 text-sm font-medium text-primary lg:hidden"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            Settings
            <span className="sr-only">
              , back to menu. Current section: {label}
            </span>
          </button>
          {content}
        </div>
      </div>
    </div>
  );
}