import { useEffect, useState } from "react";
import "./CreateTruckModal.css";

const initialForm = { plateNumber: "", truckNumber: "", capacity: "" };

const CreateTruckModal = ({ isOpen, onClose, onSubmit, loading }) => {
  const [formData, setFormData] = useState(initialForm);

  useEffect(() => {
    if (isOpen) setFormData(initialForm);
  }, [isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      plateNumber: formData.plateNumber.trim(),
      truckNumber: formData.truckNumber.trim(),
      capacity: formData.capacity ? Number(formData.capacity) : undefined,
    });
  };

  return (
    <div className="ctm-overlay">
      <div className="ctm-modal">

        {/* Header */}
        <div className="ctm-header">
          <div className="ctm-header-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="1" y="3" width="15" height="13" rx="2"/>
              <path d="M16 8h4l3 5v4h-7V8z"/>
              <circle cx="5.5" cy="18.5" r="2.5"/>
              <circle cx="18.5" cy="18.5" r="2.5"/>
            </svg>
          </div>
          <div>
            <div className="ctm-header-title">Add Truck</div>
            <div className="ctm-header-sub">Enter truck information to add a new vehicle</div>
          </div>
        </div>

        {/* Body */}
        <form id="ctm-form" onSubmit={handleSubmit}>
          <div className="ctm-body">
            <div className="ctm-field">
              <label className="ctm-label">Truck Number</label>
              <input
                type="text" name="truckNumber"
                className="ctm-input"
                value={formData.truckNumber}
                onChange={handleChange}
                placeholder="e.g. Truck 1"
                required
              />
            </div>
            <div className="ctm-field">
              <label className="ctm-label">Plate Number</label>
              <input
                type="text" name="plateNumber"
                className="ctm-input"
                value={formData.plateNumber}
                onChange={handleChange}
                placeholder="e.g. ABC-1234"
                required
              />
            </div>
            <div className="ctm-field">
              <label className="ctm-label">Capacity <span style={{ color: "#9ca3af", fontWeight: 400, textTransform: "none" }}>(optional)</span></label>
              <input
                type="number" name="capacity"
                className="ctm-input"
                value={formData.capacity}
                onChange={handleChange}
                placeholder="e.g. 500"
                min="0"
              />
            </div>
          </div>
        </form>

        {/* Footer */}
        <div className="ctm-footer">
          <button type="button" className="ctm-btn-cancel" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form="ctm-form" className="ctm-btn-submit" disabled={loading}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
            {loading ? "Saving..." : "Create Truck"}
          </button>
        </div>

      </div>
    </div>
  );
};

export default CreateTruckModal;
