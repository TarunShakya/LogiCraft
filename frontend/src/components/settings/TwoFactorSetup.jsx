import { useState } from "react";
import { ShieldCheck, ShieldOff, QrCode } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import api from "@/api/api";

export default function TwoFactorSetup() {
  const [enabled, setEnabled] = useState(() => localStorage.getItem("logicraft_2fa") === "on");
  const [qr, setQr] = useState("");
  const [secret, setSecret] = useState("");
  const [code, setCode] = useState("");
  const [showSetup, setShowSetup] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleEnable = async () => {
    setLoading(true);
    try {
      const res = await api.post("/auth/2fa/setup");
      setQr(res.data.qrCodeUrl); setSecret(res.data.secret); setShowSetup(true);
    } catch (e) { alert("Backend me 2FA route add kiya? " + (e.response?.data?.message || e.message)); } finally { setLoading(false); }
  };

  const handleVerify = async () => {
    if (code.length !== 6) return alert("6-digit code daalo!");
    try {
      await api.post("/auth/2fa/verify", { token: code });
      localStorage.setItem("logicraft_2fa", "on"); setEnabled(true); setShowSetup(false);
      alert("2FA Enabled! Ab login pe OTP maangega.");
    } catch (e) { alert(e.response?.data?.message || "Verify failed!"); }
  };

  const handleDisable = async () => {
    if (!confirm("2FA band karna hai?")) return;
    try {
      await api.post("/auth/2fa/disable");
      localStorage.setItem("logicraft_2fa", "off"); setEnabled(false); setShowSetup(false);
      alert("2FA Disabled!");
    } catch (e) { alert("Disable failed!"); }
  };

  return (
    <div className="rounded-xl border bg-card p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {enabled ? <ShieldCheck className="h-6 w-6 text-[#16A34A]" /> : <ShieldOff className="h-6 w-6 text-[#94A3B8]" />}
          <div><h3 className="font-bold">Two-Factor Authentication (2FA)</h3><p className="text-xs text-muted-foreground">{enabled ? "ON hai - Google Authenticator se secure hai ✅" : "OFF hai - Enable karke account secure karo"}</p></div>
        </div>
        {enabled
          ? <Button variant="destructive" onClick={handleDisable} className="h-9 text-xs">Disable</Button>
          : <Button onClick={handleEnable} disabled={loading} className="h-9 text-xs">{loading ? "Loading..." : "Enable 2FA"}</Button>}
      </div>

      {showSetup && !enabled && (
        <div className="mt-4 space-y-3 rounded-lg bg-[#F8FAFC] p-4 dark:bg-[#0F172A]">
          <p className="text-sm font-medium flex items-center gap-2"><QrCode className="h-4 w-4" /> Step 1: Google Authenticator app se ye QR scan karo</p>
          {qr && <img src={qr} alt="2FA QR" className="h-40 w-40 rounded-lg border bg-white p-2" />}
          <p className="text-xs text-muted-foreground">Manual key: <b className="select-all">{secret}</b></p>
          <p className="text-sm font-medium">Step 2: App me aaya 6-digit code daalo</p>
          <div className="flex gap-2">
            <Input placeholder="123456" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} className="h-11 max-w- tracking-[0.3em] text-center text-lg font-bold" />
            <Button onClick={handleVerify} className="h-11">Verify & Enable</Button>
          </div>
        </div>
      )}
    </div>
  );
}