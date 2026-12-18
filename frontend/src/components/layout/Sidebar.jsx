import {
  LayoutDashboard,
  Users,
  Stethoscope,
  CalendarDays,
  CalendarClock,
  QrCode,
  UserCircle,
  LogOut,
  X,
} from "lucide-react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "../../context/AuthContext";
import patelLogo from "../../assets/logo/patel-hospital-logo.png";

const dashboardPathByRole = {
  Admin: "/admin",
  Doctor: "/doctor",
  Receptionist: "/receptionist",
  "Billing Staff": "/billing",
  Patient: "/patient",
};

const navItems = [
  {
    label: "Dashboard",
    icon: LayoutDashboard,
    to: (role) => dashboardPathByRole[role] || "/",
    roles: ["Admin", "Doctor", "Receptionist", "Billing Staff", "Patient"],
    exact: true,
  },
  {
    label: "Patients",
    icon: Users,
    to: () => "/patients",
    roles: ["Admin", "Doctor", "Receptionist", "Billing Staff"],
  },
  {
    label: "QR Lookup",
    icon: QrCode,
    to: () => "/patients/scan",
    roles: ["Admin", "Doctor", "Receptionist"],
  },
  {
    label: "Doctors",
    icon: Stethoscope,
    to: () => "/doctors",
    roles: ["Admin", "Doctor", "Receptionist", "Billing Staff"],
  },
  {
    label: "Appointments",
    icon: CalendarDays,
    to: () => "/appointments",
    roles: ["Admin", "Doctor", "Receptionist", "Billing Staff"],
  },
  {
    label: "Availability",
    icon: CalendarClock,
    to: () => "/availability",
    roles: ["Admin", "Doctor", "Receptionist"],
  },
  {
    label: "My Profile",
    icon: UserCircle,
    to: () => "/patient/profile",
    roles: ["Patient"],
  },
];

function Sidebar({ isOpen = false, onClose }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const role = user?.role || "Admin";
  const visibleItems = navItems.filter((item) => item.roles.includes(role));

  const handleLogout = async () => {
    try {
      await logout();
      toast.success("Logged out successfully.");
      navigate("/login", { replace: true });
    } catch {
      toast.error("Logout failed. Please try again.");
    }
  };

  const isPathActive = (target, exact) => {
    if (exact) {
      return location.pathname === target;
    }
    if (
      target === "/patients" &&
      location.pathname.startsWith("/patients/scan")
    ) {
      return false;
    }
    return (
      location.pathname === target ||
      location.pathname.startsWith(`${target}/`)
    );
  };

  return (
    <>
      {isOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside className={`sidebar ${isOpen ? "open" : ""}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo-card">
            <img
              src={patelLogo}
              alt="Patel Hospital Super Speciality"
              className="sidebar-logo-img"
            />
            <div className="sidebar-system-pill">
              <span className="sidebar-system-dot" />
              <span>MediTrack Clinical OS</span>
            </div>
          </div>

          {onClose && (
            <button
              type="button"
              className="sidebar-close"
              onClick={onClose}
              aria-label="Close navigation"
            >
              <X size={18} />
            </button>
          )}
        </div>

        <div className="hospital-label">
          <span>CIVIL LINES · JALANDHAR</span>
          <span className="hospital-estd">ESTD. 1974</span>
        </div>

        <div className="menu-heading">MAIN MENU</div>

        <nav className="sidebar-menu" aria-label="Main navigation">
          {visibleItems.map((item) => {
            const Icon = item.icon;
            const target = item.to(role);
            const active = isPathActive(target, item.exact);

            return (
              <NavLink
                key={item.label}
                to={target}
                onClick={onClose}
                className={`menu-item ${active ? "active" : ""}`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-motto">“Jo Aave So Raaji Jaave”</div>

          <button
            className="menu-item logout"
            type="button"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
