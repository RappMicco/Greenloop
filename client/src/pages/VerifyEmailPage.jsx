import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useAuth } from "../contexts/authContext";
import "./VerifyEmailPage.css";

export default function VerifyEmailPage() {
  const { verifyEmail, resendVerificationOtp } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [email, setEmail] = useState(location.state?.email || "");
  const [otp, setOtp] = useState("");
  const [message, setMessage] = useState(location.state?.successMessage || "");
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);

  const isSuccess = (msg) =>
    msg.toLowerCase().includes("verified") ||
    msg.toLowerCase().includes("resent") ||
    msg.toLowerCase().includes("successful");

  const handleVerify = async (e) => {
    e.preventDefault();
    setMessage("");
    setIsError(false);
    try {
      setLoading(true);
      const data = await verifyEmail({ email, otp });
      setMessage(data.message || "Email verified successfully! Redirecting...");
      setTimeout(() => {
        navigate("/login", {
          state: { successMessage: "Email verified successfully. You can now log in.", email },
        });
      }, 1800);
    } catch (error) {
      setMessage(error.message);
      setIsError(true);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setMessage("");
    setIsError(false);
    try {
      const data = await resendVerificationOtp(email);
      setMessage(data.message || "OTP resent successfully.");
    } catch (error) {
      setMessage(error.message);
      setIsError(true);
    }
  };

  return (
    <div className="ve-body">

      {/* ── LEFT PANEL ───────────────────────────────── */}
      <div className="ve-left">
        <div className="ve-logo">
          <div className="ve-logo-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/>
              <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>
            </svg>
          </div>
          <div className="ve-logo-text">
            <span className="ve-green">Green</span><span className="ve-white">Loop</span>
          </div>
        </div>

        <div className="ve-center">
          <div className="ve-tag">
            <div className="ve-tag-dot" />
            One step away
          </div>
          <div className="ve-headline">
            Confirm<br />
            your <span>email</span><br />
            address.
          </div>
          <div className="ve-sub">
            We sent a 6-digit OTP to your email. Enter it to activate your GreenLoop account and start scheduling pickups.
          </div>

          <div className="ve-info-cards">
            <div className="ve-info-card">
              <div className="ve-info-ico" style={{ background: "rgba(63,174,106,0.15)" }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3FAE6A" strokeWidth="2">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                  <polyline points="22,6 12,13 2,6"/>
                </svg>
              </div>
              <div>
                <div className="ve-info-title">Check your inbox</div>
                <div className="ve-info-desc">Look for an email from GreenLoop</div>
              </div>
            </div>
            <div className="ve-info-card">
              <div className="ve-info-ico" style={{ background: "rgba(242,201,76,0.15)" }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#F2C94C" strokeWidth="2">
                  <circle cx="12" cy="12" r="10"/>
                  <polyline points="12 6 12 12 16 14"/>
                </svg>
              </div>
              <div>
                <div className="ve-info-title">OTP expires in 10 min</div>
                <div className="ve-info-desc">Request a new one if it expires</div>
              </div>
            </div>
            <div className="ve-info-card">
              <div className="ve-info-ico" style={{ background: "rgba(96,165,250,0.15)" }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#60a5fa" strokeWidth="2">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                </svg>
              </div>
              <div>
                <div className="ve-info-title">Secure verification</div>
                <div className="ve-info-desc">Keeps your account protected</div>
              </div>
            </div>
          </div>
        </div>

        <div className="ve-bottom">© 2026 GreenLoop Philippines. All rights reserved.</div>
      </div>

      {/* ── RIGHT PANEL ──────────────────────────────── */}
      <div className="ve-right">
        <div className="ve-card">
          <div className="ve-card-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
              <polyline points="22,6 12,13 2,6"/>
            </svg>
          </div>

          <div className="ve-card-title">Verify your email</div>
          <div className="ve-card-sub">Enter the 6-digit OTP sent to your email address to activate your account.</div>

          <form onSubmit={handleVerify}>
            <div className="ve-field">
              <label>Email Address</label>
              <div className="ve-input-wrap">
                <span className="ve-input-ico">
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
                />
              </div>
            </div>

            <div className="ve-field">
              <label>One-Time Password (OTP)</label>
              <div className="ve-input-wrap">
                <span className="ve-input-ico">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                  </svg>
                </span>
                <input
                  type="text"
                  placeholder="000000"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  maxLength={6}
                  className="ve-otp-input"
                  required
                />
              </div>
            </div>

            <button className="ve-btn-verify" type="submit" disabled={loading}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
              {loading ? "Verifying..." : "Verify Email"}
            </button>

            <button className="ve-btn-resend" type="button" onClick={handleResend}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="1 4 1 10 7 10"/>
                <path d="M3.51 15a9 9 0 1 0 .49-3"/>
              </svg>
              Resend OTP
            </button>

            {message && (
              <div className={`ve-message ${isError ? "error" : ""}`}>{message}</div>
            )}
          </form>

          <div className="ve-back">
            <Link to="/login">← Back to Login</Link>
          </div>
        </div>
      </div>

    </div>
  );
}
