import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const roleRoutes = {
  Admin: "/admin",
  Doctor: "/doctor",
  Receptionist: "/receptionist",
  "Billing Staff": "/billing",
  Patient: "/patient",
};

export default function DashboardRedirect() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="auth-loading">Loading MediTrack...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const destination = roleRoutes[user.role];

  if (!destination) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Navigate to={destination} replace />;
}
