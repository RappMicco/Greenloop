import { useEffect, useState } from "react";
import "./UpdateTruckStatusModal.css";

const UpdateTruckStatusModal = ({ isOpen, onClose, truck, onSubmit, loading }) => {
  const [formData, setFormData] = useState({
    truckNumber: "",
    plateNumber: "",
    status: "available",
  });

  useEffect(() => {
    if (truck) {
      setFormData({
        truckNumber: truck.truckNumber || "",
        plateNumber: truck.plateNumber || "",
        status:      truck.status      || "available",
      });
    }
  }, [truck]);

  if (!isOpen || !truck) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      truckNumber: formData.truckNumber,
      plateNumber: formData.plateNumber,
      status:      formData.status,
    });
  };

  return (
    <div className="utm-overlay">
      <div className="utm-modal">

        {/* Header */}
        <div className="utm-header">
          <div className="utm-header-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
            </svg>
          </div>
          <div>
            <div className="utm-header-title">Update Truck</div>
            <div className="utm-header-sub">Edit truck details and status</div>
          </div>
        </div>

        {/* Body */}
        <div className="utm-body">

          {/* Current info */}
          <div className="utm-summary">
            <div className="utm-summary-row">
              <span className="utm-summary-label">Truck</span>
              <span className="utm-summary-value">{truck.truckNumber}</span>
            </div>
            <div className="utm-summary-row">
              <span className="utm-summary-label">Plate</span>
              <span className="utm-summary-value">{truck.plateNumber}</span>
            </div>
          </div>

          <form id="utm-form" onSubmit={handleSubmit}>
            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              <div className="utm-field">
                <label className="utm-label">Truck Name / Number</label>
                <input
                  type="text" name="truckNumber"
                  className="utm-input"
                  value={formData.truckNumber}
                  onChange={handleChange}
                  placeholder="e.g. Truck 1"
                  required
                />
              </div>
              <div className="utm-field">
                <label className="utm-label">Plate Number</label>
                <input
                  type="text" name="plateNumber"
                  className="utm-input uppercase"
                  value={formData.plateNumber}
                  onChange={handleChange}
                  placeholder="e.g. ABC-1234"
                  required
                />
              </div>
              <div className="utm-field">
                <label className="utm-label">Status</label>
                <select
                  name="status"
                  className="utm-select"
                  value={formData.status}
                  onChange={handleChange}
                >
                  <option value="available">Available</option>
                  <option value="maintenance">Maintenance</option>
                </select>
              </div>
            </div>
          </form>
        </div>

        {/* Footer */}
        <div className="utm-footer">
          <button type="button" className="utm-btn-cancel" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form="utm-form" className="utm-btn-save" disabled={loading}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
            {loading ? "Updating..." : "Save Changes"}
          </button>
        </div>

      </div>
    </div>
  );
};

export default UpdateTruckStatusModal;
