import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/layout/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import Overview from "./pages/Overview";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import ForgotPassword from "@/pages/ForgotPassword";
import ResetPassword from "@/pages/ResetPassword";
import LiveTracking from "@/pages/LiveTracking";
import Shipments from "@/pages/Shipments";
import Vehicles from "@/pages/Vehicles";
import Drivers from "@/pages/Drivers";
import DispatchBoard from "@/pages/DispatchBoard";
import Warehouses from "@/pages/Warehouses";
import Analytics from "@/pages/Analytics";
import Settings from "@/pages/Settings";
import AIInsights from "./pages/AIInsights";
import Reports from "./pages/Reports";
import AdminApprovals from "@/pages/AdminApprovals"; // ✅ NEW - Import!
import LogiAssistant from "./components/LogiAssistant";
import { SearchProvider } from "@/context/SearchContext";

function App() {
  const [darkMode, setDarkMode] = useState(false);
  useEffect(() => {
    if (darkMode) document.documentElement.classList.add("dark");
    else document.documentElement.classList.remove("dark");
  }, [darkMode]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/" element={<Register />} />
        {/* ✅ PUBLIC - Login ke bina khulenge */}
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <Layout darkMode={darkMode} setDarkMode={setDarkMode}>
                <SearchProvider>
                <Routes>
                  <Route path="/overview" element={<Overview />} />
                  <Route path="/admin-approvals" element={<AdminApprovals />} /> {/* ✅ NEW - Route! */}
                  <Route path="/tracking" element={<LiveTracking />} />
                  <Route path="/shipments" element={<Shipments />} />
                  <Route path="/vehicles" element={<Vehicles />} />
                  <Route path="/drivers" element={<Drivers />} />
                  <Route path="/dispatch" element={<DispatchBoard />} />
                  <Route path="/warehouses" element={<Warehouses />} />
                  <Route path="/analytics" element={<Analytics />} />
                  <Route path="/ai-insights" element={<AIInsights />} />
                  <Route path="/settings" element={<Settings />} />
                  <Route path="/reports" element={<Reports />} />
                  <Route path="*" element={<Navigate to="/overview" replace />} />
                </Routes>
                {/* ✅ CHATBOT - Ab har protected page pe dikhega! */}
                <LogiAssistant />
                </SearchProvider>
              </Layout>
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
export default App;