import { useContext, useEffect, useState } from "react";
import { CollectorContext } from "../../contexts/collectorContext.js";
import { editProfile } from "../../api/collectorApi.js";
import "./CollectorProfile.css";

export const EditProfile = () => {
  const {
    stateCollector,
    dispatchCollector,
    isEditing,
    setIsEditing,
    formData,
    setFormData,
  } = useContext(CollectorContext);

  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  useEffect(() => {
    if (stateCollector.profile?.data?.length > 0) {
      const profile = stateCollector.profile.data[0];
      setFormData({ phone: profile.phone || "" });
    }
  }, [stateCollector.profile]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCancel = () => {
    setIsEditing(false);
    setError(null);
    setSuccessMsg(null);
    if (stateCollector.profile?.data?.length > 0) {
      const profile = stateCollector.profile.data[0];
      setFormData({ phone: profile.phone || "" });
    }
  };

  const handleSave = async () => {
    setError(null);
    setSuccessMsg(null);
    try {
      const result = await editProfile(formData);
      dispatchCollector({ type: "UPDATE_PROFILE", payload: result.data });
      setSuccessMsg(result.message);
      setIsEditing(false);
    } catch (err) {
      setError(err.message);
    }
  };

  const profileList = stateCollector.profile?.data || [];

  return (
    <>
      {profileList.map((profile, id) => (
        <div key={id} className="cpf-content" style={{ paddingTop: id === 0 ? "24px" : "0" }}>
          <div className="cpf-card" style={{ gridColumn: "1 / -1" }}>
            <div className="cpf-card-header">
              <h2 className="cpf-card-title">Personal Information</h2>
              {!isEditing && (
                <button className="cpf-btn-edit" onClick={() => setIsEditing(true)}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                  </svg>
                  Edit Profile
                </button>
              )}
            </div>

            <div className="cpf-form-grid">
              {/* Full Name */}
              <div className="cpf-field">
                <label className="cpf-label">Full Name</label>
                <input
                  type="text"
                  name="fullName"
                  value={profile.fullname}
                  disabled
                  className="cpf-input"
                />
              </div>

              {/* Email */}
              <div className="cpf-field">
                <label className="cpf-label">Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={profile.email}
                  disabled
                  className="cpf-input"
                />
              </div>

              {/* Phone */}
              <div className="cpf-field">
                <label className="cpf-label">Phone Number</label>
                <input
                  type="text"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  disabled={!isEditing}
                  className={`cpf-input ${isEditing ? "cpf-input-active" : ""}`}
                />
              </div>

              {/* Truck Number */}
              <div className="cpf-field">
                <label className="cpf-label">Truck Number</label>
                <input
                  type="text"
                  name="truckNumber"
                  value={profile.truckDetails?.truckNumber}
                  disabled
                  className="cpf-input"
                />
              </div>

              {/* Plate Number */}
              <div className="cpf-field cpf-field-full">
                <label className="cpf-label">Plate Number</label>
                <input
                  type="text"
                  name="plateNumber"
                  value={profile.truckDetails?.plateNumber}
                  disabled
                  className="cpf-input"
                />
              </div>
            </div>

            {error && <div className="cpf-error">{error}</div>}
            {successMsg && <div className="cpf-success">{successMsg}</div>}

            {isEditing && (
              <div className="cpf-form-actions">
                <button className="cpf-btn-cancel" onClick={handleCancel}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <line x1="18" y1="6" x2="6" y2="18"/>
                    <line x1="6" y1="6" x2="18" y2="18"/>
                  </svg>
                  Cancel
                </button>
                <button className="cpf-btn-save" onClick={handleSave}>
                  Save Changes
                </button>
              </div>
            )}
          </div>
        </div>
      ))}
    </>
  );
};
