import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "@/api/api";

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [msg, setMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirm) return setMsg("❌ Dono password same nahi hain!");
    try {
      const res = await api.post(`/auth/reset-password/${token}`, { password });
      setMsg("✅ " + res.data.message);
      setTimeout(() => navigate("/login"), 1500);
    } catch (err) {
      setMsg("❌ " + (err.response?.data?.message || "Link expire ho gaya"));
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] p-4">
      <form onSubmit={handleSubmit} className="w-full max-w-md bg-white rounded-2xl shadow-lg p-6">
        <h1 className="text-2xl font-bold">Reset Password</h1>
        <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Naya Password (min 6 char)" className="mt-4 h-11 w-full rounded-lg border px-3 text-sm" />
        <input type="password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Confirm Password" className="mt-3 h-11 w-full rounded-lg border px-3 text-sm" />
        <button className="mt-4 h-11 w-full rounded-lg bg-[#2563EB] text-white font-medium">Reset Password</button>
        {msg && <p className="mt-3 text-sm">{msg}</p>}
      </form>
    </div>
  );
}