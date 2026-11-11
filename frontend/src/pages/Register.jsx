import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { User, Mail, Building2, Phone, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import AuthLayout from "@/components/layout/AuthLayout";
import FormField from "@/components/auth/FormField";
import api from "@/api/api"; // <-- 1. ADD KARO

export default function Register() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [agreed, setAgreed] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    if (data.password !== data.confirmPassword) {
      setError("Passwords don't match. Re-enter both fields.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      // <-- 2. YE 8 LINES ADD KARO - TODO ki jagah
      const res = await api.post("/auth/register", {
        name: data.name,
        email: data.email,
        password: data.password,
        company: data.company,
        phone: data.phone
      });
      console.log("REGISTER SUCCESS:", res.data);
      alert("Account created! Now login with your credentials");
      navigate("/login");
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
        <FormField id="password" label="Password" icon={Lock} type="password" placeholder="At least 8 characters" autoComplete="new-password" minLength={8} required />
        <FormField id="confirmPassword" label="Confirm password" icon={Lock} type="password" placeholder="Re-enter password" autoComplete="new-password" required />

        {error && <p role="alert" className="text-sm text-red-600 bg-[#FEE2E2] border border-[#FECACA] p-2.5 rounded-">{error}</p>}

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