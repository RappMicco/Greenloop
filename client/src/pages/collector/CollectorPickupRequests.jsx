import { fetchEnRouteStats } from "../../api/collectorApi.js";
import { useContext, useEffect, useState } from "react";
import { CollectorContext } from "../../contexts/collectorContext.js";
import { CaptureProofModal } from "../../components/collector/CaptureProofModal.jsx";
import { Loading } from "../../components/collector/Loading.jsx";
import { NavigationMap } from "../../components/collector/NavigationMap.jsx";
import { socket } from "../../lib/socket.js";
import "./CollectorPickupRequests.css";

export const CollectorPickupRequests = () => {
  const {
    stateCollector,
    dispatchCollector,
    selectedPickup,
    setSelectedPickup,
    setPickupId,
    loading,
  } = useContext(CollectorContext);

  const [error, setError] = useState(null);
  const [navPickup, setNavPickup] = useState(null);

  const enRoutesRecord = async () => {
    try {
      const enRouteData = await fetchEnRouteStats();
      dispatchCollector({ type: "LOAD_ENROUTE_STATS", payload: enRouteData });
    } catch (err) {
      setError(err.message);
    }
  };

  const getAddress = (item) => {
    return item.pickupMode === "dropoff" ? item.dropOffArea : item.pickupAddress;
  };

  const openPickupModal = (id) => {
    setSelectedPickup(true);
    setPickupId(id);
  };

  // Bug fix: added empty dependency array to prevent infinite loop
  useEffect(() => {
    enRoutesRecord();
  }, []);

  useEffect(() => {
    const onUpdate = () => enRoutesRecord();
    socket.on("pickup:updated", onUpdate);
    return () => { socket.off("pickup:updated", onUpdate); };
  }, []);

  const enrouteData = stateCollector.enroute?.data || [];

  return (
    <>
      {loading && <Loading />}
      {selectedPickup && <CaptureProofModal />}
      {navPickup && <NavigationMap pickup={navPickup} onClose={() => setNavPickup(null)} />}

      {/* Hero Banner */}
      <div className="cpr-hero">
        <div className="cpr-hero-inner">
          <div className="cpr-hero-icon">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="1" y="3" width="15" height="13" rx="1"/>
              <path d="M16 8h4l3 5v3h-7V8z"/>
              <circle cx="5.5" cy="18.5" r="2.5"/>
              <circle cx="18.5" cy="18.5" r="2.5"/>
            </svg>
          </div>
          <div className="cpr-hero-text">
            <h1 className="cpr-hero-title">Active Pickups</h1>
            <p className="cpr-hero-sub">Pickups currently en route</p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="cpr-content">
        {error && <div className="cpr-error">{error}</div>}

        {enrouteData.length === 0 ? (
          <div className="cpr-empty">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="1" y="3" width="15" height="13" rx="1"/>
              <path d="M16 8h4l3 5v3h-7V8z"/>
              <circle cx="5.5" cy="18.5" r="2.5"/>
              <circle cx="18.5" cy="18.5" r="2.5"/>
            </svg>
            <p>No active pickups right now.</p>
          </div>
        ) : (
          <div className="cpr-grid">
            {enrouteData.map((pickup) => (
              <div key={pickup._id} className="cpr-card">
                <div className="cpr-card-header">
                  <div>
                    <h3 className="cpr-card-name">{pickup.fullName}</h3>
                  </div>
                  <span className="cpr-badge-enroute">{pickup.status}</span>
                </div>

                <div className="cpr-card-rows">
                  <div className="cpr-card-row">
                    <svg className="cpr-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="1" y="3" width="15" height="13" rx="1"/>
                      <path d="M16 8h4l3 5v3h-7V8z"/>
                      <circle cx="5.5" cy="18.5" r="2.5"/>
                      <circle cx="18.5" cy="18.5" r="2.5"/>
                    </svg>
                    <span className="cpr-row-label">Waste Type:</span>
                    <span className="cpr-capitalize">{pickup.wasteType}</span>
                  </div>

                  <div className="cpr-card-row">
                    <svg className="cpr-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M9 12l2 2 4-4"/>
                      <rect x="3" y="4" width="18" height="18" rx="2"/>
                    </svg>
                    <span className="cpr-row-label">Pickup Mode:</span>
                    <span className="cpr-capitalize">{pickup.pickupMode}</span>
                  </div>

                  <div className="cpr-card-row">
                    <svg className="cpr-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="3" y="4" width="18" height="18" rx="2"/>
                      <line x1="16" y1="2" x2="16" y2="6"/>
                      <line x1="8" y1="2" x2="8" y2="6"/>
                      <line x1="3" y1="10" x2="21" y2="10"/>
                    </svg>
                    <span className="cpr-row-label">Scheduled Pickup:</span>
                    <span>{pickup.pickupDateTime}</span>
                  </div>

                  <div className="cpr-card-row">
                    <svg className="cpr-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z"/>
                      <circle cx="12" cy="10" r="3"/>
                    </svg>
                    <span className="cpr-row-label">Pickup Address:</span>
                    <span>{getAddress(pickup)}</span>
                  </div>

                  <div className="cpr-card-row">
                    <svg className="cpr-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                    </svg>
                    <span className="cpr-row-label">Notes:</span>
                    <span>{pickup.notes ? pickup.notes : "N/A"}</span>
                  </div>
                </div>

                <button
                  className="cpr-navigate-btn"
                  onClick={() => setNavPickup(pickup)}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polygon points="3 11 22 2 13 21 11 13 3 11" />
                  </svg>
                  Navigate
                </button>
                <button
                  className="cpr-complete-btn"
                  onClick={() => openPickupModal(pickup._id)}
                >
                  Capture Proof &amp; Complete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
};
