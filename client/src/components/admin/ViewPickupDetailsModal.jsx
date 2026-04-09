import "./ViewPickupDetailsModal.css";

const fmt = (d) => d ? new Date(d).toLocaleString() : "—";
const fmtDate = (d) => d ? new Date(d).toLocaleDateString() : "—";

const Section = ({ title, children, full }) => (
  <div className={`vpm-section${full ? " full" : ""}`}>
    <div className="vpm-section-title">
      <span className="vpm-section-title-dot" />
      {title}
    </div>
    {children}
  </div>
);

const Row = ({ label, value }) => (
  <div className="vpm-row">
    <span className="vpm-row-label">{label}</span>
    <span className="vpm-row-value">{value ?? "—"}</span>
  </div>
);

const ViewPickupDetailsModal = ({ isOpen, onClose, pickup }) => {
  if (!isOpen || !pickup) return null;

  const residentName    = pickup.resident?.user ? `${pickup.resident.user.firstName} ${pickup.resident.user.lastName}` : "N/A";
  const residentEmail   = pickup.resident?.user?.email || "—";
  const residentPhone   = pickup.resident?.user?.phone || "—";
  const collectorName   = pickup.assignedCollector?.user ? `${pickup.assignedCollector.user.firstName} ${pickup.assignedCollector.user.lastName}` : "Unassigned";
  const collectorEmail  = pickup.assignedCollector?.user?.email || "—";
  const collectorPhone  = pickup.assignedCollector?.user?.phone || "—";
  const truckInfo       = pickup.assignedTruck ? `${pickup.assignedTruck.truckNumber} – ${pickup.assignedTruck.plateNumber}` : "Unassigned";

  return (
    <div className="vpm-overlay">
      <div className="vpm-modal">

        {/* Header */}
        <div className="vpm-header">
          <div className="vpm-header-left">
            <div className="vpm-header-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 11l3 3L22 4"/>
                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
              </svg>
            </div>
            <div>
              <div className="vpm-header-title">Pickup Request Details</div>
              <div className="vpm-header-sub">Full information for this request</div>
            </div>
          </div>
          <button className="vpm-close" onClick={onClose}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="vpm-body">
          <div className="vpm-grid">

            <Section title="Request Info">
              <Row label="Request ID" value={<span className="vpm-id">{pickup._id?.slice(-8)}</span>} />
              <Row label="Status" value={
                <span className={`vpm-status ${pickup.status}`}>
                  {pickup.status?.replace("_", " ")}
                </span>
              } />
              <Row label="Waste Type"   value={pickup.wasteType} />
              <Row label="Pickup Mode"  value={pickup.pickupMode} />
              <Row label="Preferred Date" value={fmtDate(pickup.preferredPickupDate)} />
              <Row label="Preferred Time" value={pickup.preferredPickupTime || "—"} />
              <Row label="Assigned At"  value={fmt(pickup.assignedAt)} />
              <Row label="Created At"   value={fmt(pickup.createdAt)} />
              <Row label="Completed At"   value={fmt(pickup.completedAt)} />
            </Section>

            <Section title="Resident Info">
              <Row label="Name"  value={residentName} />
              <Row label="Email" value={residentEmail} />
              <Row label="Phone" value={residentPhone} />
              {pickup.pickupAddress && <Row label="Address" value={pickup.pickupAddress} />}
            </Section>

            <Section title="Collector Info">
              <Row label="Name"  value={collectorName} />
              <Row label="Email" value={collectorEmail} />
              <Row label="Phone" value={collectorPhone} />
            </Section>

            <Section title="Truck Info">
              <Row label="Truck"        value={truckInfo} />
              <Row label="Truck Status" value={pickup.assignedTruck?.status || "—"} />
            </Section>

            {pickup.location && (
              <Section title="Location Coordinates" full>
                <Row label="Latitude"  value={pickup.location.lat ?? "—"} />
                <Row label="Longitude" value={pickup.location.lng ?? "—"} />
              </Section>
            )}

            {pickup.review?.reviewedAt && (
              <Section title="Resident Review" full>
                <Row label="Confirmed" value={
                  <span style={{
                    display: "inline-block", padding: "2px 10px", borderRadius: "20px", fontSize: "11px", fontWeight: 600,
                    background: pickup.review.confirmed ? "#d1fae5" : "#fee2e2",
                    color: pickup.review.confirmed ? "#065f46" : "#991b1b",
                  }}>
                    {pickup.review.confirmed ? "Garbage was collected" : "Garbage was NOT collected"}
                  </span>
                } />
                {pickup.review.rating > 0 && (
                  <Row label="Rating" value={
                    <span style={{ display: "flex", gap: "3px", alignItems: "center" }}>
                      {[1,2,3,4,5].map((s) => (
                        <svg key={s} width="14" height="14" viewBox="0 0 24 24"
                          fill={s <= pickup.review.rating ? "#f59e0b" : "none"}
                          stroke="#f59e0b" strokeWidth="2">
                          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                        </svg>
                      ))}
                      <span style={{ fontSize: "12px", color: "#6b7280", marginLeft: "4px" }}>({pickup.review.rating}/5)</span>
                    </span>
                  } />
                )}
                {pickup.review.comment && <Row label="Comment" value={`"${pickup.review.comment}"`} />}
                <Row label="Reviewed At" value={fmt(pickup.review.reviewedAt)} />
              </Section>
            )}

            {pickup.proofOfPickup?.url && (
              <Section title="Proof of Completion" full>
                <div className="vpm-proof-container">
                  <img
                    src={pickup.proofOfPickup.url}
                    alt="Proof of Pickup"
                    className="vpm-proof-image"
                  />

                  <a
                    href={pickup.proofOfPickup.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="vpm-proof-link"
                  >
                    View Full Image
                  </a>
                </div>
              </Section>
            )}

          </div>
        </div>

        {/* Footer */}
        <div className="vpm-footer">
          <button className="vpm-btn-close" onClick={onClose}>Close</button>
        </div>

      </div>
    </div>
  );
};

export default ViewPickupDetailsModal;
