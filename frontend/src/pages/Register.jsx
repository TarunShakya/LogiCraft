import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { User, Mail, Building2, Phone, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import AuthLayout from "@/components/layout/AuthLayout";
import FormField from "@/components/auth/FormField";
import api from "@/api/api";

export default function Register() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [role, setRole] = useState("");
  const [success, setSuccess] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    if (!role) {
      setError("Pehle Role select karo - Dispatcher / Driver / User!");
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
      await api.post("/auth/register", {
        name: data.name,
        email: data.email,
        password: data.password,
        company: data.company,
        phone: data.phone,
        role: role,
      });
      setSuccess("Register ho gaya! Admin ke Approval ka wait karo, phir Login kar paoge!");
      setTimeout(() => navigate("/login"), 2500);
    } catch (err) {
      setError(err.response?.data?.message || "Register failed. Email already exists?");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout title="Create your account" subtitle="Start tracking your fleet in minutes.">
      <form onSubmit={onSubmit} className="space-y-4">
        <FormField id="name" label="Full name" icon={User} placeholder="Tarun Shakya" autoComplete="name" required />
        <FormField id="email" label="Work email" icon={Mail} type="email" placeholder="you@company.com" autoComplete="email" required />

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="company" label="Company" icon={Building2} placeholder="Company name" autoComplete="organization" required />
          <FormField id="phone" label="Phone" icon={Phone} type="tel" placeholder="+91 98765 43210" autoComplete="tel" />
        </div>

        {/* ✅ ROLE - Final! */}
        <div className="space-y-1.5">
          <Label htmlFor="role" className="text-sm font-semibold text-slate-900">Role</Label>
          <div className="relative">
            <User className="absolute left-3 top-3 h-4 w-4 text-slate-400 pointer-events-none" />
            <select
              id="role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              required
              className="h-11 w-full rounded-lg border border-slate-200 bg-slate-100 pl-9 pr-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:bg-white"
            >
              <option value="" disabled>-- Select Role --</option>
              <option value="dispatcher">Dispatcher</option>
              <option value="driver">Driver</option>
              <option value="viewer">User</option>
            </select>
          </div>
        </div>

        <FormField id="password" label="Password" icon={Lock} type="password" placeholder="At least 8 characters" autoComplete="new-password" minLength={8} required />
        <FormField id="confirmPassword" label="Confirm password" icon={Lock} type="password" placeholder="Re-enter password" autoComplete="new-password" required />

        {error && <p role="alert" className="text-sm text-red-600 bg-red-50 border border-red-200 p-2.5 rounded-lg">{error}</p>}
        {success && <p role="alert" className="text-sm text-green-700 bg-green-50 border border-green-200 p-2.5 rounded-lg">{success}</p>}

        <label className="flex items-start gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className="mt-1 h-4 w-4 shrink-0 accent-blue-600"
          />
          <span className="text-sm leading-5 text-slate-600">
            I agree to the{" "}
            <Link to="/terms" className="font-semibold text-blue-600 hover:underline">Terms of Service</Link>{" "}
            and{" "}
            <Link to="/privacy" className="font-semibold text-blue-600 hover:underline">Privacy Policy</Link>
          </span>
        </label>

        <Button type="submit" disabled={loading || !agreed} className="h-12 w-full rounded-lg text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white">
          {loading ? "Creating account..." : "Create account"}
        </Button>

        <p className="text-center text-sm text-slate-500">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-blue-600 hover:underline">Sign in</Link>
        </p>
      </form>
    </AuthLayout>
  );
}