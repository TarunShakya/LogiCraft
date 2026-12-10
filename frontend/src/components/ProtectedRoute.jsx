import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();

  // AuthContext se user nahi mila toh localStorage se lo - double safety!
  const storedUser = (() => {
    try { return JSON.parse(localStorage.getItem("user") || "null"); } catch { return null; }
  })();
  const currentUser = user || storedUser;
  const token = localStorage.getItem("token");

  if (loading && !currentUser && !token) {
    return <div className="p-6 text-center">Loading...</div>;
  }

  if (!currentUser && !token) {
    return <Navigate to="/login" replace />;
  }

  if (roles && roles.length > 0 && currentUser) {
    const userRole = (currentUser.role || "").toLowerCase();
    const allowed = roles.map(r => r.toLowerCase());
    if (!allowed.includes(userRole)) {
      return <Navigate to="/overview" replace />;
    }
  }

  return children;
};

export default ProtectedRoute;