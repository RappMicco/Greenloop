import { useState } from "react";
import { NavLink, useNavigate } from "react-router";
import { useAuth } from "../../contexts/authContext";
import "./Sidebar.css";

const navItems = [
  { name: "Dashboard", path: "/admin/dashboard" },
  { name: "Pickup Requests", path: "/admin/pickups" },
  { name: "Collectors", path: "/admin/collectors" },
  { name: "Trucks", path: "/admin/trucks" },
  { name: "Drop-Off Areas", path: "/admin/dropoff-areas" },
  { name: "Analytics", path: "/admin/analytics" },
  { name: "Leaderboard", path: "/admin/leaderboard" },
];

const Sidebar = () => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);

  const firstName = user?.firstName || "";
  const lastName = user?.lastName || "";
  const fullName = [firstName, lastName].filter(Boolean).join(" ") || "Admin";
  const initials = ((firstName[0] || "") + (lastName[0] || "")).toUpperCase() || "A";

  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      await logout();
      navigate("/login", { replace: true });
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <aside className="asb-sidebar">
      {/* Logo */}
      <div className="asb-logo">
        <div className="asb-logo-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/>
            <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>
          </svg>
        </div>
        <div className="asb-logo-text">
          <span className="asb-green">Green</span>
          <span className="asb-white">Loop</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="asb-nav">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `asb-nav-item ${isActive ? "asb-active" : ""}`
            }
          >
            {item.name}
          </NavLink>
        ))}
      </nav>

      <div className="asb-gap" />

      {/* User footer */}
      <div className="asb-foot">
        <div className="asb-foot-avatar">{initials}</div>
        <div className="asb-foot-info">
          <div className="asb-foot-name">{fullName}</div>
          <div className="asb-foot-role">LGU Administrator</div>
        </div>
        <button
          className="asb-foot-logout"
          title="Logout"
          onClick={handleLogout}
          disabled={loggingOut}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
            <polyline points="16 17 21 12 16 7"/>
            <line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
