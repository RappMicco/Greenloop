import "./PaymentButton.css";

const PaymentButton = ({
  onOpen,
  paymentStatus,
  amount = 100,
  billingMonth,
  paidAt,
  expiresAt, // ADDED: receive expiry date from backend
}) => {
  const isPaid = paymentStatus === "paid";

  const formattedPaidAt =
    paidAt &&
    new Date(paidAt).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

  const formattedExpiresAt =
    expiresAt &&
    new Date(expiresAt).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

  return (
    <div className="pb-card">
      <div className="pb-top">
        <div>
          <h2 className="pb-title">Billing Status</h2>
          <p className="pb-subtitle">
            Pay your garbage collection fee.
          </p>
        </div>

        <span
          className={`pb-badge ${
            isPaid ? "pb-badge-paid" : "pb-badge-unpaid"
          }`}
        >
          {isPaid ? "Paid" : "Unpaid"}
        </span>
      </div>

      <div className="pb-details">
        <div className="pb-row">
          <span className="pb-label">Amount</span>
          <span className="pb-value">₱{amount}</span>
        </div>

        {/* <div className="pb-row">
          <span className="pb-label">Billing Month</span>
          <span className="pb-value">{billingMonth || "Current Month"}</span>
        </div> */}

        {isPaid && formattedPaidAt && (
          <div className="pb-row">
            <span className="pb-label">Paid On</span>
            <span className="pb-value pb-value-paid">{formattedPaidAt}</span>
          </div>
        )}

        {isPaid && formattedExpiresAt && (
          <div className="pb-row">
            <span className="pb-label">Valid Until</span>
            <span className="pb-value pb-value-paid">{formattedExpiresAt}</span>
          </div>
        )}
      </div>

      <button onClick={onOpen} disabled={isPaid} className="pb-action">
        {isPaid ? "Already Paid" : "Pay Garbage Fee"}
      </button>
    </div>
  );
};

export default PaymentButton;