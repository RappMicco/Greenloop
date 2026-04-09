import { useState } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../../contexts/authContext";
import "./Topbar.css";

const Topbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);

  const fullName = user?.firstName ? `${user.firstName} ${user.lastName || ""}`.trim() : "Admin";
  const initials = (user?.firstName?.[0] || "A").toUpperCase();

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
    <header className="tb-topbar">
      <div className="tb-right">
        <div className="tb-role-block">
          <p className="tb-role-text">{fullName}</p>
          <p className="tb-subtext">LGU Administrator</p>
        </div>
        <div className="tb-avatar">{initials}</div>
        <button className="tb-logout" onClick={handleLogout} disabled={loggingOut}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
            <polyline points="16 17 21 12 16 7"/>
            <line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
          Logout
        </button>
      </div>
    </header>
  );
};

export default Topbar;
