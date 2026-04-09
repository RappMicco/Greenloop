import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../contexts/authContext";
import DataPrivacyModal from "../components/auth/DataPrivacyModal";
import {
  getProvinces,
  getCitiesMunicipalitiesByProvince,
  getBarangaysByCityMunicipality,
  getCoordinatesFromAddress,
} from "../services/auth/psgcServices";
import "./RegisterPage.css";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    phone: "",
    address: { street: "", barangay: "", city: "", province: "" },
    dataPrivacyConsent: false,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showConsentModal, setShowConsentModal] = useState(false);

  const [provinceOptions, setProvinceOptions] = useState([]);
  const [cityOptions, setCityOptions] = useState([]);
  const [barangayOptions, setBarangayOptions] = useState([]);
  const [selectedProvinceCode, setSelectedProvinceCode] = useState("");
  const [selectedCityCode, setSelectedCityCode] = useState("");
  const [addressLoading, setAddressLoading] = useState(false);
  const [addressError, setAddressError] = useState("");

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (name.startsWith("address.")) {
      const key = name.split(".")[1];
      setForm((prev) => ({ ...prev, address: { ...prev.address, [key]: value } }));
      return;
    }
    setForm((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  };

  const handleAgreeConsent = () => {
    setForm((prev) => ({ ...prev, dataPrivacyConsent: true }));
    setShowConsentModal(false);
  };

  const handleProvinceChange = async (e) => {
    const provinceCode = e.target.value;
    setSelectedProvinceCode(provinceCode);
    setSelectedCityCode("");
    setCityOptions([]);
    setBarangayOptions([]);
    const selectedProvince = provinceOptions.find((p) => p.code === provinceCode);
    setForm((prev) => ({
      ...prev,
      address: { ...prev.address, province: selectedProvince?.name || "", city: "", barangay: "" },
    }));
    if (!provinceCode) return;
    try {
      setAddressLoading(true);
      setAddressError("");
      const cities = await getCitiesMunicipalitiesByProvince(provinceCode);
      setCityOptions(cities);
    } catch {
      setAddressError("Failed to load cities/municipalities");
    } finally {
      setAddressLoading(false);
    }
  };

  const handleCityChange = async (e) => {
    const cityCode = e.target.value;
    setSelectedCityCode(cityCode);
    setBarangayOptions([]);
    const selectedCity = cityOptions.find((c) => c.code === cityCode);
    setForm((prev) => ({
      ...prev,
      address: { ...prev.address, city: selectedCity?.name || "", barangay: "" },
    }));
    if (!cityCode) return;
    try {
      setAddressLoading(true);
      setAddressError("");
      const barangays = await getBarangaysByCityMunicipality(cityCode);
      setBarangayOptions(barangays);
    } catch {
      setAddressError("Failed to load barangays");
    } finally {
      setAddressLoading(false);
    }
  };

  const handleBarangayChange = (e) => {
    const selected = barangayOptions.find((b) => b.code === e.target.value);
    setForm((prev) => ({ ...prev, address: { ...prev.address, barangay: selected?.name || "" } }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setIsError(false);
    try {
      setLoading(true);
      let coordinates = { lat: null, lng: null };
      try { coordinates = await getCoordinatesFromAddress(form.address); } catch {}
      const data = await register({
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        password: form.password,
        phone: form.phone || "",
        address: form.address,
        location: coordinates,
        dataPrivacyConsent: form.dataPrivacyConsent,
      });
      setMessage(data.message || "Registration successful! Please verify your email.");
      setTimeout(() => {
        navigate("/verify-email", {
          state: { email: form.email, successMessage: "Registration successful. Enter the OTP sent to your email." },
        });
      }, 1500);
    } catch (error) {
      setMessage(error.message);
      setIsError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const loadProvinces = async () => {
      try {
        setAddressLoading(true);
        const provinces = await getProvinces();
        setProvinceOptions(provinces);
      } catch {
        setAddressError("Failed to load address options");
      } finally {
        setAddressLoading(false);
      }
    };
    loadProvinces();
  }, []);

  return (
    <div className="rg-body">

      {/* ── LEFT PANEL ───────────────────────────────── */}
      <div className="rg-left">
        <div className="rg-logo">
          <div className="rg-logo-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/>
              <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>
            </svg>
          </div>
          <div className="rg-logo-text">
            <span className="rg-green">Green</span><span className="rg-white">Loop</span>
          </div>
        </div>

        <div className="rg-center">
          <div className="rg-tag">
            <div className="rg-tag-dot" />
            Now serving Sison, Pangasinan
          </div>
          <div className="rg-headline">
            Start your<br />
            <span>greener</span><br />
            journey.
          </div>
          <div className="rg-sub">
            Create your account and start scheduling waste pickups, tracking requests, and contributing to a cleaner Sison, Pangasinan.
          </div>
          <div className="rg-steps">
            <div className="rg-step">
              <div className="rg-step-num">1</div>
              <div>
                <div className="rg-step-lbl">Create account</div>
                <div className="rg-step-sub">Fill in your details</div>
              </div>
            </div>
            <div className="rg-step">
              <div className="rg-step-num">2</div>
              <div>
                <div className="rg-step-lbl">Verify email</div>
                <div className="rg-step-sub">Enter the OTP sent to you</div>
              </div>
            </div>
            <div className="rg-step">
              <div className="rg-step-num">3</div>
              <div>
                <div className="rg-step-lbl">Start scheduling</div>
                <div className="rg-step-sub">Book your first pickup</div>
              </div>
            </div>
          </div>
        </div>

        <div className="rg-bottom">© 2026 GreenLoop Philippines. All rights reserved.</div>
      </div>

      {/* ── RIGHT PANEL ──────────────────────────────── */}
      <div className="rg-right">
        <div className="rg-card">
          <div className="rg-card-title">Create your account</div>
          <div className="rg-card-sub">Join GreenLoop and make waste management effortless.</div>

          <form onSubmit={handleSubmit}>

            {/* Personal Info */}
            <div className="rg-section">Personal Information</div>
            <div className="rg-grid-2">
              <div className="rg-field">
                <label>First Name</label>
                <div className="rg-input-wrap">
                  <span className="rg-input-ico">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                      <circle cx="12" cy="7" r="4"/>
                    </svg>
                  </span>
                  <input type="text" name="firstName" placeholder="First name" value={form.firstName} onChange={handleChange} required />
                </div>
              </div>
              <div className="rg-field">
                <label>Last Name</label>
                <div className="rg-input-wrap">
                  <span className="rg-input-ico">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                      <circle cx="12" cy="7" r="4"/>
                    </svg>
                  </span>
                  <input type="text" name="lastName" placeholder="Last name" value={form.lastName} onChange={handleChange} required />
                </div>
              </div>
            </div>

            <div className="rg-field">
              <label>Email Address</label>
              <div className="rg-input-wrap">
                <span className="rg-input-ico">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                    <polyline points="22,6 12,13 2,6"/>
                  </svg>
                </span>
                <input type="email" name="email" placeholder="you@example.com" value={form.email} onChange={handleChange} required autoComplete="email" />
              </div>
            </div>

            <div className="rg-field">
              <label>Password</label>
              <div className="rg-input-wrap">
                <span className="rg-input-ico">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                  </svg>
                </span>
                <input type={showPassword ? "text" : "password"} name="password" placeholder="Create a password" value={form.password} onChange={handleChange} required />
                <button className="rg-pw-toggle" type="button" onClick={() => setShowPassword((p) => !p)}>
                  {showPassword ? (
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
                      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
                      <line x1="1" y1="1" x2="23" y2="23"/>
                    </svg>
                  ) : (
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                      <circle cx="12" cy="12" r="3"/>
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <div className="rg-field">
              <label>Phone <span style={{ fontWeight: 400, textTransform: "none", color: "#b0b8c1" }}>(optional)</span></label>
              <div className="rg-input-wrap">
                <span className="rg-input-ico">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.63 3.38 2 2 0 0 1 3.6 1.18h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L7.91 8.97a16 16 0 0 0 6 6l.97-.97a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 21.73 16.92z"/>
                  </svg>
                </span>
                <input type="text" name="phone" placeholder="09XXXXXXXXX" value={form.phone} onChange={handleChange} />
              </div>
            </div>

            {/* Address */}
            <div className="rg-section">Address</div>

            <div className="rg-field">
              <label>Street</label>
              <div className="rg-input-wrap">
                <span className="rg-input-ico">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
                    <polyline points="9 22 9 12 15 12 15 22"/>
                  </svg>
                </span>
                <input type="text" name="address.street" placeholder="House no. / Street" value={form.address.street} onChange={handleChange} />
              </div>
            </div>

            <div className="rg-grid-2">
              <div className="rg-field">
                <label>Province</label>
                <div className="rg-input-wrap">
                  <span className="rg-input-ico">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>
                      <circle cx="12" cy="9" r="2.5"/>
                    </svg>
                  </span>
                  <select name="address.province" value={selectedProvinceCode} onChange={handleProvinceChange}>
                    <option value="">Select Province</option>
                    {provinceOptions.map((p) => (
                      <option key={p.code} value={p.code}>{p.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="rg-field">
                <label>City / Municipality</label>
                <div className="rg-input-wrap">
                  <span className="rg-input-ico">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>
                      <circle cx="12" cy="9" r="2.5"/>
                    </svg>
                  </span>
                  <select name="address.city" value={selectedCityCode} onChange={handleCityChange} disabled={!selectedProvinceCode || addressLoading}>
                    <option value="">Select City / Municipality</option>
                    {cityOptions.map((c) => (
                      <option key={c.code} value={c.code}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="rg-field">
              <label>Barangay</label>
              <div className="rg-input-wrap">
                <span className="rg-input-ico">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>
                    <circle cx="12" cy="9" r="2.5"/>
                  </svg>
                </span>
                <select
                  name="address.barangay"
                  value={barangayOptions.find((b) => b.name === form.address.barangay)?.code || ""}
                  onChange={handleBarangayChange}
                  disabled={!selectedCityCode || addressLoading}
                >
                  <option value="">Select Barangay</option>
                  {barangayOptions.map((b) => (
                    <option key={b.code} value={b.code}>{b.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {addressLoading && <div className="rg-addr-hint">Loading address options...</div>}
            {addressError && <div className="rg-addr-hint rg-addr-error">{addressError}</div>}

            {/* Data Privacy */}
            <div className="rg-section">Consent</div>
            <div className="rg-consent">
              <div className={`rg-consent-check ${form.dataPrivacyConsent ? "checked" : ""}`}>
                {form.dataPrivacyConsent && (
                  <svg width="9" height="9" viewBox="0 0 12 12" fill="none">
                    <polyline points="2,6 5,9 10,3" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                )}
              </div>
              <div className="rg-consent-text">
                I have read and agree to the{" "}
                <button type="button" className="rg-consent-link" onClick={() => setShowConsentModal(true)}>
                  Data Privacy Policy
                </button>
              </div>
            </div>

            <button className="rg-btn-submit" type="submit" disabled={loading || !form.dataPrivacyConsent}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
                <circle cx="9" cy="7" r="4"/>
                <line x1="19" y1="8" x2="19" y2="14"/>
                <line x1="22" y1="11" x2="16" y2="11"/>
              </svg>
              {loading ? "Creating account..." : "Create Account"}
            </button>

            {message && (
              <div className={`rg-message ${isError ? "error" : ""}`}>{message}</div>
            )}
          </form>

          <div className="rg-links">
            <span>Already have an account? <Link to="/login">Sign in</Link></span>
            <span>Already have your OTP? <Link to="/verify-email">Verify email</Link></span>
          </div>
        </div>
      </div>

      {showConsentModal && (
        <DataPrivacyModal onClose={() => setShowConsentModal(false)} onAgree={handleAgreeConsent} />
      )}
    </div>
  );
}
