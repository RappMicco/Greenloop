import { X } from "lucide-react";
import "./PaymentModal.css";

const PaymentModal = ({ isOpen, onClose, onProceed, isCreatingPayment }) => {
  if (!isOpen) return null;

  const today = new Date();
  const billingMonth = today.toLocaleString("en-US", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="pm-overlay">
      <div className="pm-modal">
        <div className="pm-header">
          <div>
            <h2 className="pm-title">Confirm Payment</h2>
            <p className="pm-subtitle">
              Review your monthly payment before proceeding.
            </p>
          </div>

          <button onClick={onClose} className="pm-close">
            <X size={18} />
          </button>
        </div>

        <div className="pm-body">
          <div className="pm-row">
            <span className="pm-label">Fee</span>
            <span className="pm-value">₱100</span>
          </div>

          <div className="pm-row">
            <span className="pm-label">Billing Month</span>
            <span className="pm-value">{billingMonth}</span>
          </div>

          <div className="pm-row">
            <span className="pm-label">Note</span>
            <span className="pm-value pm-note">
              You will be redirected to PayMongo to complete your payment.
            </span>
          </div>
        </div>

        <div className="pm-actions">
          <button
            onClick={onClose}
            disabled={isCreatingPayment}
            className="pm-btn pm-btn-secondary"
          >
            Cancel
          </button>

          <button
            onClick={onProceed}
            disabled={isCreatingPayment}
            className="pm-btn pm-btn-primary"
          >
            {isCreatingPayment ? "Redirecting..." : "Proceed to Payment"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentModal;