import { useEffect, useMemo, useState } from "react";
import {
  updateCollector,
  assignTruckToCollector,
  removeTruckFromCollector,
} from "../../services/admin/collectorServices.js";
import { getAvailableTrucks } from "../../services/admin/truckServices.js";
import "./UpdateCollectorModal.css";

const UpdateCollectorModal = ({ isOpen, onClose, collector, onUpdated }) => {
  const [formData, setFormData] = useState({ firstName: "", lastName: "", email: "", phone: "" });
  const [availableTrucks, setAvailableTrucks] = useState([]);
  const [selectedTruckId, setSelectedTruckId] = useState("");
  const [loading, setLoading] = useState(false);
  const [truckLoading, setTruckLoading] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  useEffect(() => {
    if (collector) {
      setFormData({
        firstName: collector.user?.firstName || "",
        lastName:  collector.user?.lastName  || "",
        email:     collector.user?.email     || "",
        phone:     collector.user?.phone     || "",
      });
      setSelectedTruckId(collector.assignedTruck?._id || "");
      setFeedback({ type: "", message: "" });
    }
  }, [collector]);

  useEffect(() => {
    const fetchTrucks = async () => {
      if (!isOpen || !collector) return;
      try {
        setTruckLoading(true);
        const response = await getAvailableTrucks();
        setAvailableTrucks(response.data || []);
      } catch (err) {
        setFeedback({ type: "error", message: err.message || "Failed to load available trucks" });
      } finally {
        setTruckLoading(false);
      }
    };
    fetchTrucks();
  }, [isOpen, collector]);

  const truckOptions = useMemo(() => {
    const trucks = [...availableTrucks];
    const currentTruck = collector?.assignedTruck;
    const alreadyIncluded = trucks.some((t) => t._id === currentTruck?._id);
    if (currentTruck && !alreadyIncluded) trucks.unshift(currentTruck);
    return trucks;
  }, [availableTrucks, collector]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setFeedback({ type: "", message: "" });

      await updateCollector(collector._id, formData);

      const currentTruckId = collector.assignedTruck?._id || "";
      const nextTruckId    = selectedTruckId || "";

      if (currentTruckId && !nextTruckId) {
        await removeTruckFromCollector(collector._id);
      }
      if (nextTruckId && nextTruckId !== currentTruckId) {
        await assignTruckToCollector(collector._id, nextTruckId);
      }

      await onUpdated();
      onClose();
    } catch (err) {
      setFeedback({ type: "error", message: err.message || "Failed to update collector" });
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !collector) return null;

  const currentTruckLabel = collector.assignedTruck
    ? `${collector.assignedTruck.truckNumber} – ${collector.assignedTruck.plateNumber}`
    : "No truck assigned";

  return (
    <div className="ucm-overlay">
      <div className="ucm-modal">

        {/* Header */}
        <div className="ucm-header">
          <div className="ucm-header-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
            </svg>
          </div>
          <div>
            <div className="ucm-header-title">Update Collector</div>
            <div className="ucm-header-sub">Edit profile information and manage truck assignment</div>
          </div>
        </div>

        {/* Body */}
        <div className="ucm-body">
          {feedback.message && (
            <div className={`ucm-feedback ${feedback.type}`}>{feedback.message}</div>
          )}

          <form id="ucm-form" onSubmit={handleSubmit}>
            <div className="ucm-grid">
              <div className="ucm-field">
                <label className="ucm-label">First Name</label>
                <input type="text" name="firstName" className="ucm-input" value={formData.firstName} onChange={handleChange} required />
              </div>
              <div className="ucm-field">
                <label className="ucm-label">Last Name</label>
                <input type="text" name="lastName" className="ucm-input" value={formData.lastName} onChange={handleChange} required />
              </div>
              <div className="ucm-field full">
                <label className="ucm-label">Email</label>
                <input type="email" name="email" className="ucm-input" value={formData.email} onChange={handleChange} required />
              </div>
              <div className="ucm-field full">
                <label className="ucm-label">Phone</label>
                <input type="text" name="phone" className="ucm-input" value={formData.phone} onChange={handleChange} />
              </div>
            </div>
          </form>

          <div className="ucm-truck-section">
            <div>
              <div className="ucm-truck-title">Truck Assignment</div>
              <div className="ucm-truck-sub">Reassign or remove the collector's truck</div>
            </div>
            <div className="ucm-current-truck">
              <span className="ucm-current-truck-label">Current:</span>
              <span className="ucm-current-truck-value">{currentTruckLabel}</span>
            </div>
            <div className="ucm-field">
              <label className="ucm-label">Select Truck</label>
              <select
                className="ucm-select"
                value={selectedTruckId}
                onChange={(e) => setSelectedTruckId(e.target.value)}
                disabled={truckLoading || loading || !collector.isActive}
              >
                <option value="">No truck assigned</option>
                {truckOptions.map((truck) => (
                  <option key={truck._id} value={truck._id}>
                    {truck.truckNumber} – {truck.plateNumber}
                  </option>
                ))}
              </select>
              {!collector.isActive && (
                <span className="ucm-inactive-warning">
                  Truck reassignment is disabled because this collector is inactive.
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="ucm-footer">
          <button type="button" className="ucm-btn-cancel" onClick={onClose} disabled={loading}>
            Cancel
          </button>
          <button
            type="submit" form="ucm-form" className="ucm-btn-save"
            disabled={loading || truckLoading}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
            {loading ? "Saving..." : "Save Changes"}
          </button>
        </div>

      </div>
    </div>
  );
};

export default UpdateCollectorModal;
