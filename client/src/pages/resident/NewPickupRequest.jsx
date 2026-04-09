import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import PickupMap from "../../components/resident/PickupMap";
import {
  getDropOffAreas,
  getResidentProfile,
  createPickupRequest,
} from "../../api/residentApi";
import "./NewPickupRequest.css";

const WASTE_TYPES = ["general", "recyclable", "organic", "hazardous"];
const PICKUP_MODES = ["household", "dropoff"];

const emptyForm = {
  wasteType: "",
  pickupMode: "",
  dropOffArea: "",
  preferredPickupDate: "",
  preferredPickupTime: "",
  notes: "",
};

const geocodeAddress = async (address) => {
  try {
    const res = await fetch(
      `${import.meta.env.VITE_API_URL}/geocode?address=${encodeURIComponent(address)}`,
      { credentials: "include" }
    );
    const data = await res.json();
    if (data?.lat && data?.lng) return { lat: data.lat, lng: data.lng };
  } catch {}
  return null;
};

const NewPickupRequest = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState(emptyForm);
  const [location, setLocation] = useState(null);
  const [dropOffAreas, setDropOffAreas] = useState([]);
  const [geocoding, setGeocoding] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Geocode user's address for the map
    const init = async () => {
      try {
        const [profileData, areasData] = await Promise.all([
          getResidentProfile(),
          getDropOffAreas(),
        ]);

        setDropOffAreas(areasData.dropOffAreas || []);

        const { street, barangay, city, province } = profileData.address || {};
        const fullAddress = [street, barangay, city, province].filter(Boolean).join(", ");
        const fallback = [city, province].filter(Boolean).join(", ");

        let coords = null;
        if (fullAddress) coords = await geocodeAddress(fullAddress);
        if (!coords && fallback) coords = await geocodeAddress(fallback);
        if (coords) setLocation(coords);
      } catch {}
      setGeocoding(false);
    };
    init();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
      // clear dropOffArea when switching away from dropoff mode
      ...(name === "pickupMode" && value !== "dropoff" ? { dropOffArea: "" } : {}),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const payload = {
        ...form,
        dropOffArea:         form.dropOffArea         || undefined,
        preferredPickupDate: form.preferredPickupDate || undefined,
        preferredPickupTime: form.preferredPickupTime || undefined,
        notes:               form.notes               || undefined,
        ...(location && { location }),
      };
      const data = await createPickupRequest(payload);
      if (data.pickupRequest) {
        navigate("/resident/pickup-requests");
      } else {
        setError(data.message || "Failed to create request.");
      }
    } catch {
      setError("Failed to create request. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="nr-page">
      {/* Header */}
      <div className="nr-header">
        <button className="nr-back" onClick={() => navigate("/resident/pickup-requests")}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
          Back to My Requests
        </button>
        <div className="nr-title">New Pickup Request</div>
        <div className="nr-sub">Fill in the details below and we'll schedule your garbage pickup.</div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="nr-layout">

          {/* LEFT — Form fields */}
          <div className="nr-card">
            <div className="nr-card-title">
              <div className="nr-card-title-icon">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#1F6F4A" strokeWidth="2.5">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                  <polyline points="14 2 14 8 20 8"/>
                </svg>
              </div>
              Request Details
            </div>

            {error && <div className="nr-error">{error}</div>}

            <div className="nr-field">
              <label className="nr-label">Waste Type <span>*</span></label>
              <select name="wasteType" className="nr-select" value={form.wasteType} onChange={handleChange} required>
                <option value="">Select waste type</option>
                {WASTE_TYPES.map((t) => (
                  <option key={t} value={t} style={{ textTransform: "capitalize" }}>{t}</option>
                ))}
              </select>
            </div>

            <div className="nr-field">
              <label className="nr-label">Pickup Mode <span>*</span></label>
              <select name="pickupMode" className="nr-select" value={form.pickupMode} onChange={handleChange} required>
                <option value="">Select pickup mode</option>
                {PICKUP_MODES.map((m) => (
                  <option key={m} value={m} style={{ textTransform: "capitalize" }}>{m}</option>
                ))}
              </select>
            </div>

            {form.pickupMode === "dropoff" && (
              <div className="nr-field">
                <label className="nr-label">Drop-off Area <span>*</span></label>
                <select name="dropOffArea" className="nr-select" value={form.dropOffArea} onChange={handleChange} required>
                  <option value="">Select a drop-off area</option>
                  {dropOffAreas.map((area) => (
                    <option key={area._id} value={area._id}>
                      {area.name} — {area.address}, {area.barangay}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="nr-field">
              <label className="nr-label">Preferred Pickup Date</label>
              <input
                type="date"
                name="preferredPickupDate"
                className="nr-input"
                value={form.preferredPickupDate}
                onChange={handleChange}
              />
            </div>

            <div className="nr-field">
              <label className="nr-label">Preferred Pickup Time</label>
              <input
                type="time"
                name="preferredPickupTime"
                className="nr-input"
                value={form.preferredPickupTime}
                onChange={handleChange}
              />
            </div>

            <div className="nr-field">
              <label className="nr-label">Notes</label>
              <textarea
                name="notes"
                className="nr-textarea"
                value={form.notes}
                onChange={handleChange}
                placeholder="Any additional instructions or details..."
              />
            </div>

            <div className="nr-actions">
              <button type="submit" className="nr-btn-submit" disabled={submitting}>
                {submitting ? (
                  "Submitting..."
                ) : (
                  <>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                    Submit Request
                  </>
                )}
              </button>
              <button
                type="button"
                className="nr-btn-cancel"
                onClick={() => navigate("/resident/pickup-requests")}
              >
                Cancel
              </button>
            </div>
          </div>

          {/* RIGHT — Map */}
          <div className="nr-card">
            <div className="nr-card-title">
              <div className="nr-card-title-icon">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#1F6F4A" strokeWidth="2.5">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                  <circle cx="12" cy="10" r="3"/>
                </svg>
              </div>
              Pickup Location
            </div>

            {geocoding && (
              <div className="nr-geocoding">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2">
                  <circle cx="12" cy="12" r="10"/>
                  <polyline points="12 6 12 12 16 14"/>
                </svg>
                Locating your address...
              </div>
            )}

            {!geocoding && !location && (
              <div className="nr-map-placeholder">
                Could not locate address. Update your profile to set a location.
              </div>
            )}

            {location && (
              <div className="nr-map-wrapper">
                <div className="nr-map-hint">Drag the pin to adjust your pickup location.</div>
                <div className="nr-map-box">
                  <PickupMap
                    position={location}
                    draggable={true}
                    onPositionChange={(lat, lng) => setLocation({ lat, lng })}
                  />
                </div>
              </div>
            )}
          </div>

        </div>
      </form>
    </div>
  );
};

export default NewPickupRequest;
