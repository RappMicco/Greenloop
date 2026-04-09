import { useContext } from "react";
import { CollectorContext } from "../../contexts/collectorContext.js";
import { ViewMap } from "./ViewMap.jsx";
import { NoLocation } from "./NoLocation.jsx";
import "./ViewRequest.css";

export const ViewRequest = () => {
  const { setView, viewRequest, position } = useContext(CollectorContext);

  const data = viewRequest.data;
  const hasNotes = data?.notes && data.notes !== "";
  const date = data?.preferredPickupDate
    ? new Date(data.preferredPickupDate).toLocaleDateString()
    : "N/A";

  const handleOnClose = () => {
    setView(false);
  };

  const getStatusClass = (status) => {
    if (status === "assigned") return "vrm-badge vrm-badge-yellow";
    if (status === "en_route") return "vrm-badge vrm-badge-blue";
    if (status === "completed") return "vrm-badge vrm-badge-green";
    return "vrm-badge vrm-badge-red";
  };

  return (
    <div className="vrm-overlay">
      <div className="vrm-modal">
        {/* Header */}
        <div className="vrm-header">
          <div className="vrm-header-left">
            <div className="vrm-header-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
              </svg>
            </div>
            <h2 className="vrm-header-title">Pickup Details</h2>
          </div>
          <button className="vrm-close-btn" onClick={handleOnClose} aria-label="Close">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="vrm-body">
          <div className="vrm-two-col">
            {/* Left: Info */}
            <div className="vrm-info-col">
              <div className="vrm-field">
                <label className="vrm-label">Full Name</label>
                <div className="vrm-value">{data?.fullName || "—"}</div>
              </div>

              <div className="vrm-field">
                <label className="vrm-label">Status</label>
                <div>
                  <span className={getStatusClass(data?.status)}>
                    {data?.status || "—"}
                  </span>
                </div>
              </div>

              <div className="vrm-field">
                <label className="vrm-label">Waste Type</label>
                <div className="vrm-value vrm-capitalize">{data?.wasteType || "—"}</div>
              </div>

              <div className="vrm-field">
                <label className="vrm-label">Pickup Mode</label>
                <div className="vrm-value vrm-capitalize">{data?.pickupMode || "—"}</div>
              </div>

              <div className="vrm-field">
                <label className="vrm-label">Pickup Date</label>
                <div className="vrm-value">{date}</div>
              </div>

              <div className="vrm-field">
                <label className="vrm-label">Pickup Time</label>
                <div className="vrm-value">{data?.preferredPickupTime || "—"}</div>
              </div>

              <div className="vrm-field">
                <label className="vrm-label">Pickup Address</label>
                <div className="vrm-value">
                  {data?.pickupMode === "dropoff"
                    ? data?.dropOffArea
                    : data?.pickupAddress || "—"}
                </div>
              </div>

              {hasNotes && (
                <div className="vrm-field">
                  <label className="vrm-label">Notes</label>
                  <div className="vrm-value">{data.notes}</div>
                </div>
              )}
            </div>

            {/* Right: Map */}
            <div className="vrm-map-col">
              <div className="vrm-map-wrap">
                {position ? <ViewMap /> : <NoLocation />}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
