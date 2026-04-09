import { useEffect } from "react";
import { useNavigate, useLocation } from "react-router";
import { Outlet } from "react-router";
import Sidebar from "../../components/admin/Sidebar";
import Topbar from "../../components/admin/Topbar";
import { socket } from "../../lib/socket.js";
import "./AdminLayout.css";

const AdminLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    socket.connect();
    socket.emit("joinRoom", { role: "lgu" });
    return () => { socket.disconnect(); };
  }, []);

  const is = (path) => location.pathname === path;

  return (
    <div className="al-layout">
      <Sidebar />

      <div className="al-content">
        <Topbar />
        <main className="al-main">
          <Outlet />
        </main>
      </div>

      {/* Mobile bottom nav */}
      <nav className="al-mobile-nav">
        <div className="al-mn-wrap">

          <button className={`al-mn-btn ${is("/admin/dashboard") ? "al-mn-active" : ""}`} onClick={() => navigate("/admin/dashboard")}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="7" height="7" rx="1"/>
              <rect x="14" y="3" width="7" height="7" rx="1"/>
              <rect x="3" y="14" width="7" height="7" rx="1"/>
              <rect x="14" y="14" width="7" height="7" rx="1"/>
            </svg>
            Home
          </button>

          <button className={`al-mn-btn ${is("/admin/pickups") ? "al-mn-active" : ""}`} onClick={() => navigate("/admin/pickups")}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 11l3 3L22 4"/>
              <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
            </svg>
            Pickups
          </button>

          <button className={`al-mn-btn ${is("/admin/collectors") ? "al-mn-active" : ""}`} onClick={() => navigate("/admin/collectors")}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
              <circle cx="9" cy="7" r="4"/>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
            </svg>
            Collectors
          </button>

          <button className={`al-mn-btn ${is("/admin/trucks") ? "al-mn-active" : ""}`} onClick={() => navigate("/admin/trucks")}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="1" y="3" width="15" height="13" rx="1"/>
              <polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/>
              <circle cx="5.5" cy="18.5" r="2.5"/>
              <circle cx="18.5" cy="18.5" r="2.5"/>
            </svg>
            Trucks
          </button>

          <button className={`al-mn-btn ${is("/admin/analytics") ? "al-mn-active" : ""}`} onClick={() => navigate("/admin/analytics")}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="20" x2="18" y2="10"/>
              <line x1="12" y1="20" x2="12" y2="4"/>
              <line x1="6" y1="20" x2="6" y2="14"/>
            </svg>
            Analytics
          </button>

          <button className={`al-mn-btn ${is("/admin/leaderboard") ? "al-mn-active" : ""}`} onClick={() => navigate("/admin/leaderboard")}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
            </svg>
            Ranks
          </button>

        </div>
      </nav>
    </div>
  );
};

export default AdminLayout;
