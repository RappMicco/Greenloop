import { useEffect, useMemo, useState } from "react";
import { createCollector } from "../../services/admin/collectorServices.js";
import { getAvailableTrucks } from "../../services/admin/truckServices.js";
import "./CreateCollectorModal.css";

const CreateCollectorModal = ({ isOpen, onClose, onCreated }) => {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    truckId: "",
  });

  const [availableTrucks, setAvailableTrucks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [truckLoading, setTruckLoading] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  useEffect(() => {
    if (!isOpen) return;
    setFormData({ firstName: "", lastName: "", email: "", password: "", confirmPassword: "", phone: "", truckId: "" });
    setFeedback({ type: "", message: "" });
  }, [isOpen]);

  useEffect(() => {
    const fetchAvailableTrucks = async () => {
      if (!isOpen) return;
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
    fetchAvailableTrucks();
  }, [isOpen]);

  const isPasswordMismatch = useMemo(() => {
    if (!formData.password && !formData.confirmPassword) return false;
    return formData.password !== formData.confirmPassword;
  }, [formData.password, formData.confirmPassword]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback({ type: "", message: "" });

    if (formData.password.length < 8) {
      setFeedback({ type: "error", message: "Password must be at least 8 characters long" });
      return;
    }
    if (isPasswordMismatch) {
      setFeedback({ type: "error", message: "Passwords do not match" });
      return;
    }

    try {
      setLoading(true);
      const payload = {
        firstName: formData.firstName.trim(),
        lastName:  formData.lastName.trim(),
        email:     formData.email.trim().toLowerCase(),
        password:  formData.password,
        phone:     formData.phone.trim(),
        truckId:   formData.truckId || undefined,
      };
      await createCollector(payload);
      await onCreated();
      onClose();
    } catch (err) {
      setFeedback({ type: "error", message: err.message || "Failed to create collector" });
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="ccm-overlay">
      <div className="ccm-modal">

        {/* Header */}
        <div className="ccm-header">
          <div className="ccm-header-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
              <circle cx="9" cy="7" r="4"/>
              <line x1="19" y1="8" x2="19" y2="14"/>
              <line x1="22" y1="11" x2="16" y2="11"/>
            </svg>
          </div>
          <div>
            <div className="ccm-header-title">Create Collector</div>
            <div className="ccm-header-sub">Create a collector account and optionally assign a truck</div>
          </div>
        </div>

        {/* Body */}
        <div className="ccm-body">
          {feedback.message && (
            <div className={`ccm-feedback ${feedback.type}`}>{feedback.message}</div>
          )}

          <form id="ccm-form" onSubmit={handleSubmit}>
            <div className="ccm-grid">
              <div className="ccm-field">
                <label className="ccm-label">First Name</label>
                <input type="text" name="firstName" className="ccm-input" value={formData.firstName} onChange={handleChange} required />
              </div>
              <div className="ccm-field">
                <label className="ccm-label">Last Name</label>
                <input type="text" name="lastName" className="ccm-input" value={formData.lastName} onChange={handleChange} required />
              </div>
              <div className="ccm-field">
                <label className="ccm-label">Email</label>
                <input type="email" name="email" className="ccm-input" value={formData.email} onChange={handleChange} required />
              </div>
              <div className="ccm-field">
                <label className="ccm-label">Phone</label>
                <input type="text" name="phone" className="ccm-input" value={formData.phone} onChange={handleChange} placeholder="Optional" />
              </div>
              <div className="ccm-field">
                <label className="ccm-label">Password</label>
                <input type="password" name="password" className="ccm-input" value={formData.password} onChange={handleChange} required />
              </div>
              <div className="ccm-field">
                <label className="ccm-label">Confirm Password</label>
                <input
                  type="password" name="confirmPassword"
                  className={`ccm-input${isPasswordMismatch ? " error" : ""}`}
                  value={formData.confirmPassword} onChange={handleChange} required
                />
              </div>
              {isPasswordMismatch && (
                <div className="ccm-field full">
                  <span className="ccm-pw-hint">Passwords do not match</span>
                </div>
              )}
            </div>
          </form>

          <div className="ccm-truck-section">
            <div>
              <div className="ccm-truck-title">Truck Assignment</div>
              <div className="ccm-truck-sub">Optional — you can assign a truck now or later</div>
            </div>
            <div className="ccm-field">
              <label className="ccm-label">Select Truck</label>
              <select
                name="truckId"
                className="ccm-select"
                value={formData.truckId}
                onChange={handleChange}
                disabled={truckLoading || loading}
              >
                <option value="">No truck assigned</option>
                {availableTrucks.map((truck) => (
                  <option key={truck._id} value={truck._id}>
                    {truck.truckNumber} – {truck.plateNumber}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="ccm-footer">
          <button type="button" className="ccm-btn-cancel" onClick={onClose} disabled={loading}>
            Cancel
          </button>
          <button
            type="submit" form="ccm-form" className="ccm-btn-submit"
            disabled={loading || truckLoading || isPasswordMismatch}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
            {loading ? "Creating..." : "Create Collector"}
          </button>
        </div>

      </div>
    </div>
  );
};

export default CreateCollectorModal;
