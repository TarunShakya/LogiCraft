import { useState } from "react";
import { Link } from "react-router-dom";
import api from "@/api/api";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setMsg("");
    try {
      const res = await api.post("/auth/forgot-password", { email });
      setMsg("✅ " + res.data.message);
    } catch (err) {
      setMsg("❌ " + (err.response?.data?.message || "Kuch galat ho gaya"));
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] p-4">
      <form onSubmit={handleSubmit} className="w-full max-w-md bg-white rounded-2xl shadow-lg p-6">
        <h1 className="text-2xl font-bold">Forgot Password?</h1>
        <p className="text-sm text-gray-500 mt-1">Apna registered email daalo, reset link bhej denge.</p>
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@logicraft.com" className="mt-4 h-11 w-full rounded-lg border px-3 text-sm" />
        <button disabled={loading} className="mt-4 h-11 w-full rounded-lg bg-[#2563EB] text-white font-medium disabled:opacity-50">{loading ? "Bhej rahe hain..." : "Send Reset Link"}</button>
        {msg && <p className="mt-3 text-sm">{msg}</p>}
        <Link to="/login" className="mt-4 block text-center text-sm text-[#2563EB]">Back to Login</Link>
      </form>
    </div>
  );
}