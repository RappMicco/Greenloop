import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import { getResidentProfile } from "../../api/residentApi";
import { socket } from "../../lib/socket.js";
import "./ResidentLayout.css";

const BASE_URL = import.meta.env.VITE_API_URL;

const NAV_LINKS = [
  {
    label: "Dashboard",
    path: "/resident/dashboard",
    icon: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="3" width="7" height="7" rx="1"/>
        <rect x="14" y="3" width="7" height="7" rx="1"/>
        <rect x="3" y="14" width="7" height="7" rx="1"/>
        <rect x="14" y="14" width="7" height="7" rx="1"/>
      </svg>
    ),
  },
  {
    label: "My Requests",
    path: "/resident/pickup-requests",
    icon: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M9 11l3 3L22 4"/>
        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
      </svg>
    ),
  },
  {
    label: "New Request",
    path: "/resident/new-pickup-request",
    icon: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10"/>
        <line x1="12" y1="8" x2="12" y2="16"/>
        <line x1="8" y1="12" x2="16" y2="12"/>
      </svg>
    ),
  },
  {
    label: "Leaderboard",
    path: "/resident/leaderboard",
    icon: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
      </svg>
    ),
  },
  {
    label: "Profile",
    path: "/resident/profile",
    icon: (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
        <circle cx="12" cy="7" r="4"/>
      </svg>
    ),
  },
];

const ResidentLayout = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    getResidentProfile()
      .then((data) => {
        setProfile(data);
        const userId = data?.user?._id;
        if (userId) {
          socket.connect();
          socket.emit("joinRoom", { role: "resident", residentId: userId });
        }
      })
      .catch(() => {});
    return () => { socket.disconnect(); };
  }, []);

  const handleLogout = async () => {
    try {
      await fetch(`${BASE_URL}/auth/logout`, { method: "POST", credentials: "include" });
    } catch {}
    navigate("/login");
  };

  return (
    <div className="rl-root">
      <Sidebar navLinks={NAV_LINKS} profile={profile} onLogout={handleLogout} />

      <div className="rl-main">
        <Topbar profile={profile} onLogout={handleLogout} />
        <div className="rl-content">{children}</div>
      </div>

      {/* Mobile bottom nav */}
      <nav className="rl-mobile-nav">
        <div className="rl-mn-wrap">
          <button
            className={`rl-mn-btn ${location.pathname === "/resident/dashboard" ? "rl-mn-active" : ""}`}
            onClick={() => navigate("/resident/dashboard")}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="7" height="7" rx="1"/>
              <rect x="14" y="3" width="7" height="7" rx="1"/>
              <rect x="3" y="14" width="7" height="7" rx="1"/>
              <rect x="14" y="14" width="7" height="7" rx="1"/>
            </svg>
            Home
          </button>
          <button
            className={`rl-mn-btn ${location.pathname === "/resident/pickup-requests" ? "rl-mn-active" : ""}`}
            onClick={() => navigate("/resident/pickup-requests")}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 11l3 3L22 4"/>
              <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
            </svg>
            Requests
          </button>
          <button
            className={`rl-mn-btn ${location.pathname === "/resident/new-pickup-request" ? "rl-mn-active" : ""}`}
            onClick={() => navigate("/resident/new-pickup-request")}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"/>
              <line x1="12" y1="8" x2="12" y2="16"/>
              <line x1="8" y1="12" x2="16" y2="12"/>
            </svg>
            New
          </button>
          <button
            className={`rl-mn-btn ${location.pathname === "/resident/leaderboard" ? "rl-mn-active" : ""}`}
            onClick={() => navigate("/resident/leaderboard")}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
            </svg>
            Ranks
          </button>
          <button
            className={`rl-mn-btn ${location.pathname === "/resident/profile" ? "rl-mn-active" : ""}`}
            onClick={() => navigate("/resident/profile")}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
              <circle cx="12" cy="7" r="4"/>
            </svg>
            Profile
          </button>
        </div>
      </nav>
    </div>
  );
};

export default ResidentLayout;
