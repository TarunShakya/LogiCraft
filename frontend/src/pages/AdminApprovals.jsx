import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "@/api/api";
import { useAuth } from "@/context/AuthContext";

export default function AdminApprovals() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [pending, setPending] = useState([]);
  const [loading, setLoading] = useState(true);

  // ✅ Sirf Admin hi is Page pe reh sakta hai!
  useEffect(() => {
    if (user && user.role !== "admin") {
      navigate("/overview", { replace: true });
    }
  }, [user, navigate]);

  async function loadPending() {
    try {
      setLoading(true);
      const res = await api.get("/auth/users/pending");
      // Backend se data.data ya data dono handle karo!
      setPending(res.data.data || res.data.users || []);
    } catch (err) {
      console.error("Pending load error:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadPending(); }, []);

  async function handleApprove(id) {
    await api.put(`/auth/users/${id}/approve`);
    loadPending();
  }

  async function handleReject(id) {
    await api.put(`/auth/users/${id}/reject`);
    loadPending();
  }

  if (user?.role !== "admin") return null;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">⏳ Pending Approvals</h1>
      <p className="text-sm text-gray-500 mt-1">Admin Approve karega tabhi User Login kar payega!</p>

      {loading && <p className="mt-6">Loading...</p>}
      {!loading && pending.length === 0 && (
        <p className="mt-6 text-gray-500 bg-white border rounded-lg p-4">Koi Pending User nahi hai! Sab Approved hain! ✅</p>
      )}

      <div className="mt-4 space-y-3">
        {pending.map((u) => (
          <div key={u._id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border p-4 bg-white">
            <div>
              <p className="font-semibold">{u.name} - {u.email}</p>
              <p className="text-sm text-gray-500">Role: {u.role} | Status: {u.status} | {new Date(u.createdAt).toLocaleDateString()}</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => handleApprove(u._id)} className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-semibold">✅ Approve</button>
              <button onClick={() => handleReject(u._id)} className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-semibold">❌ Reject</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}