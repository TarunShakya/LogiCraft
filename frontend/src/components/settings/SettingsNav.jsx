import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronRight, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import Avatar from "./Avatar";
import { SECTIONS } from "./sections";

export default function SettingsNav({ active, onSelect, user }) {
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState(false);

  function logout() {
    // TODO: call your logout API if you have one, and clear whatever your login stores
    localStorage.removeItem("token");
    sessionStorage.clear();
    navigate("/login", { replace: true });
  }

  return (
    <nav aria-label="Settings sections" className="space-y-4">
      {/* Phones: profile summary card (opens Profile) */}
      <button type="button" onClick={() => onSelect("profile")} className="block w-full text-left lg:hidden">
        <Card className="flex items-center gap-3 p-4">
          <Avatar name={user.name} src={user.photo} className="h-12 w-12" />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold">{user.name}</span>
            <span className="block truncate text-xs text-muted-foreground">{user.email}</span>
          </span>
          <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
        </Card>
      </button>

      <Card className="overflow-hidden p-1.5">
        <ul>
          {SECTIONS.map((s) => (
            <li key={s.key} className={s.key === "profile" ? "hidden lg:block" : ""}>
              <button
                type="button"
                onClick={() => onSelect(s.key)}
                aria-current={active === s.key ? "page" : undefined}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-colors ${
                  active === s.key ? "lg:bg-primary/10 lg:text-primary" : "hover:bg-muted/60"
                }`}
              >
                <s.icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span className="flex-1 text-left">{s.label}</span>
                <ChevronRight className="h-4 w-4 text-muted-foreground lg:hidden" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      </Card>

      {/* Log out */}
      <Card className="p-1.5">
        {confirming ? (
          <div role="group" aria-label="Confirm log out" className="space-y-3 p-3">
            <p className="text-sm font-medium">Log out of LogiCraft?</p>
            <div className="flex gap-2">
              <Button type="button" variant="outline" autoFocus onClick={() => setConfirming(false)} className="h-10 flex-1">Cancel</Button>
              <Button type="button" onClick={logout} className="h-10 flex-1 bg-red-600 text-white hover:bg-red-700">Log out</Button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-red-600 transition-colors hover:bg-red-500/10"
          >
            <LogOut className="h-5 w-5 shrink-0" aria-hidden="true" />
            Log out
          </button>
        )}
      </Card>
    </nav>
  );
}