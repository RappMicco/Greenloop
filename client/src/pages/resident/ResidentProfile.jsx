import { useState, useEffect } from "react";
import { getResidentProfile, updateResidentProfile } from "../../api/residentApi";
import "./ResidentProfile.css";

const ResidentProfile = () => {
  const [profile, setProfile] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  const [form, setForm] = useState({
    phone: "",
    street: "",
    barangay: "",
    city: "",
    province: "",
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await getResidentProfile();
        setProfile(data);
        setForm({
          phone:    data.user?.phone       || "",
          street:   data.address?.street   || "",
          barangay: data.address?.barangay || "",
          city:     data.address?.city     || "",
          province: data.address?.province || "",
        });
      } catch {
        setError("Failed to load profile.");
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccessMessage(null);
    try {
      const data = await updateResidentProfile(form);
      if (data.message === "Resident profile updated successfully") {
        setProfile(data);
        setForm({
          phone:    data.user?.phone       || "",
          street:   data.address?.street   || "",
          barangay: data.address?.barangay || "",
          city:     data.address?.city     || "",
          province: data.address?.province || "",
        });
        setSuccessMessage("Profile updated successfully.");
        setIsEditing(false);
      } else {
        setError(data.message || "Update failed.");
      }
    } catch {
      setError("Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setForm({
      phone:    profile.user?.phone       || "",
      street:   profile.address?.street   || "",
      barangay: profile.address?.barangay || "",
      city:     profile.address?.city     || "",
      province: profile.address?.province || "",
    });
    setIsEditing(false);
    setError(null);
  };

  if (loading) {
    return (
      <div className="rpf-page" style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "60vh" }}>
        <p style={{ color: "#9ca3af", fontSize: "14px" }}>Loading profile...</p>
      </div>
    );
  }
  if (error && !profile) {
    return (
      <div className="rpf-page">
        <div className="rpf-error">{error}</div>
      </div>
    );
  }

  const firstName = profile.user?.firstName || "";
  const lastName  = profile.user?.lastName  || "";
  const fullName  = [firstName, lastName].filter(Boolean).join(" ") || "Resident";
  const initials  = ((firstName[0] || "") + (lastName[0] || "")).toUpperCase() || "R";
  const email     = profile.user?.email || "—";
  const role      = profile.user?.role  || "resident";
  const location  = [form.barangay, form.city, form.province].filter(Boolean).join(", ") || "—";

  return (
    <div className="rpf-page">

      {/* Hero Banner */}
      <div className="rpf-hero">
        <div className="rpf-hero-inner">
          <div className="rpf-avatar">{initials}</div>
          <div className="rpf-hero-info">
            <div className="rpf-hero-name">{fullName}</div>
            <div className="rpf-hero-badge">{role}</div>
            <div className="rpf-hero-chips">
              <div className="rpf-chip">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                  <polyline points="22,6 12,13 2,6"/>
                </svg>
                {email}
              </div>
              {form.phone && (
                <div className="rpf-chip">
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.99 12 19.79 19.79 0 0 1 1.93 3.28 2 2 0 0 1 3.9 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 8.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>
                  </svg>
                  {form.phone}
                </div>
              )}
              {location !== "—" && (
                <div className="rpf-chip">
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                    <circle cx="12" cy="10" r="3"/>
                  </svg>
                  {location}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Success / Error */}
      {successMessage && (
        <div className="rpf-success">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
          {successMessage}
        </div>
      )}
      {error && <div className="rpf-error">{error}</div>}

      {/* Account Info Card */}
      <div className="rpf-card">
        <div className="rpf-card-header">
          <div className="rpf-card-header-left">
            <div className="rpf-card-icon">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                <circle cx="12" cy="7" r="4"/>
              </svg>
            </div>
            <div>
              <div className="rpf-card-title">Account Information</div>
              <div className="rpf-card-sub">Your registered account details</div>
            </div>
          </div>
        </div>
        <div className="rpf-info-grid">
          <div className="rpf-info-item">
            <div className="rpf-info-label">First Name</div>
            <div className="rpf-info-value">{firstName || "—"}</div>
          </div>
          <div className="rpf-info-item">
            <div className="rpf-info-label">Last Name</div>
            <div className="rpf-info-value">{lastName || "—"}</div>
          </div>
          <div className="rpf-info-item">
            <div className="rpf-info-label">Email Address</div>
            <div className="rpf-info-value">{email}</div>
          </div>
          <div className="rpf-info-item">
            <div className="rpf-info-label">Role</div>
            <div className="rpf-info-value" style={{ textTransform: "capitalize" }}>{role}</div>
          </div>
        </div>
      </div>

      {/* Contact & Address Card */}
      <div className="rpf-card">
        <div className="rpf-card-header">
          <div className="rpf-card-header-left">
            <div className="rpf-card-icon">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                <circle cx="12" cy="10" r="3"/>
              </svg>
            </div>
            <div>
              <div className="rpf-card-title">Contact &amp; Address</div>
              <div className="rpf-card-sub">Update your phone number and address</div>
            </div>
          </div>
          {!isEditing && (
            <button className="rpf-edit-btn" onClick={() => setIsEditing(true)}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
              </svg>
              Edit
            </button>
          )}
        </div>

        <form onSubmit={handleSave}>
          <div className="rpf-form-grid">
            <div className="rpf-field">
              <label className="rpf-label">Phone Number</label>
              <input
                type="text"
                name="phone"
                className="rpf-input"
                value={form.phone}
                onChange={handleChange}
                disabled={!isEditing}
                placeholder="e.g. 09xx-xxx-xxxx"
              />
            </div>
            <div className="rpf-field">
              <label className="rpf-label">Street</label>
              <input
                type="text"
                name="street"
                className="rpf-input"
                value={form.street}
                onChange={handleChange}
                disabled={!isEditing}
                placeholder="e.g. 12 Rizal St."
              />
            </div>
            <div className="rpf-field">
              <label className="rpf-label">Barangay</label>
              <input
                type="text"
                name="barangay"
                className="rpf-input"
                value={form.barangay}
                onChange={handleChange}
                disabled={!isEditing}
                placeholder="e.g. Barangay 1"
              />
            </div>
            <div className="rpf-field">
              <label className="rpf-label">City / Municipality</label>
              <input
                type="text"
                name="city"
                className="rpf-input"
                value={form.city}
                onChange={handleChange}
                disabled={!isEditing}
                placeholder="e.g. Candelaria"
              />
            </div>
            <div className="rpf-field full">
              <label className="rpf-label">Province</label>
              <input
                type="text"
                name="province"
                className="rpf-input"
                value={form.province}
                onChange={handleChange}
                disabled={!isEditing}
                placeholder="e.g. Quezon"
              />
            </div>
            {isEditing && (
              <div className="rpf-actions">
                <button type="submit" className="rpf-save-btn" disabled={saving}>
                  {saving ? "Saving..." : (
                    <>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12"/>
                      </svg>
                      Save Changes
                    </>
                  )}
                </button>
                <button type="button" className="rpf-cancel-btn" onClick={handleCancel} disabled={saving}>
                  Cancel
                </button>
              </div>
            )}
          </div>
        </form>
      </div>

    </div>
  );
};

export default ResidentProfile;
