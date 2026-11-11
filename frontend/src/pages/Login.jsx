import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import AuthLayout from "@/components/layout/AuthLayout";
import FormField from "@/components/auth/FormField";
import api from "@/api/api"; // <-- 1. ADD KARO
import { useAuth } from "@/context/AuthContext"; // <-- 2. ADD KARO

export default function Login() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(""); // <-- 3. ADD KARO error dikhane ke liye
  const { login } = useAuth(); // <-- 4. ADD KARO

  async function onSubmit(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    setLoading(true);
    setError("");
    try {
      // <-- 5. YE 3 LINES ADD KARO - TODO ki jagah
      const res = await api.post("/auth/login", {
        email: data.email,
        password: data.password
      });
      console.log("LOGIN SUCCESS:", res.data); // Console me dekho kya aaya
      login(res.data); // token + user localStorage me save
      navigate("/overview"); // Dashboard pe le jao
    } catch (err) {
      console.error("LOGIN ERROR:", err.response?.data || err.message);
      setError(err.response?.data?.message || "Invalid email or password. Backend running hai?");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to manage your logistics operations.">
      <form onSubmit={onSubmit} className="space-y-">
        {/* Error dikhana */}
        {error && (
          <div className="bg-[#FEE2E2] text-[#DC2626] text- p-3 rounded- border border-[#FECACA]">
            {error}
          </div>
        )}

        <FormField id="email" label="Email address" icon={Mail} type="email" placeholder="you@company.com" autoComplete="email" required />
        <FormField id="password" label="Password" icon={Lock} type="password" placeholder="Enter your password" autoComplete="current-password" required />

        <div className="flex items-center justify-between text-">
          <div className="flex items-center gap-2">
            <Checkbox id="remember" name="remember" />
            <Label htmlFor="remember" className="font-normal text-[#0F1B3D]">Remember me</Label>
          </div>
          <Link to="/forgot-password" className="font-semibold text-primary hover:underline">Forgot password?</Link>
        </div>

        <Button type="submit" disabled={loading} className="h-12 w-full rounded- text- font-semibold">
          {loading ? "Signing in…" : "Sign in"}
        </Button>

        <p className="text-center text-sm text-[#5B6B8A]">
          New to LogiCraft?{" "}
          <Link to="/register" className="font-semibold text-primary hover:underline">Create an account</Link>
        </p>
      </form>
    </AuthLayout>
  );
}