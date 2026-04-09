import { useEffect, useState } from "react";
import { getAllCollectors } from "../../services/admin/collectorServices.js";
import { assignCollectorToPickup } from "../../services/admin/pickupReqServices.js";
import "./AssignCollectorModal.css";

const AssignCollectorModal = ({ isOpen, onClose, pickup, onAssigned }) => {
  const [collectors, setCollectors] = useState([]);
  const [selectedCollectorId, setSelectedCollectorId] = useState("");
  const [loadingCollectors, setLoadingCollectors] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    const fetchCollectors = async () => {
      try {
        setLoadingCollectors(true);
        setError("");
        const response = await getAllCollectors();
        const eligible = (response.data || []).filter(
          (c) => c.isActive && c.assignedTruck
        );
        setCollectors(eligible);
      } catch (err) {
        setError(err.message || "Failed to load collectors");
      } finally {
        setLoadingCollectors(false);
      }
    };
    fetchCollectors();
  }, [isOpen]);

  const handleAssign = async () => {
    if (!selectedCollectorId) { setError("Please select a collector"); return; }
    try {
      setSubmitting(true);
      setError("");
      await assignCollectorToPickup(pickup._id, { collectorId: selectedCollectorId });
      onAssigned();
      onClose();
      setSelectedCollectorId("");
    } catch (err) {
      setError(err.message || "Failed to assign collector");
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setSelectedCollectorId("");
    setError("");
    onClose();
  };

  if (!isOpen || !pickup) return null;

  const isReassign = pickup.status === "assigned";
  const residentName = pickup.resident?.user
    ? `${pickup.resident.user.firstName} ${pickup.resident.user.lastName}`
    : "N/A";
  const currentCollectorName = pickup.assignedCollector?.user
    ? `${pickup.assignedCollector.user.firstName} ${pickup.assignedCollector.user.lastName}`
    : "Unassigned";
  const currentTruckLabel = pickup.assignedTruck
    ? `${pickup.assignedTruck.truckNumber} – ${pickup.assignedTruck.plateNumber}`
    : "Unassigned";

  return (
    <div className="acm-overlay">
      <div className="acm-modal">

        {/* Header */}
        <div className="acm-header">
          <div className="acm-header-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
              <circle cx="9" cy="7" r="4"/>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
            </svg>
          </div>
          <div>
            <div className="acm-header-title">{isReassign ? "Reassign Collector" : "Assign Collector"}</div>
            <div className="acm-header-sub">
              {isReassign ? "Select a new collector for this request" : "Select a collector for this request"}
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="acm-body">

          {/* Pickup summary */}
          <div className="acm-summary">
            <div className="acm-row">
              <span className="acm-row-label">Resident</span>
              <span className="acm-row-value">{residentName}</span>
            </div>
            <div className="acm-row">
              <span className="acm-row-label">Waste Type</span>
              <span className="acm-row-value" style={{ textTransform: "capitalize" }}>{pickup.wasteType}</span>
            </div>
            <div className="acm-row">
              <span className="acm-row-label">Status</span>
              <span className={`acm-status ${pickup.status}`}>{pickup.status?.replace("_", " ")}</span>
            </div>
            {isReassign && (
              <>
                <div className="acm-row">
                  <span className="acm-row-label">Current Collector</span>
                  <span className="acm-row-value">{currentCollectorName}</span>
                </div>
                <div className="acm-row">
                  <span className="acm-row-label">Current Truck</span>
                  <span className="acm-row-value">{currentTruckLabel}</span>
                </div>
              </>
            )}
          </div>

          {/* Collector select */}
          <div className="acm-field">
            <label>Select Collector</label>
            {loadingCollectors ? (
              <p className="acm-loading">Loading collectors...</p>
            ) : (
              <select
                value={selectedCollectorId}
                onChange={(e) => setSelectedCollectorId(e.target.value)}
              >
                <option value="">Choose a collector...</option>
                {collectors.map((collector) => {
                  const name = collector.user
                    ? `${collector.user.firstName} ${collector.user.lastName}`
                    : "Unnamed";
                  const truck = collector.assignedTruck?.truckNumber
                    ? `${collector.assignedTruck.truckNumber} – ${collector.assignedTruck.plateNumber}`
                    : "No Truck";
                  return (
                    <option key={collector._id} value={collector._id}>
                      {name} ({truck})
                    </option>
                  );
                })}
              </select>
            )}
          </div>

          {error && <div className="acm-error">{error}</div>}

        </div>

        {/* Footer */}
        <div className="acm-footer">
          <button className="acm-btn-cancel" onClick={handleClose}>Cancel</button>
          <button className="acm-btn-assign" onClick={handleAssign} disabled={submitting}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
            {submitting ? "Assigning..." : (isReassign ? "Reassign" : "Assign Collector")}
          </button>
        </div>

      </div>
    </div>
  );
};

export default AssignCollectorModal;
