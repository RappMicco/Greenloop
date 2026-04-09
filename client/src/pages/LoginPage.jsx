import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useAuth } from "../contexts/authContext";
import "./LoginPage.css";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState(location.state?.email || "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [message, setMessage] = useState(location.state?.successMessage || "");
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (location.state?.successMessage) {
      setMessage(location.state.successMessage);
      setIsError(false);
    }
  }, [location.state]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setIsError(false);

    try {
      setLoading(true);
      const data = await login({ email, password });

      setMessage(data.message || "Login successful");

      const role = data?.user?.role;

      setTimeout(() => {
        if (role === "resident") {
          navigate("/resident/dashboard");
        } else if (role === "lgu") {
          navigate("/admin/dashboard");
        } else if (role === "collector") {
          navigate("/collector");
        } else {
          navigate("/login");
        }
      }, 1000);
    } catch (error) {
      setMessage(error.message);
      setIsError(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="lp-body">

      {/* ── LEFT PANEL ───────────────────────────────── */}
      <div className="lp-left">
        <div className="lp-logo">
          <div className="lp-logo-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/>
              <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>
            </svg>
          </div>
          <div className="lp-logo-text">
            <span className="lp-green">Green</span><span className="lp-white">Loop</span>
          </div>
        </div>

        <div className="lp-center">
          <div className="lp-tag">
            <div className="lp-tag-dot" />
            Now serving Sison, Pangasinan
          </div>

          <div className="lp-headline">
            Waste less.<br />
            <span>Live greener.</span><br />
            Together.
          </div>

          <div className="lp-sub">
            GreenLoop makes eco-friendly waste management simple for every resident of Sison, Pangasinan. Schedule pickups, track requests, and contribute to a cleaner community.
          </div>

          <div className="lp-chips">
            <div className="lp-chip">
              <div className="lp-chip-ico" style={{ background: "rgba(63,174,106,0.15)" }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3FAE6A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="1 4 1 10 7 10"/><polyline points="23 20 23 14 17 14"/>
                  <path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 0 1 3.51 15"/>
                </svg>
              </div>
              <div>
                <div className="lp-chip-val">12,400+</div>
                <div className="lp-chip-lbl">Waste pickups completed</div>
              </div>
            </div>
            <div className="lp-chip">
              <div className="lp-chip-ico" style={{ background: "rgba(242,201,76,0.15)" }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#d4a017" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
                </svg>
              </div>
              <div>
                <div className="lp-chip-val">38 Barangays</div>
                <div className="lp-chip-lbl">Covered across Sison</div>
              </div>
            </div>
            <div className="lp-chip">
              <div className="lp-chip-ico" style={{ background: "rgba(96,165,250,0.15)" }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
                </svg>
              </div>
              <div>
                <div className="lp-chip-val">4.8 Tons</div>
                <div className="lp-chip-lbl">Waste diverted this month</div>
              </div>
            </div>
          </div>
        </div>

        <div className="lp-bottom">© 2026 GreenLoop Philippines. All rights reserved.</div>
      </div>

      {/* ── RIGHT PANEL ──────────────────────────────── */}
      <div className="lp-right">
        <div className="lp-card">
          <div className="lp-card-title">Welcome back</div>
          <div className="lp-card-sub">Sign in to your GreenLoop resident account.</div>

          <form onSubmit={handleSubmit}>
            <div className="lp-field">
              <label>Email Address</label>
              <div className="lp-input-wrap">
                <span className="lp-input-ico">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                    <polyline points="22,6 12,13 2,6"/>
                  </svg>
                </span>
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="lp-field">
              <label>Password</label>
              <div className="lp-input-wrap">
                <span className="lp-input-ico">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                  </svg>
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                />
                <button className="lp-pw-toggle" type="button" onClick={() => setShowPassword((p) => !p)}>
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

            <div className="lp-form-row">
              <label className="lp-remember" onClick={() => setRemember((r) => !r)}>
                <div className={`lp-cb-box ${remember ? "checked" : ""}`}>
                  {remember && (
                    <svg width="9" height="9" viewBox="0 0 12 12" fill="none">
                      <polyline points="2,6 5,9 10,3" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  )}
                </div>
                Remember me
              </label>
              <Link to="/forgot-password" className="lp-forgot">Forgot password?</Link>
            </div>

            <button className="lp-btn-login" type="submit" disabled={loading}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/>
                <polyline points="10 17 15 12 10 7"/>
                <line x1="15" y1="12" x2="3" y2="12"/>
              </svg>
              {loading ? "Signing in..." : "Sign In"}
            </button>

            {message && (
              <div className={`lp-message ${isError ? "error" : ""}`}>{message}</div>
            )}
          </form>

          <div className="lp-signup-row">
            <span>Don't have an account? <Link to="/register">Create one free</Link></span>
            <span>Need to verify your email? <Link to="/verify-email">Verify here</Link></span>
          </div>
        </div>
      </div>

    </div>
  );
}
