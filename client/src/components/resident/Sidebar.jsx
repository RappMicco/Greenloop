import { useNavigate, useLocation } from "react-router";
import "./Sidebar.css";

/**
 * Reusable GreenLoop Sidebar.
 *
 * Props:
 *   navLinks  — array of { label, path, icon (JSX) }
 *   profile   — resident profile object from getResidentProfile()
 *   onLogout  — callback fired when the logout icon is clicked
 */
const Sidebar = ({ navLinks = [], profile = null, onLogout }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const firstName  = profile?.user?.firstName || "";
  const lastName   = profile?.user?.lastName  || "";
  const city       = profile?.address?.city   || "";
  const province   = profile?.address?.province || "";
  const fullName   = [firstName, lastName].filter(Boolean).join(" ") || "Resident";
  const initials   = ((firstName[0] || "") + (lastName[0] || "")).toUpperCase() || "R";
  const locationStr = [city, province].filter(Boolean).join(", ") || "Resident";

  return (
    <aside className="sb-sidebar">
      {/* Logo */}
      <div className="sb-logo">
        <div className="sb-logo-icon">
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="white"
            strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/>
            <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>
          </svg>
        </div>
        <div className="sb-logo-text">
          <span className="sb-green">Green</span><span className="sb-white">Loop</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="sb-nav">
        {navLinks.map((link) => (
          <button
            key={link.label}
            className={`sb-nav-item ${location.pathname === link.path ? "sb-active" : ""}`}
            onClick={() => navigate(link.path)}
          >
            {link.icon}
            {link.label}
          </button>
        ))}
      </nav>

      <div className="sb-gap" />

      {/* User footer */}
      <div className="sb-foot">
        <div className="sb-foot-avatar">{initials}</div>
        <div className="sb-foot-info">
          <div className="sb-foot-name">{fullName}</div>
          <div className="sb-foot-role">Resident · {locationStr}</div>
        </div>
        <button className="sb-foot-logout" title="Logout" onClick={onLogout}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2">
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
