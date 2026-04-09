import { useLocation } from "react-router";
import { useAuth } from "../../contexts/authContext.jsx";
import "./Header.css";

const titleMap = {
  "/collector/dashboard":       "Dashboard",
  "/collector/pickup-request":  "Pickups",
  "/collector/completed":       "Completed",
  "/collector/profile":         "Profile",
};

export const Header = () => {
  const location = useLocation();
  const { user } = useAuth();

  const firstName = user?.firstName || "";
  const lastName  = user?.lastName  || "";
  const fullName  = [firstName, lastName].filter(Boolean).join(" ") || "Collector";
  const initials  = ((firstName[0] || "") + (lastName[0] || "")).toUpperCase() || "C";
  const title     = titleMap[location.pathname] || "Collector";

  return (
    <div className="chd-topbar">
      <div className="chd-page-title">{title}</div>
      <div className="chd-right">
        <div className="chd-user">
          <div className="chd-uinfo">
            <div className="chd-uname">{fullName}</div>
            <div className="chd-urole">Collector</div>
          </div>
          <div className="chd-avatar">{initials}</div>
        </div>
      </div>
    </div>
  );
};
