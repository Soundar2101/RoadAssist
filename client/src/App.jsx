import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext.jsx";
import Landing from "./pages/Landing.jsx";
import CustomerLogin from "./pages/CustomerLogin.jsx";
import CustomerRegister from "./pages/CustomerRegister.jsx";
import MechanicLogin from "./pages/MechanicLogin.jsx";
import MechanicRegister from "./pages/MechanicRegister.jsx";
import AdminLogin from "./pages/AdminLogin.jsx";
import CustomerDashboard from "./pages/CustomerDashboard.jsx";
import MechanicDashboard from "./pages/MechanicDashboard.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import TrackRequest from "./pages/TrackRequest.jsx";

function Protected({ role, children }) {
  const { role: r, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-slate-500">
        Loading…
      </div>
    );
  }
  if (!r || r !== role) {
    return <Navigate to="/" replace />;
  }
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/customer/login" element={<CustomerLogin />} />
      <Route path="/customer/register" element={<CustomerRegister />} />
      <Route path="/mechanic/login" element={<MechanicLogin />} />
      <Route path="/mechanic/register" element={<MechanicRegister />} />
      <Route path="/admin/login" element={<AdminLogin />} />

      <Route
        path="/app"
        element={
          <Protected role="customer">
            <CustomerDashboard />
          </Protected>
        }
      />
      <Route
        path="/mechanic"
        element={
          <Protected role="mechanic">
            <MechanicDashboard />
          </Protected>
        }
      />
      <Route
        path="/admin"
        element={
          <Protected role="admin">
            <AdminDashboard />
          </Protected>
        }
      />
      <Route
        path="/track/:id"
        element={
          <ProtectedAny>
            <TrackRequest />
          </ProtectedAny>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function ProtectedAny({ children }) {
  const { role, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-slate-500">
        Loading…
      </div>
    );
  }
  if (!role || !["customer", "mechanic", "admin"].includes(role)) {
    return <Navigate to="/" replace />;
  }
  return children;
}
