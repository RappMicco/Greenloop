import { useContext, useEffect } from "react";
import { CollectorContext } from "../../contexts/collectorContext.js";
import { getProfile } from "../../api/collectorApi.js";
import { Loading } from "./Loading.jsx";
import "./CollectorProfile.css";

export const AccountInfo = () => {
  const {
    loading,
    setLoading,
    stateCollector,
    dispatchCollector,
  } = useContext(CollectorContext);

  const profile = async () => {
    setLoading(true);
    try {
      const profileData = await getProfile();
      dispatchCollector({ type: "LOAD_PROFILE", payload: profileData });
    } catch (error) {
      // error handled silently; component shows empty state
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    profile();
  }, []);

  const profileList = stateCollector.profile?.data || [];

  const getInitials = (fullname) => {
    if (!fullname) return "?";
    return fullname
      .split(" ")
      .map((n) => n[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  };

  return (
    <>
      {loading && <Loading />}

      {profileList.map((p, id) => (
        <div key={id}>
          {/* Hero Banner */}
          <div className="cpf-hero">
            <div className="cpf-avatar">{getInitials(p.fullname)}</div>
            <h2 className="cpf-hero-name">{p.fullname}</h2>
            <span className="cpf-role-badge">Collector</span>

            <div className="cpf-chips">
              <div className="cpf-chip">
                <svg className="cpf-chip-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.41 2 2 0 0 1 3.6 1.21h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L7.91 8.96a16 16 0 0 0 6.13 6.13l.86-.86a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 21.72 16.92z"/>
                </svg>
                {p.phone}
              </div>
              <div className="cpf-chip">
                <svg className="cpf-chip-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                  <polyline points="22,6 12,13 2,6"/>
                </svg>
                {p.email}
              </div>
              <div className="cpf-chip">
                <svg className="cpf-chip-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="1" y="3" width="15" height="13" rx="1"/>
                  <path d="M16 8h4l3 5v3h-7V8z"/>
                  <circle cx="5.5" cy="18.5" r="2.5"/>
                  <circle cx="18.5" cy="18.5" r="2.5"/>
                </svg>
                {p.assignedTruck}
              </div>
            </div>
          </div>

          {/* Account Info Card */}
          <div className="cpf-content">
            <div className="cpf-card">
              <div className="cpf-card-header">
                <h3 className="cpf-card-title">Account Info</h3>
              </div>
              <div className="cpf-info-rows">
                <div className="cpf-info-row">
                  <svg className="cpf-info-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                    <circle cx="12" cy="7" r="4"/>
                  </svg>
                  <span>{p.fullname}</span>
                </div>
                <div className="cpf-info-row">
                  <svg className="cpf-info-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.41 2 2 0 0 1 3.6 1.21h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L7.91 8.96a16 16 0 0 0 6.13 6.13l.86-.86a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 21.72 16.92z"/>
                  </svg>
                  <span>{p.phone}</span>
                </div>
                <div className="cpf-info-row">
                  <svg className="cpf-info-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                    <polyline points="22,6 12,13 2,6"/>
                  </svg>
                  <span>{p.email}</span>
                </div>
                <div className="cpf-info-row">
                  <svg className="cpf-info-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="1" y="3" width="15" height="13" rx="1"/>
                    <path d="M16 8h4l3 5v3h-7V8z"/>
                    <circle cx="5.5" cy="18.5" r="2.5"/>
                    <circle cx="18.5" cy="18.5" r="2.5"/>
                  </svg>
                  <span>{p.assignedTruck}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </>
  );
};
