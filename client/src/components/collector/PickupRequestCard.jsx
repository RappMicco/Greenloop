import { useContext, useEffect } from "react";
import { CollectorContext } from "../../contexts/collectorContext.js";
import { openPickupRequest } from "../../api/collectorApi.js";

export const PickupRequestCard = () => {
  const {
    viewRequest,
    stateCollector,
    setView,
    setViewRequest,
    setPosition,
    setConfirmStart,
    setPickupId,
  } = useContext(CollectorContext);

  const handleView = async (id) => {
    try {
      setView(true);
      const viewReq = await openPickupRequest(id);
      setViewRequest(viewReq);
    } catch (error) {
      // error is surfaced in dashboard
    }
  };

  useEffect(() => {
    const data = viewRequest.data;
    if (!data?._id) return;
    setPosition(null);
    if (data.pickupMode === "dropoff") {
      const loc = data.dropOfflocation;
      if (loc?.lat && loc?.lng) setPosition([loc.lat, loc.lng]);
    } else {
      const loc = data.residentLocation;
      if (loc?.lat && loc?.lng) setPosition([loc.lat, loc.lng]);
    }
  }, [viewRequest.data]);

  const handleRequestStart = (id) => {
    setConfirmStart(true);
    setPickupId(id);
  };

  const allData = stateCollector.assigned?.data || [];
  const displayData = allData.filter((item) => item.status === "assigned");

  const getStatusClass = (status) => {
    if (status === "assigned") return "cdb-badge cdb-badge-yellow";
    if (status === "en_route") return "cdb-badge cdb-badge-blue";
    if (status === "completed") return "cdb-badge cdb-badge-green";
    return "cdb-badge cdb-badge-red";
  };

  return (
    <div className="cdb-mobile-cards">
      {displayData.length === 0 ? (
        <div className="cdb-no-data">No data found</div>
      ) : (
        displayData.map((item) => (
          <div key={item._id} className="cdb-card">
            <div className="cdb-card-header">
              <p className="cdb-card-name">{item.fullName}</p>
              <span className={getStatusClass(item.status)}>{item.status}</span>
            </div>

            <div className="cdb-card-rows">
              <div className="cdb-card-row">
                <svg className="cdb-card-row-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="1" y="3" width="15" height="13" rx="1"/>
                  <path d="M16 8h4l3 5v3h-7V8z"/>
                  <circle cx="5.5" cy="18.5" r="2.5"/>
                  <circle cx="18.5" cy="18.5" r="2.5"/>
                </svg>
                <span className="cdb-card-row-label">Waste Type:</span>
                <span style={{ textTransform: "capitalize" }}>{item.wasteType}</span>
              </div>

              <div className="cdb-card-row">
                <svg className="cdb-card-row-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 12l2 2 4-4"/>
                  <rect x="3" y="4" width="18" height="18" rx="2"/>
                </svg>
                <span className="cdb-card-row-label">Pickup Mode:</span>
                <span style={{ textTransform: "capitalize" }}>{item.pickupMode}</span>
              </div>

              <div className="cdb-card-row">
                <svg className="cdb-card-row-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="4" width="18" height="18" rx="2"/>
                  <line x1="16" y1="2" x2="16" y2="6"/>
                  <line x1="8" y1="2" x2="8" y2="6"/>
                  <line x1="3" y1="10" x2="21" y2="10"/>
                </svg>
                <span className="cdb-card-row-label">Schedule:</span>
                <span>{new Date(item.preferredPickupDate).toLocaleDateString()}</span>
              </div>

              <div className="cdb-card-row">
                <svg className="cdb-card-row-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z"/>
                  <circle cx="12" cy="10" r="3"/>
                </svg>
                <span className="cdb-card-row-label">Address:</span>
                <span>{item.pickupMode === "dropoff" ? item.dropOffArea : item.pickupAddress}</span>
              </div>
            </div>

            <div className="cdb-card-actions">
              <button
                className="cdb-card-btn-view"
                onClick={() => handleView(item._id)}
              >
                View
              </button>
              {item.status === "assigned" && (
                <button
                  className="cdb-card-btn-start"
                  onClick={() => handleRequestStart(item._id)}
                >
                  Start
                </button>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
};
