import { useState } from "react";
import { Search, Menu, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "../../context/AuthContext";
import ThemeToggle from "../common/ThemeToggle";

function Topbar({ onMenuClick }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  const canSearchPatients = [
    "Admin",
    "Receptionist",
    "Doctor",
    "Billing Staff",
  ].includes(user?.role);

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed || !canSearchPatients) return;
    navigate(`/patients?search=${encodeURIComponent(trimmed)}`);
  };

  const handleLogout = async () => {
    try {
      await logout();
      toast.success("Logged out successfully.");
      navigate("/login", { replace: true });
    } catch {
      toast.error("Logout failed. Please try again.");
    }
  };

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          className="mobile-menu"
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
        >
          <Menu size={21} />
        </button>

        {canSearchPatients ? (
          <form className="search-box" onSubmit={handleSearch}>
            <Search size={17} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search patients by name, ID or phone..."
              aria-label="Search patients"
            />
          </form>
        ) : (
          <div className="topbar-brand-title">
            Patel Hospital · MediTrack Portal
          </div>
        )}
      </div>

      <div className="topbar-right">
        <div className="topbar-location-badge">
          <span className="topbar-location-dot" />
          <span>Patel Hospital · Jalandhar</span>
        </div>

        <ThemeToggle />

        <div className="profile">
          <div className="avatar">
            {user?.name?.charAt(0).toUpperCase() || "U"}
          </div>

          <div className="profile-info">
            <strong>{user?.name || "User"}</strong>
            <span>{user?.role || "Staff"}</span>
          </div>
        </div>

        <button
          type="button"
          className="logout-button"
          onClick={handleLogout}
          title="Logout"
          aria-label="Logout"
        >
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
}

export default Topbar;
