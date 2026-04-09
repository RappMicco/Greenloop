import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useAuth } from "../contexts/authContext";
import "./ResetPasswordPage.css";

export default function ResetPasswordPage() {
  const { resetPassword } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState(location.state?.email || "");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [message, setMessage] = useState(location.state?.successMessage || "");
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setIsError(false);
    try {
      setLoading(true);
      const data = await resetPassword({ email, otp, newPassword });
      setMessage(data.message || "Password reset successful! Redirecting to login...");
      setTimeout(() => {
        navigate("/login", {
          state: { successMessage: "Password reset successful. You can now log in.", email },
        });
      }, 1800);
    } catch (error) {
      setMessage(error.message);
      setIsError(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rp-body">

      {/* ── LEFT PANEL ───────────────────────────────── */}
      <div className="rp-left">
        <div className="rp-logo">
          <div className="rp-logo-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/>
              <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>
            </svg>
          </div>
          <div className="rp-logo-text">
            <span className="rp-green">Green</span><span className="rp-white">Loop</span>
          </div>
        </div>

        <div className="rp-center">
          <div className="rp-tag">
            <div className="rp-tag-dot" />
            Account Recovery
          </div>
          <div className="rp-headline">
            Set your<br />
            <span>new password</span><br />
            now.
          </div>
          <div className="rp-sub">
            You're one step away from regaining access. Enter your OTP and choose a strong new password for your account.
          </div>

          <div className="rp-steps">
            <div className="rp-step rp-done">
              <div className="rp-step-num">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
              </div>
              <div>
                <div className="rp-step-lbl">Enter your email</div>
                <div className="rp-step-sub">Completed</div>
              </div>
            </div>
            <div className="rp-step rp-done">
              <div className="rp-step-num">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
              </div>
              <div>
                <div className="rp-step-lbl">OTP sent to email</div>
                <div className="rp-step-sub">Completed</div>
              </div>
            </div>
            <div className="rp-step rp-current">
              <div className="rp-step-num">3</div>
              <div>
                <div className="rp-step-lbl">Set new password</div>
                <div className="rp-step-sub">Current step</div>
              </div>
            </div>
          </div>
        </div>

        <div className="rp-bottom">© 2026 GreenLoop Philippines. All rights reserved.</div>
      </div>

      {/* ── RIGHT PANEL ──────────────────────────────── */}
      <div className="rp-right">
        <div className="rp-card">
          <div className="rp-card-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
            </svg>
          </div>

          <div className="rp-card-title">Reset your password</div>
          <div className="rp-card-sub">Enter the OTP sent to your email and choose a new password.</div>

          <form onSubmit={handleSubmit}>

            <div className="rp-field">
              <label>Email Address</label>
              <div className="rp-input-wrap">
                <span className="rp-input-ico">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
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

            <div className="rp-field">
              <label>One-Time Password (OTP)</label>
              <input
                className="rp-otp-input"
                type="text"
                placeholder="· · · · · ·"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                maxLength={6}
                required
                autoComplete="one-time-code"
              />
            </div>

            <div className="rp-field">
              <label>New Password</label>
              <div className="rp-input-wrap">
                <span className="rp-input-ico">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                  </svg>
                </span>
                <input
                  type={showNewPassword ? "text" : "password"}
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="rp-pw-toggle"
                  onClick={() => setShowNewPassword((p) => !p)}
                >
                  {showNewPassword ? (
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

            <button className="rp-btn-submit" type="submit" disabled={loading}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              </svg>
              {loading ? "Resetting..." : "Reset Password"}
            </button>

            {message && (
              <div className={`rp-message ${isError ? "error" : ""}`}>{message}</div>
            )}
          </form>

          <div className="rp-links">
            <span>Need a new OTP? <Link to="/forgot-password">Request here</Link></span>
            <span>Remembered it? <Link to="/login">Back to login</Link></span>
          </div>
        </div>
      </div>

    </div>
  );
}
