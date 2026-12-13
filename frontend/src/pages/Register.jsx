import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { User, Mail, Building2, Phone, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import AuthLayout from "@/components/layout/AuthLayout";
import FormField from "@/components/auth/FormField";
import api from "@/api/api";

export default function Register() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [role, setRole] = useState(""); // ✅ Default KHALI hai - Koi default nahi!
  const [success, setSuccess] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));

    // ✅ Role check - Select nahi kiya toh Register nahi hoga!
    if (!role) {
      setError("❌ Pehle Role select karo - Dispatcher / Driver / User!");
      return;
    }
    if (data.password !== data.confirmPassword) {
      setError("Passwords don't match. Re-enter both fields.");
      return;
    }
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const res = await api.post("/auth/register", {
        name: data.name,
        email: data.email,
        password: data.password,
        company: data.company,
        phone: data.phone,
        role: role, // ✅ Chuna hua Role bhejo!
      });
      console.log("REGISTER SUCCESS:", res.data);
      // ✅ Approval wala message!
      setSuccess("✅ Register ho gaya! Admin ke Approval ka wait karo, phir Login kar paoge!");
      setTimeout(() => navigate("/login"), 2500);
    } catch (err) {
      console.error("REGISTER ERROR:", err.response?.data || err.message);
      setError(err.response?.data?.message || "Register failed. Email already exists?");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout title="Create your account" subtitle="Start tracking your fleet in minutes.">
      <form onSubmit={onSubmit} className="space-y-">
        <FormField id="name" label="Full name" icon={User} placeholder="Tarun Shakya" autoComplete="name" required />
        <FormField id="email" label="Work email" icon={Mail} type="email" placeholder="you@company.com" autoComplete="email" required />
        <div className="grid gap- sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          <FormField id="company" label="Company" icon={Building2} placeholder="Company name" autoComplete="organization" required />
          <FormField id="phone" label="Phone" icon={Phone} type="tel" placeholder="+91 98765 43210" autoComplete="tel" />
        </div>

        {/* ✅ NEW - Role Choice - Koi Default Nahi! */}
        <div className="space-y-1.5">
          <Label htmlFor="role">Role *</Label>
          <select
            id="role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            required
            className="h-11 w-full rounded-lg border bg-white px-3 text-sm dark:bg-[#0F172A] dark:text-white"
          >
            <option value="" disabled>-- Select Role --</option>
            <option value="dispatcher">Dispatcher</option>
            <option value="driver">Driver</option>
            <option value="viewer">User</option>
          </select>
          <p className="text-xs text-[#64748B]">
            Dispatcher = Shipment bana sakta hai • Driver = Sirf apni Shipment dekhega • User = Sirf dekh sakta hai
          </p>
        </div>

        <FormField id="password" label="Password" icon={Lock} type="password" placeholder="At least 8 characters" autoComplete="new-password" minLength={8} required />
        <FormField id="confirmPassword" label="Confirm password" icon={Lock} type="password" placeholder="Re-enter password" autoComplete="new-password" required />

        {error && <p role="alert" className="text-sm text-red-600 bg-[#FEE2E2] border border-[#FECACA] p-2.5 rounded-">{error}</p>}
        {success && <p role="alert" className="text-sm text-green-700 bg-green-50 border border-green-200 p-2.5 rounded-">{success}</p>}

        <div className="flex items-start gap-2">
          <Checkbox id="terms" checked={agreed} onCheckedChange={(v) => setAgreed(v === true)} className="mt-0.5" />
          <Label htmlFor="terms" className="text- font-normal leading-snug text-[#5B6B8A]">
            I agree to the{" "}
            <Link to="/terms" className="font-semibold text-primary hover:underline">Terms of Service</Link> and{" "}
            <Link to="/privacy" className="font-semibold text-primary hover:underline">Privacy Policy</Link>
          </Label>
        </div>

        <Button type="submit" disabled={loading || !agreed} className="h-12 w-full rounded- text- font-semibold">
          {loading ? "Creating account…" : "Create account"}
        </Button>

        <p className="text-center text-sm text-[#5B6B8A]">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-primary hover:underline">Sign in</Link>
        </p>
      </form>
    </AuthLayout>
  );
}