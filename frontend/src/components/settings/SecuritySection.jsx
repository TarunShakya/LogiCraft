import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import SectionCard from "./SectionCard";
import Toggle from "./Toggle";
import api from "@/api/api"; // <-- 1. ADD

export default function SecuritySection() {
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [twoFA, setTwoFA] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => { setPw((p) => ({ ...p, [k]: e.target.value })); setMessage(""); };

  async function submit(e) {
    e.preventDefault();
    if (pw.next.length < 8) return setMessage("error:New password must be at least 8 characters.");
    if (pw.next !== pw.confirm) return setMessage("error:Passwords don't match. Re-enter both fields.");
    
    setLoading(true);
    try {
      const res = await api.put("/auth/update-password", {
        currentPassword: pw.current,
        newPassword: pw.next
      });
      console.log("PASSWORD API:", res.data);
      setPw({ current: "", next: "", confirm: "" });
      setMessage("ok:Password updated successfully!");
      setTimeout(() => setMessage(""), 3000);
    } catch (err) {
      console.error("Password update fail", err);
      const msg = err.response?.data?.message || "Failed to update password";
      setMessage(`error:${msg}`);
    } finally {
      setLoading(false);
    }
  }

  const handleTwoFA = async (value) => {
    setTwoFA(value);
    try {
      await api.put("/settings/2fa", { enabled: value });
      console.log(`2FA ${value ? 'enabled' : 'disabled'}`);
    } catch (err) {
      console.error("Failed to update 2FA", err);
    }
  };

  const fields = [["current", "Current password", "current-password"], ["next", "New password", "new-password"], ["confirm", "Confirm new password", "new-password"]];

  return (
    <SectionCard title="Security" description="Protect your account with a strong password and two-step sign-in.">
      <form onSubmit={submit} className="space-y-4">
        {fields.map(([k, label, auto]) => (
          <div key={k} className="space-y-1.5 sm:max-w-sm">
            <Label htmlFor={`s-${k}`} className="text- font-semibold">{label}</Label>
            <Input id={`s-${k}`} type="password" autoComplete={auto} value={pw[k]} onChange={set(k)} className="h-10" required disabled={loading} />
          </div>
        ))}
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
          {message && <p role="status" className={`text-sm ${message.startsWith("error") ? "text-red-600" : "text-green-600"}`}>{message.slice(message.indexOf(":") + 1)}</p>}
          <Button type="submit" className="h-11 w-full sm:w-auto" disabled={loading}>
            {loading ? "Updating..." : "Update Password"}
          </Button>
        </div>
      </form>
      <div className="mt-6 flex items-center justify-between gap-4 rounded-xl border p-4">
        <div>
          <p className="text-sm font-semibold">Two-step verification</p>
          <p className="text-xs text-muted-foreground">Ask for a code when you sign in on a new device.</p>
        </div>
        <Toggle checked={twoFA} onChange={handleTwoFA} label="Two-step verification" />
      </div>
    </SectionCard>
  );
}