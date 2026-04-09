import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../contexts/authContext";
import "./ForgotPasswordPage.css";

export default function ForgotPasswordPage() {
  const { forgotPassword } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setIsError(false);
    try {
      setLoading(true);
      const data = await forgotPassword(email);
      setMessage(data.message || "Password reset OTP sent successfully.");
      setTimeout(() => {
        navigate("/reset-password", {
          state: { email, successMessage: "OTP sent successfully. Enter it below to reset your password." },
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
    <div className="fp-body">

      {/* ── LEFT PANEL ───────────────────────────────── */}
      <div className="fp-left">
        <div className="fp-logo">
          <div className="fp-logo-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/>
              <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>
            </svg>
          </div>
          <div className="fp-logo-text">
            <span className="fp-green">Green</span><span className="fp-white">Loop</span>
          </div>
        </div>

        <div className="fp-center">
          <div className="fp-tag">
            <div className="fp-tag-dot" />
            Account Recovery
          </div>
          <div className="fp-headline">
            Reset your<br />
            <span>password</span><br />
            securely.
          </div>
          <div className="fp-sub">
            Don't worry — it happens to everyone. We'll send a one-time password to your email so you can get back into your account.
          </div>

          <div className="fp-steps">
            <div className="fp-step">
              <div className="fp-step-num">1</div>
              <div>
                <div className="fp-step-lbl">Enter your email</div>
                <div className="fp-step-sub">We'll send an OTP to it</div>
              </div>
            </div>
            <div className="fp-step">
              <div className="fp-step-num">2</div>
              <div>
                <div className="fp-step-lbl">Enter the OTP</div>
                <div className="fp-step-sub">Check your inbox</div>
              </div>
            </div>
            <div className="fp-step">
              <div className="fp-step-num">3</div>
              <div>
                <div className="fp-step-lbl">Set new password</div>
                <div className="fp-step-sub">Regain access instantly</div>
              </div>
            </div>
          </div>
        </div>

        <div className="fp-bottom">© 2026 GreenLoop Philippines. All rights reserved.</div>
      </div>

      {/* ── RIGHT PANEL ──────────────────────────────── */}
      <div className="fp-right">
        <div className="fp-card">
          <div className="fp-card-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
            </svg>
          </div>

          <div className="fp-card-title">Forgot your password?</div>
          <div className="fp-card-sub">Enter your email and we'll send you a reset OTP to restore access to your account.</div>

          <form onSubmit={handleSubmit}>
            <div className="fp-field">
              <label>Email Address</label>
              <div className="fp-input-wrap">
                <span className="fp-input-ico">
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

            <button className="fp-btn-submit" type="submit" disabled={loading}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="22" y1="2" x2="11" y2="13"/>
                <polygon points="22 2 15 22 11 13 2 9 22 2"/>
              </svg>
              {loading ? "Sending..." : "Send Reset OTP"}
            </button>

            {message && (
              <div className={`fp-message ${isError ? "error" : ""}`}>{message}</div>
            )}
          </form>

          <div className="fp-links">
            <span>Already have an OTP? <Link to="/reset-password">Reset password</Link></span>
            <span>Remembered it? <Link to="/login">Back to login</Link></span>
            <span>No account? <Link to="/register">Register here</Link></span>
          </div>
        </div>
      </div>

    </div>
  );
}
