import { fetchCompletedStatus } from "../../api/collectorApi.js";
import { useContext, useEffect, useState } from "react";
import { CollectorContext } from "../../contexts/collectorContext.js";
import { Loading } from "../../components/collector/Loading.jsx";
import { socket } from "../../lib/socket.js";
import "./CompletedRequest.css";

export const CompletedRequest = () => {
  const {
    stateCollector,
    dispatchCollector,
    loading,
    setLoading,
  } = useContext(CollectorContext);

  const [error, setError] = useState(null);

  const completedRecords = async () => {
    setLoading(true);
    try {
      const completedData = await fetchCompletedStatus();
      dispatchCollector({ type: "LOAD_COMPLETED_REQUEST", payload: completedData });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    completedRecords();
  }, []);

  useEffect(() => {
    const onUpdate = () => completedRecords();
    socket.on("pickup:updated", onUpdate);
    return () => { socket.off("pickup:updated", onUpdate); };
  }, []);

  const formatDateTime = (date) => new Date(date).toLocaleString();

  const completedData = stateCollector.completed?.data || [];
  const count = completedData.length;

  return (
    <>
      {loading && <Loading />}

      {/* Hero Banner */}
      <div className="crd-hero">
        <div className="crd-hero-inner">
          <div className="crd-hero-icon">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
          </div>
          <div className="crd-hero-text">
            <h1 className="crd-hero-title">Completed Pickups</h1>
            <p className="crd-hero-sub">All successfully completed pickup requests</p>
          </div>
          <div className="crd-count-chip">{count}</div>
        </div>
      </div>

      {/* Content */}
      <div className="crd-content">
        {error && <div className="crd-error">{error}</div>}

        {count === 0 ? (
          <div className="crd-empty">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
            <p>No completed pickups yet.</p>
          </div>
        ) : (
          <div className="crd-grid">
            {completedData.map((pickup) => (
              <div key={pickup._id} className="crd-card">
                {/* Card Header */}
                <div className="crd-card-header">
                  <div>
                    <p className="crd-card-name">{pickup.fullName}</p>
                  </div>
                  <span className="crd-badge-completed">completed</span>
                </div>

                {/* Card Body: details + proof image */}
                <div className="crd-card-body">
                  <div className="crd-details">
                    <div className="crd-row">
                      <svg className="crd-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="1" y="3" width="15" height="13" rx="1"/>
                        <path d="M16 8h4l3 5v3h-7V8z"/>
                        <circle cx="5.5" cy="18.5" r="2.5"/>
                        <circle cx="18.5" cy="18.5" r="2.5"/>
                      </svg>
                      <span className="crd-label">Waste Type:</span>
                      <span className="crd-capitalize">{pickup.wasteType}</span>
                    </div>

                    <div className="crd-row">
                      <svg className="crd-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M9 12l2 2 4-4"/>
                        <rect x="3" y="4" width="18" height="18" rx="2"/>
                      </svg>
                      <span className="crd-label">Pickup Mode:</span>
                      <span className="crd-capitalize">{pickup.pickupMode}</span>
                    </div>

                    <div className="crd-row">
                      <svg className="crd-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z"/>
                        <circle cx="12" cy="10" r="3"/>
                      </svg>
                      <span className="crd-label">Pickup Address:</span>
                      <span>{pickup.pickupAddress}</span>
                    </div>

                    <div className="crd-row">
                      <svg className="crd-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="3" y="4" width="18" height="18" rx="2"/>
                        <line x1="16" y1="2" x2="16" y2="6"/>
                        <line x1="8" y1="2" x2="8" y2="6"/>
                        <line x1="3" y1="10" x2="21" y2="10"/>
                      </svg>
                      <span className="crd-label">Schedule:</span>
                      <span>{pickup.pickupDateTime}</span>
                    </div>

                    <div className="crd-row">
                      <svg className="crd-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="10"/>
                        <polyline points="12 6 12 12 16 14"/>
                      </svg>
                      <span className="crd-label">Completed At:</span>
                      <span>{formatDateTime(pickup.completedAt)}</span>
                    </div>

                    <div className="crd-row">
                      <svg className="crd-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                      </svg>
                      <span className="crd-label">Notes:</span>
                      <span>{pickup.notes ? pickup.notes : "N/A"}</span>
                    </div>
                  </div>

                  {/* Resident Review */}
                  {pickup.review?.reviewedAt && (
                    <div className="crd-review">
                      <div className="crd-review-title">Resident Review</div>
                      <span className={`crd-review-badge ${pickup.review.confirmed ? "crd-review-yes" : "crd-review-no"}`}>
                        {pickup.review.confirmed ? "Confirmed collected" : "Disputed"}
                      </span>
                      {pickup.review.rating > 0 && (
                        <div className="crd-review-stars">
                          {[1,2,3,4,5].map((s) => (
                            <svg key={s} width="13" height="13" viewBox="0 0 24 24"
                              fill={s <= pickup.review.rating ? "#f59e0b" : "none"}
                              stroke="#f59e0b" strokeWidth="2">
                              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                            </svg>
                          ))}
                        </div>
                      )}
                      {pickup.review.comment && (
                        <p className="crd-review-comment">"{pickup.review.comment}"</p>
                      )}
                    </div>
                  )}

                  {/* Proof Image */}
                  <div className="crd-proof">
                    {pickup.proofOfPickup?.url ? (
                      <img
                        src={pickup.proofOfPickup.url}
                        crossOrigin="anonymous"
                        alt="Proof"
                        className="crd-proof-img"
                      />
                    ) : (
                      <div className="crd-no-proof">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                          <rect x="3" y="3" width="18" height="18" rx="2"/>
                          <line x1="3" y1="3" x2="21" y2="21"/>
                        </svg>
                        <p>No proof yet</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
};
