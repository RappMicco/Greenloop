import { useEffect } from "react";
import { Outlet, useNavigate, useLocation } from "react-router";
import { Sidebar } from "../components/collector/Sidebar.jsx";
import { Header } from "../components/collector/Header.jsx";
import { useAuth } from "../contexts/authContext.jsx";
import { socket } from "../lib/socket.js";
import "./CollectorLayout.css";

const NAV_ITEMS = [
  {
    label: "Home",
    path: "/collector/dashboard",
    icon: (active) => (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={active ? "#3FAE6A" : "currentColor"} strokeWidth="2">
        <rect x="3" y="3" width="7" height="7" rx="1"/>
        <rect x="14" y="3" width="7" height="7" rx="1"/>
        <rect x="3" y="14" width="7" height="7" rx="1"/>
        <rect x="14" y="14" width="7" height="7" rx="1"/>
      </svg>
    ),
  },
  {
    label: "Pickups",
    path: "/collector/pickup-request",
    icon: (active) => (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={active ? "#3FAE6A" : "currentColor"} strokeWidth="2">
        <path d="M9 11l3 3L22 4"/>
        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
      </svg>
    ),
  },
  {
    label: "Completed",
    path: "/collector/completed",
    icon: (active) => (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={active ? "#3FAE6A" : "currentColor"} strokeWidth="2">
        <polyline points="20 6 9 17 4 12"/>
      </svg>
    ),
  },
  {
    label: "Profile",
    path: "/collector/profile",
    icon: (active) => (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={active ? "#3FAE6A" : "currentColor"} strokeWidth="2">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
        <circle cx="12" cy="7" r="4"/>
      </svg>
    ),
  },
];

export const CollectorLayout = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!user?._id) return;
    socket.connect();
    socket.emit("joinRoom", { role: "collector", collectorId: user._id });
    return () => { socket.disconnect(); };
  }, [user?._id]);

  return (
    <div className="cly-wrap">
      <Sidebar />
      <div className="cly-body">
        <Header />
        <main className="cly-main">
          <Outlet />
        </main>
      </div>

      {/* Mobile bottom nav */}
      <nav className="cly-mobile-nav">
        <div className="cly-mn-wrap">
          {NAV_ITEMS.map((item) => {
            const active = location.pathname === item.path;
            return (
              <button
                key={item.path}
                className={`cly-mn-btn${active ? " cly-mn-active" : ""}`}
                onClick={() => navigate(item.path)}
              >
                {item.icon(active)}
                {item.label}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
