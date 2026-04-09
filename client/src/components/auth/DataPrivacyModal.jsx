import "./DataPrivacyModal.css";

export default function DataPrivacyModal({ onClose, onAgree }) {
  return (
    <div className="dp-overlay">
      <div className="dp-modal">

        {/* Header */}
        <div className="dp-header">
          <div className="dp-header-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
            </svg>
          </div>
          <div className="dp-header-text">
            <div className="dp-header-title">Data Privacy Consent</div>
            <div className="dp-header-sub">Republic Act No. 10173 · Data Privacy Act of 2012</div>
          </div>
        </div>

        {/* Body */}
        <div className="dp-body">
          <p>
            By creating an account and using the GreenLoop Garbage Pickup
            Application, you consent to the collection and processing of your
            personal data in accordance with the Data Privacy Act of 2012
            (Republic Act No. 10173).
          </p>

          <p>
            GreenLoop, in partnership with your Local Government Unit (LGU),
            collects the following personal information:
          </p>

          <ul>
            <li>Full Name</li>
            <li>Address (including Barangay, Municipality, Province)</li>
            <li>Contact Number</li>
            <li>Email Address</li>
            <li>Location Data (for pickup coordination)</li>
          </ul>

          <p>Your personal data will be used for the following purposes:</p>

          <ul>
            <li>To register and manage your account</li>
            <li>To schedule, track, and fulfill garbage pickup requests</li>
            <li>To assign requests to authorized collectors</li>
            <li>To communicate service updates, notifications, and support</li>
            <li>To improve system performance, reporting, and public service delivery</li>
          </ul>

          <p>
            All personal information is securely stored and protected against
            unauthorized access, disclosure, or misuse. Your data will only be
            shared with authorized personnel such as LGU administrators and
            assigned collectors strictly for operational purposes.
          </p>

          <p>
            GreenLoop will retain your data only for as long as necessary to
            fulfill the purposes stated above or as required by applicable laws
            and regulations.
          </p>

          <p>You have the right to:</p>

          <ul>
            <li>Access your personal data</li>
            <li>Request correction of inaccurate or incomplete data</li>
            <li>Request deletion or restriction of your data, subject to legal limitations</li>
            <li>Withdraw your consent at any time</li>
          </ul>

          <p>
            For any concerns regarding your personal data, you may contact your
            LGU or the GreenLoop support team.
          </p>

          <p>
            By clicking <strong>"I Agree"</strong>, you confirm that you have read,
            understood, and consent to the collection and processing of your
            personal data as described above.
          </p>

          <div className="dp-summary">
            I have read and agree to the Data Privacy Consent and allow
            GreenLoop to collect and process my personal data.
          </div>
        </div>

        {/* Footer */}
        <div className="dp-footer">
          <button type="button" className="dp-btn-cancel" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="dp-btn-agree" onClick={onAgree}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
            I Agree
          </button>
        </div>

      </div>
    </div>
  );
}
