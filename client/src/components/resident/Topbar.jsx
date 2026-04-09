import "./Topbar.css";

/**
 * Reusable GreenLoop Topbar.
 *
 * Props:
 *   profile  — resident profile object from getResidentProfile()
 *   onLogout — callback fired when the logout button is clicked
 */
const Topbar = ({ profile = null, onLogout }) => {
  const firstName = profile?.user?.firstName || "";
  const lastName  = profile?.user?.lastName  || "";
  const email     = profile?.user?.email     || "resident";
  const fullName  = [firstName, lastName].filter(Boolean).join(" ") || "Resident";
  const initials  = ((firstName[0] || "") + (lastName[0] || "")).toUpperCase() || "R";

  return (
    <div className="tb-topbar">
      <div className="tb-right">
        {/* Bell */}
        <div className="tb-bell">
          <div className="tb-bell-dot" />
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
            stroke="#9ca3af" strokeWidth="1.8">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
            <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
          </svg>
        </div>

        <div className="tb-sep" />

        {/* User info */}
        <div className="tb-user">
          <div className="tb-uinfo">
            <div className="tb-uname">{fullName}</div>
            <div className="tb-urole">{email}</div>
          </div>
          <div className="tb-avatar">{initials}</div>
          <button className="tb-logout" onClick={onLogout}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
            Logout
          </button>
        </div>
      </div>
    </div>
  );
};

export default Topbar;
