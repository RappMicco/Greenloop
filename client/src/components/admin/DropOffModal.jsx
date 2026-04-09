import { useEffect, useMemo, useState } from "react";
import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "./DropOffModal.css";

import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

const PSGC_BASE_URL = "https://psgc.cloud/api/v2";
const GEOCODE_BASE_URL = "https://nominatim.openstreetmap.org/search";
const DEFAULT_CENTER = [16.0557, 120.337];

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const normalizeArray = (data) => {
  if (Array.isArray(data)) return data;
  if (data?.data) return data.data;
  return [];
};

const MapClickHandler = ({ onPickLocation }) => {
  useMapEvents({
    click(e) { onPickLocation(e.latlng.lat, e.latlng.lng); },
  });
  return null;
};

const RecenterMap = ({ center }) => {
  const map = useMapEvents({});
  useEffect(() => {
    if (center?.length === 2) map.setView(center, 15);
  }, [center, map]);
  return null;
};

const emptyFormData = {
  name: "", address: "",
  province: "", municipality: "", barangay: "",
  provinceCode: "", municipalityCode: "", barangayCode: "",
  areaType: "mrf", status: "active",
  location: { lat: null, lng: null },
};

const DropOffModal = ({ isOpen, onClose, onSubmit, initialData, submitting }) => {
  const [formData, setFormData] = useState(emptyFormData);
  const [provinces, setProvinces] = useState([]);
  const [municipalities, setMunicipalities] = useState([]);
  const [barangays, setBarangays] = useState([]);
  const [selectedProvinceCode, setSelectedProvinceCode] = useState("");
  const [selectedMunicipalityCode, setSelectedMunicipalityCode] = useState("");
  const [selectedBarangayCode, setSelectedBarangayCode] = useState("");
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    if (initialData) {
      setFormData({
        name: initialData.name || "",
        address: initialData.address || "",
        province: initialData.province || "",
        municipality: initialData.municipality || "",
        barangay: initialData.barangay || "",
        provinceCode: initialData.provinceCode || "",
        municipalityCode: initialData.municipalityCode || "",
        barangayCode: initialData.barangayCode || "",
        areaType: initialData.areaType || "mrf",
        status: initialData.status || "active",
        location: { lat: initialData.location?.lat ?? null, lng: initialData.location?.lng ?? null },
      });
      setSelectedProvinceCode(initialData.provinceCode || "");
      setSelectedMunicipalityCode(initialData.municipalityCode || "");
      setSelectedBarangayCode(initialData.barangayCode || "");
    } else {
      setFormData(emptyFormData);
      setSelectedProvinceCode("");
      setSelectedMunicipalityCode("");
      setSelectedBarangayCode("");
      setMunicipalities([]);
      setBarangays([]);
    }
    setLocationError("");
  }, [isOpen, initialData]);

  useEffect(() => {
    if (!isOpen) return;
    const fetchProvinces = async () => {
      try {
        const res = await fetch(`${PSGC_BASE_URL}/provinces`);
        const data = await res.json();
        setProvinces(normalizeArray(data));
      } catch { setProvinces([]); }
    };
    fetchProvinces();
  }, [isOpen]);

  useEffect(() => {
    if (!selectedProvinceCode) { setMunicipalities([]); return; }
    const fetch_ = async () => {
      try {
        const res = await fetch(`${PSGC_BASE_URL}/provinces/${selectedProvinceCode}/cities-municipalities`);
        const data = await res.json();
        setMunicipalities(normalizeArray(data));
      } catch { setMunicipalities([]); }
    };
    fetch_();
  }, [selectedProvinceCode]);

  useEffect(() => {
    if (!selectedMunicipalityCode) { setBarangays([]); return; }
    const fetch_ = async () => {
      try {
        const res = await fetch(`${PSGC_BASE_URL}/cities-municipalities/${selectedMunicipalityCode}/barangays`);
        const data = await res.json();
        setBarangays(normalizeArray(data));
      } catch { setBarangays([]); }
    };
    fetch_();
  }, [selectedMunicipalityCode]);

  const hasCoordinates =
    formData.location.lat !== null && formData.location.lng !== null &&
    !Number.isNaN(Number(formData.location.lat)) && !Number.isNaN(Number(formData.location.lng));

  const mapCenter = useMemo(() => {
    if (hasCoordinates) return [Number(formData.location.lat), Number(formData.location.lng)];
    return DEFAULT_CENTER;
  }, [formData.location.lat, formData.location.lng, hasCoordinates]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setLocationError("");
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleProvinceChange = (e) => {
    const code = e.target.value;
    const selected = provinces.find((p) => p.code === code);
    setSelectedProvinceCode(code);
    setSelectedMunicipalityCode("");
    setSelectedBarangayCode("");
    setBarangays([]);
    setLocationError("");
    setFormData((prev) => ({
      ...prev,
      province: selected?.name || "", provinceCode: selected?.code || "",
      municipality: "", barangay: "", municipalityCode: "", barangayCode: "",
      location: { lat: null, lng: null },
    }));
  };

  const handleMunicipalityChange = (e) => {
    const code = e.target.value;
    const selected = municipalities.find((m) => m.code === code);
    setSelectedMunicipalityCode(code);
    setSelectedBarangayCode("");
    setLocationError("");
    setFormData((prev) => ({
      ...prev,
      municipality: selected?.name || "", municipalityCode: selected?.code || "",
      barangay: "", barangayCode: "",
      location: { lat: null, lng: null },
    }));
  };

  const handleBarangayChange = (e) => {
    const code = e.target.value;
    const selected = barangays.find((b) => b.code === code);
    setSelectedBarangayCode(code);
    setLocationError("");
    setFormData((prev) => ({
      ...prev,
      barangay: selected?.name || "", barangayCode: selected?.code || "",
      location: { lat: null, lng: null },
    }));
  };

  const buildFullAddress = () =>
    [formData.address, formData.barangay, formData.municipality, formData.province, "Philippines"]
      .filter(Boolean).join(", ");

  const handlePickLocation = (lat, lng) => {
    setFormData((prev) => ({ ...prev, location: { lat: Number(lat.toFixed(6)), lng: Number(lng.toFixed(6)) } }));
    setLocationError("");
  };

  const handleAutoLocate = async () => {
    if (!formData.province || !formData.municipality || !formData.barangay) {
      setLocationError("Please select province, municipality, and barangay first.");
      return;
    }
    try {
      setLocationLoading(true);
      setLocationError("");
      const res = await fetch(
        `${GEOCODE_BASE_URL}?format=json&limit=1&q=${encodeURIComponent(buildFullAddress())}`,
        { headers: { Accept: "application/json" } }
      );
      if (!res.ok) throw new Error("Failed to fetch location coordinates.");
      const data = await res.json();
      if (!Array.isArray(data) || data.length === 0)
        throw new Error("No location match found. Please pin it manually on the map.");
      handlePickLocation(parseFloat(data[0].lat), parseFloat(data[0].lon));
    } catch (error) {
      setLocationError(error.message || "Unable to auto-locate address.");
    } finally {
      setLocationLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setLocationError("");
    if (!formData.name || !formData.province || !formData.municipality || !formData.barangay) {
      setLocationError("Please complete the required fields.");
      return;
    }
    if (formData.location.lat === null || formData.location.lng === null) {
      setLocationError("Please pin the drop-off location on the map.");
      return;
    }
    onSubmit({
      ...formData,
      address: formData.address?.trim() || "",
      location: { lat: Number(formData.location.lat), lng: Number(formData.location.lng) },
    });
  };

  if (!isOpen) return null;

  return (
    <div className="dom-overlay">
      <div className="dom-modal">

        {/* Header */}
        <div className="dom-header">
          <div className="dom-header-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
              <circle cx="12" cy="10" r="3"/>
            </svg>
          </div>
          <div>
            <div className="dom-header-title">
              {initialData ? "Edit Drop-Off Area" : "Add Drop-Off Area"}
            </div>
            <div className="dom-header-sub">
              {initialData ? "Update location details and status" : "Add a new MRF or collection point"}
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="dom-body">
          <form id="dom-form" onSubmit={handleSubmit}>
            <div className="dom-grid">

              {/* Name */}
              <div className="dom-field">
                <label className="dom-label">Name <span style={{color:"#dc2626"}}>*</span></label>
                <input type="text" name="name" className="dom-input" value={formData.name} onChange={handleChange} placeholder="e.g. Brgy. 1 MRF" required />
              </div>

              {/* Address */}
              <div className="dom-field">
                <label className="dom-label">Street / Landmark <span style={{color:"#9ca3af",fontWeight:400,textTransform:"none"}}>(optional)</span></label>
                <input type="text" name="address" className="dom-input" value={formData.address} onChange={handleChange} placeholder="e.g. 12 Rizal St., Purok 3" />
              </div>

              {/* Province */}
              <div className="dom-field">
                <label className="dom-label">Province <span style={{color:"#dc2626"}}>*</span></label>
                <select className="dom-select" value={selectedProvinceCode} onChange={handleProvinceChange} required>
                  <option value="">Select Province</option>
                  {provinces.map((p) => <option key={p.code} value={p.code}>{p.name}</option>)}
                </select>
              </div>

              {/* Municipality */}
              <div className="dom-field">
                <label className="dom-label">Municipality / City <span style={{color:"#dc2626"}}>*</span></label>
                <select className="dom-select" value={selectedMunicipalityCode} onChange={handleMunicipalityChange} disabled={!selectedProvinceCode} required>
                  <option value="">Select Municipality</option>
                  {municipalities.map((m) => <option key={m.code} value={m.code}>{m.name}</option>)}
                </select>
              </div>

              {/* Barangay */}
              <div className="dom-field">
                <label className="dom-label">Barangay <span style={{color:"#dc2626"}}>*</span></label>
                <select className="dom-select" value={selectedBarangayCode} onChange={handleBarangayChange} disabled={!selectedMunicipalityCode} required>
                  <option value="">Select Barangay</option>
                  {barangays.map((b) => <option key={b.code} value={b.code}>{b.name}</option>)}
                </select>
              </div>

              {/* Area type */}
              <div className="dom-field">
                <label className="dom-label">Area Type</label>
                <select name="areaType" className="dom-select" value={formData.areaType} onChange={handleChange}>
                  <option value="mrf">MRF</option>
                  <option value="collection_point">Collection Point</option>
                </select>
              </div>

              {/* Status (edit only) */}
              {initialData && (
                <div className="dom-field full">
                  <label className="dom-label">Status</label>
                  <select name="status" className="dom-select" value={formData.status} onChange={handleChange}>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              )}

              <div className="dom-divider" />

              {/* Computed address */}
              <div className="dom-infobox">
                <div className="dom-infobox-title">Computed Full Address</div>
                <div className="dom-infobox-value">{buildFullAddress() || "Select location fields above"}</div>
              </div>

              {/* Auto-locate */}
              <div className="dom-locate-bar">
                <span className="dom-locate-hint">Auto-locate from address if possible. If it fails, click the map to pin manually.</span>
                <button type="button" className="dom-locate-btn" onClick={handleAutoLocate} disabled={locationLoading}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                  </svg>
                  {locationLoading ? "Locating..." : "Auto Locate"}
                </button>
              </div>

              {/* Error */}
              {locationError && <div className="dom-error">{locationError}</div>}

              {/* Map */}
              <div className="dom-map-wrap">
                <MapContainer
                  center={mapCenter}
                  zoom={hasCoordinates ? 16 : 12}
                  scrollWheelZoom
                  style={{ height: "300px", width: "100%" }}
                >
                  <TileLayer
                    attribution="&copy; OpenStreetMap contributors"
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <RecenterMap center={mapCenter} />
                  <MapClickHandler onPickLocation={handlePickLocation} />
                  {hasCoordinates && (
                    <Marker
                      position={mapCenter}
                      draggable
                      eventHandlers={{
                        dragend: (event) => {
                          const pos = event.target.getLatLng();
                          handlePickLocation(pos.lat, pos.lng);
                        },
                      }}
                    >
                      <Popup>
                        {formData.name || "Drop-off Area"}<br />
                        {formData.barangay || "No barangay selected"}
                      </Popup>
                    </Marker>
                  )}
                </MapContainer>
              </div>

              {/* Pinned coords */}
              <div className="dom-infobox">
                <div className="dom-infobox-title">Pinned Location</div>
                <div className="dom-infobox-value">
                  Lat: {hasCoordinates ? formData.location.lat : "Not pinned yet"} &nbsp;|&nbsp;
                  Lng: {hasCoordinates ? formData.location.lng : "Not pinned yet"}
                </div>
              </div>

            </div>
          </form>
        </div>

        {/* Footer */}
        <div className="dom-footer">
          <button type="button" className="dom-btn-cancel" onClick={onClose}>Cancel</button>
          <button type="submit" form="dom-form" className="dom-btn-save" disabled={submitting || locationLoading}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
            {submitting || locationLoading ? "Saving..." : "Save"}
          </button>
        </div>

      </div>
    </div>
  );
};

export default DropOffModal;
