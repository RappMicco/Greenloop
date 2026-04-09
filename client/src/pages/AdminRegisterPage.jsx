import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import DataPrivacyModal from "../components/auth/DataPrivacyModal";
import {
  getProvinces,
  getCitiesMunicipalitiesByProvince,
} from "../services/auth/psgcServices";

import "./RegisterPage.css"; // Reuse styles from RegisterPage

// ADDED: direct API call for LGU registration
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function RegisterLGUPage() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    phone: "",
    department: "",
    position: "",
    municipality: "",
    province: "",
    dataPrivacyConsent: false,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showConsentModal, setShowConsentModal] = useState(false);

  const [provinceOptions, setProvinceOptions] = useState([]);
  const [cityOptions, setCityOptions] = useState([]);
  const [selectedProvinceCode, setSelectedProvinceCode] = useState("");
  const [selectedCityCode, setSelectedCityCode] = useState("");
  const [addressLoading, setAddressLoading] = useState(false);
  const [addressError, setAddressError] = useState("");

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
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

    const selectedProvince = provinceOptions.find(
      (province) => province.code === provinceCode
    );

    setForm((prev) => ({
      ...prev,
      province: selectedProvince?.name || "",
      municipality: "",
    }));

    if (!provinceCode) return;

    try {
      setAddressLoading(true);
      setAddressError("");

      const cities = await getCitiesMunicipalitiesByProvince(provinceCode);
      setCityOptions(cities);
    } catch (error) {
      setAddressError("Failed to load cities/municipalities");
    } finally {
      setAddressLoading(false);
    }
  };

  const handleCityChange = (e) => {
    const cityCode = e.target.value;

    setSelectedCityCode(cityCode);

    const selectedCity = cityOptions.find((city) => city.code === cityCode);

    setForm((prev) => ({
      ...prev,
      municipality: selectedCity?.name || "",
    }));
  };

  const registerLGU = async (payload) => {
    const response = await fetch(`${API_URL}/auth/register-lgu`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify(payload),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const firstValidationError = data?.errors?.[0]?.message;

      throw new Error(
        data?.error ||
          firstValidationError ||
          data?.message ||
          "LGU registration failed"
      );
    }

    return data;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setIsError(false);

    try {
      setLoading(true);

      const data = await registerLGU({
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        password: form.password,
        phone: form.phone || "",
        department: form.department,
        position: form.position,
        municipality: form.municipality,
        province: form.province,
        dataPrivacyConsent: form.dataPrivacyConsent,
      });

      setMessage(
        data.message || "Registration successful! Please verify your email."
      );

      setTimeout(() => {
        navigate("/verify-email", {
          state: {
            email: form.email,
            successMessage:
              "LGU Admin registration successful. Enter the OTP sent to your email.",
          },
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
        setAddressError("");

        const provinces = await getProvinces();
        setProvinceOptions(provinces);
      } catch (error) {
        setAddressError("Failed to load address options");
      } finally {
        setAddressLoading(false);
      }
    };

    loadProvinces();
  }, []);

  return (
    <div className="rg-right">
      <div className="rg-card">
        <div className="rg-card-title">Create LGU Admin account</div>
        <div className="rg-card-sub">
          Register your LGU Admin account to manage waste collection operations.
        </div>

        <form onSubmit={handleSubmit}>
          <div className="rg-section">Personal Information</div>

          <div className="rg-grid-2">
            <div className="rg-field">
              <label>First Name</label>
              <input
                type="text"
                name="firstName"
                placeholder="First name"
                value={form.firstName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="rg-field">
              <label>Last Name</label>
              <input
                type="text"
                name="lastName"
                placeholder="Last name"
                value={form.lastName}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="rg-field">
            <label>Email Address</label>
            <input
              type="email"
              name="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange}
              required
              autoComplete="email"
            />
          </div>

          <div className="rg-field">
            <label>Password</label>
            <div>
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Create a password"
                value={form.password}
                onChange={handleChange}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <div className="rg-field">
            <label>Phone</label>
            <input
              type="text"
              name="phone"
              placeholder="09XXXXXXXXX"
              value={form.phone}
              onChange={handleChange}
            />
          </div>

          <div className="rg-section">LGU Information</div>

          <div className="rg-field">
            <label>Department</label>
            <input
              type="text"
              name="department"
              placeholder="Waste Management Office"
              value={form.department}
              onChange={handleChange}
              required
            />
          </div>

          <div className="rg-field">
            <label>Position</label>
            <input
              type="text"
              name="position"
              placeholder="Municipal Officer"
              value={form.position}
              onChange={handleChange}
              required
            />
          </div>

          <div className="rg-grid-2">
            <div className="rg-field">
              <label>Province</label>
              <select
                name="province"
                value={selectedProvinceCode}
                onChange={handleProvinceChange}
                required
              >
                <option value="">Select Province</option>
                {provinceOptions.map((province) => (
                  <option key={province.code} value={province.code}>
                    {province.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="rg-field">
              <label>Municipality</label>
              <select
                name="municipality"
                value={selectedCityCode}
                onChange={handleCityChange}
                disabled={!selectedProvinceCode || addressLoading}
                required
              >
                <option value="">Select City / Municipality</option>
                {cityOptions.map((city) => (
                  <option key={city.code} value={city.code}>
                    {city.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {addressLoading && <div>Loading address options...</div>}
          {addressError && <div>{addressError}</div>}

          <div className="rg-section">Consent</div>

          <div className="rg-consent">
            <input
              type="checkbox"
              checked={form.dataPrivacyConsent}
              readOnly
            />
            <span>
              I have read and agree to the{" "}
              <button
                type="button"
                onClick={() => setShowConsentModal(true)}
              >
                Data Privacy Policy
              </button>
            </span>
          </div>

          <button
            type="submit"
            disabled={loading || !form.dataPrivacyConsent}
          >
            {loading ? "Creating account..." : "Create LGU Admin Account"}
          </button>

          {message && (
            <div className={isError ? "rg-message error" : "rg-message"}>
              {message}
            </div>
          )}
        </form>

        <div className="rg-links">
          <span>
            Already have an account? <Link to="/login">Sign in</Link>
          </span>
          <span>
            Already have your OTP? <Link to="/verify-email">Verify email</Link>
          </span>
        </div>
      </div>

      {showConsentModal && (
        <DataPrivacyModal
          onClose={() => setShowConsentModal(false)}
          onAgree={handleAgreeConsent}
        />
      )}
    </div>
  );
}