import { useContext } from "react";
import { NavLink, useNavigate } from "react-router";
import { CollectorContext } from "../../contexts/collectorContext.js";
import { useAuth } from "../../contexts/authContext.jsx";
import { Loading } from "./Loading.jsx";
import "./Sidebar.css";

const navItems = [
  { name: "Dashboard",  path: "/collector/dashboard" },
  { name: "Pickups",    path: "/collector/pickup-request" },
  { name: "Completed",  path: "/collector/completed" },
  { name: "Profile",    path: "/collector/profile" },
];

export const Sidebar = () => {
  const navigate = useNavigate();
  const { dispatchCollector, loading, setLoading } = useContext(CollectorContext);
  const { logout, user } = useAuth();

  const firstName = user?.firstName || "";
  const lastName  = user?.lastName  || "";
  const fullName  = [firstName, lastName].filter(Boolean).join(" ") || "Collector";
  const initials  = ((firstName[0] || "") + (lastName[0] || "")).toUpperCase() || "C";

  const handleLogout = async () => {
    setLoading(true);
    try {
      await logout();
      dispatchCollector({ type: "RESET" });
      navigate("/");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {loading && <Loading />}

      <aside className="csb-sidebar">
        {/* Logo */}
        <div className="csb-logo">
          <div className="csb-logo-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/>
              <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>
            </svg>
          </div>
          <div className="csb-logo-text">
            <span className="csb-green">Green</span><span className="csb-white">Loop</span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="csb-nav">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `csb-nav-item${isActive ? " csb-active" : ""}`}
            >
              {item.name}
            </NavLink>
          ))}
        </nav>

        <div className="csb-gap" />

        {/* Footer */}
        <div className="csb-foot">
          <div className="csb-foot-avatar">{initials}</div>
          <div className="csb-foot-info">
            <div className="csb-foot-name">{fullName}</div>
            <div className="csb-foot-role">Collector</div>
          </div>
          <button className="csb-foot-logout" title="Logout" onClick={handleLogout}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
          </button>
        </div>
      </aside>
    </>
  );
};
