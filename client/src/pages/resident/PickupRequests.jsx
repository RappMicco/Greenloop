import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router";
import {
  getDropOffAreas,
  getPickupRequests,
  updatePickupRequest,
  cancelPickupRequest,
  submitPickupReview,
} from "../../api/residentApi";
import PickupMap from "../../components/resident/PickupMap";
import { socket } from "../../lib/socket.js";
import "./PickupRequests.css";

const geocodeCache = {};
const geocodeAddress = async (address) => {
  if (!address) return null;
  if (geocodeCache[address]) return geocodeCache[address];
  try {
    const res = await fetch(
      `${import.meta.env.VITE_API_URL}/geocode?address=${encodeURIComponent(address)}`,
      { credentials: "include" }
    );
    const data = await res.json();
    if (data?.lat && data?.lng) {
      geocodeCache[address] = data;
      return data;
    }
  } catch {}
  return null;
};

const WASTE_TYPES = ["general", "recyclable", "organic", "hazardous"];
const PICKUP_MODES = ["household", "dropoff"];

const emptyForm = {
  wasteType: "",
  pickupMode: "",
  dropOffArea: "",
  preferredPickupDate: "",
  preferredPickupTime: "",
  notes: "",
};

const statusBadge = (status) => {
  const map = {
    completed: "pr-badge pr-badge-blue",
    pending:   "pr-badge pr-badge-yellow",
    en_route:  "pr-badge pr-badge-green",
    assigned:  "pr-badge pr-badge-blue",
    cancelled: "pr-badge pr-badge-red",
  };
  return map[status] || "pr-badge pr-badge-gray";
};

const statusLabel = (s) =>
  s === "en_route" ? "En Route" : s.charAt(0).toUpperCase() + s.slice(1);

const fmt = (d) =>
  d ? new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—";

const PickupRequests = () => {
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [dropOffAreas, setDropOffAreas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  const [selectedId, setSelectedId] = useState(null);
  const [resolvedLocation, setResolvedLocation] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState(emptyForm);
  const [lightboxUrl, setLightboxUrl] = useState(null);
  const [reviewForm, setReviewForm] = useState({ confirmed: null, rating: 0, comment: "" });
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [cancelTargetId, setCancelTargetId] = useState(null);

  useEffect(() => {
    Promise.all([fetchRequests(), fetchDropOffAreas()]);
  }, []);

  useEffect(() => {
    const onUpdate = () => fetchRequests();
    socket.on("pickup:updated", onUpdate);
    return () => { socket.off("pickup:updated", onUpdate); };
  }, []);

  const fetchRequests = async () => {
    try {
      const data = await getPickupRequests();
      setRequests(data.pickupRequests || []);
    } catch {
      setError("Failed to load pickup requests.");
    } finally {
      setLoading(false);
    }
  };

  const fetchDropOffAreas = async () => {
    try {
      const data = await getDropOffAreas();
      setDropOffAreas(data.dropOffAreas || []);
    } catch {}
  };

  const handleRowClick = (id) => {
    if (editingId) return;
    setSelectedId((prev) => (prev === id ? null : id));
  };

  const handleEditStart = (req) => {
    setSelectedId(req._id);
    setEditingId(req._id);
    setEditForm({
      wasteType: req.wasteType || "",
      pickupMode: req.pickupMode || "",
      dropOffArea: req.dropOffArea || "",
      preferredPickupDate: req.preferredPickupDate ? req.preferredPickupDate.slice(0, 10) : "",
      preferredPickupTime: req.preferredPickupTime || "",
      notes: req.notes || "",
    });
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "pickupMode" && value !== "dropoff" ? { dropOffArea: "" } : {}),
    }));
  };

  const handleEditSave = async (id) => {
    setSaving(true);
    setError(null);
    setSuccessMessage(null);
    try {
      const payload = {
        ...editForm,
        dropOffArea:         editForm.dropOffArea         || undefined,
        preferredPickupDate: editForm.preferredPickupDate || undefined,
        preferredPickupTime: editForm.preferredPickupTime || undefined,
        notes:               editForm.notes               || undefined,
      };
      const data = await updatePickupRequest(id, payload);
      if (data.pickupRequest) {
        setRequests(requests.map((r) => (r._id === id ? data.pickupRequest : r)));
        setEditingId(null);
        setSuccessMessage("Pickup request updated successfully.");
      } else {
        setError(data.message || "Failed to update request.");
      }
    } catch {
      setError("Failed to update request.");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = async (id) => {
    setError(null);
    setSuccessMessage(null);
    try {
      const data = await cancelPickupRequest(id);
      if (data.pickupRequest) {
        setRequests(requests.map((r) => (r._id === id ? data.pickupRequest : r)));
        setSuccessMessage("Pickup request cancelled.");
        if (selectedId === id) setSelectedId(null);
      } else {
        setError(data.message || "Failed to cancel request.");
      }
    } catch {
      setError("Failed to cancel request.");
    }
  };

  const handleSubmitReview = async (id) => {
    if (reviewForm.confirmed === null) {
      setReviewError("Please confirm whether your garbage was collected.");
      return;
    }
    setReviewSubmitting(true);
    setReviewError(null);
    try {
      const data = await submitPickupReview(id, reviewForm);
      if (data.pickupRequest) {
        setRequests(requests.map((r) => (r._id === id ? data.pickupRequest : r)));
        setReviewForm({ confirmed: null, rating: 0, comment: "" });
      } else {
        setReviewError(data.message || "Failed to submit review.");
      }
    } catch {
      setReviewError("Failed to submit review.");
    } finally {
      setReviewSubmitting(false);
    }
  };

  const selectedReq = requests.find((r) => r._id === selectedId);

  useEffect(() => {
    if (!selectedReq) { setResolvedLocation(null); return; }
    const loc = selectedReq.location;
    if (loc?.lat && loc?.lng) { setResolvedLocation(loc); return; }
    // fallback: geocode the pickup address
    setResolvedLocation(null);
    geocodeAddress(selectedReq.pickupAddress).then((coords) => {
      if (coords) setResolvedLocation(coords);
    });
  }, [selectedId]);

  if (loading) {
    return (
      <div className="pr-page" style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "60vh" }}>
        <p style={{ color: "#9ca3af", fontSize: "14px" }}>Loading pickup requests...</p>
      </div>
    );
  }

  return (
    <div className="pr-page">

      {/* Edit Modal */}
      {editingId && (
        <div className="pr-modal-overlay" onClick={() => setEditingId(null)}>
          <div className="pr-modal" onClick={(e) => e.stopPropagation()}>
            <div className="pr-modal-header">
              <div className="pr-modal-title">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#1F6F4A" strokeWidth="2">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                </svg>
                Edit Request
              </div>
              <button className="pr-modal-close" onClick={() => setEditingId(null)} aria-label="Close">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>

            <div className="pr-modal-body">
              <div className="pr-edit-grid">
                <div className="pr-edit-field">
                  <label className="pr-edit-label">Waste Type</label>
                  <select name="wasteType" className="pr-edit-select" value={editForm.wasteType} onChange={handleEditChange}>
                    {WASTE_TYPES.map((t) => (
                      <option key={t} value={t} style={{ textTransform: "capitalize" }}>{t}</option>
                    ))}
                  </select>
                </div>

                <div className="pr-edit-field">
                  <label className="pr-edit-label">Pickup Mode</label>
                  <select name="pickupMode" className="pr-edit-select" value={editForm.pickupMode} onChange={handleEditChange}>
                    {PICKUP_MODES.map((m) => (
                      <option key={m} value={m} style={{ textTransform: "capitalize" }}>{m}</option>
                    ))}
                  </select>
                </div>

                {editForm.pickupMode === "dropoff" && (
                  <div className="pr-edit-field full">
                    <label className="pr-edit-label">Drop-off Area</label>
                    <select name="dropOffArea" className="pr-edit-select" value={editForm.dropOffArea} onChange={handleEditChange}>
                      <option value="">Select a drop-off area</option>
                      {dropOffAreas.map((area) => (
                        <option key={area._id} value={area._id}>
                          {area.name} — {area.address}, {area.barangay}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="pr-edit-field">
                  <label className="pr-edit-label">Preferred Date</label>
                  <input type="date" name="preferredPickupDate" className="pr-edit-input" value={editForm.preferredPickupDate} onChange={handleEditChange} />
                </div>

                <div className="pr-edit-field">
                  <label className="pr-edit-label">Preferred Time</label>
                  <input type="time" name="preferredPickupTime" className="pr-edit-input" value={editForm.preferredPickupTime} onChange={handleEditChange} />
                </div>

                <div className="pr-edit-field full">
                  <label className="pr-edit-label">Notes</label>
                  <textarea name="notes" className="pr-edit-textarea" value={editForm.notes} onChange={handleEditChange} />
                </div>
              </div>

              {error && <div className="pr-error" style={{ marginBottom: 12 }}>{error}</div>}

              <div className="pr-edit-actions">
                <button className="pr-save-btn" onClick={() => handleEditSave(editingId)} disabled={saving}>
                  {saving ? "Saving..." : "Save Changes"}
                </button>
                <button className="pr-discard-btn" onClick={() => setEditingId(null)} disabled={saving}>
                  Discard
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Confirm Modal */}
      {cancelTargetId && (
        <div className="pr-modal-overlay" onClick={() => setCancelTargetId(null)}>
          <div className="pr-modal" style={{ maxWidth: 380 }} onClick={(e) => e.stopPropagation()}>
            <div className="pr-modal-header">
              <div className="pr-modal-title">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2">
                  <circle cx="12" cy="12" r="10"/>
                  <line x1="12" y1="8" x2="12" y2="12"/>
                  <line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
                Cancel Request
              </div>
              <button className="pr-modal-close" onClick={() => setCancelTargetId(null)}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>
            <div className="pr-modal-body">
              <p style={{ fontSize: 13, color: "#374151", margin: "0 0 20px", lineHeight: 1.6 }}>
                Are you sure you want to cancel this pickup request? This action cannot be undone.
              </p>
              <div className="pr-edit-actions">
                <button
                  className="pr-cancel-confirm-btn"
                  onClick={() => { handleCancel(cancelTargetId); setCancelTargetId(null); }}
                >
                  Yes, Cancel Request
                </button>
                <button className="pr-discard-btn" onClick={() => setCancelTargetId(null)}>
                  Go Back
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {lightboxUrl && (
        <div className="pr-lightbox" onClick={() => setLightboxUrl(null)}>
          <button className="pr-lightbox-close" onClick={() => setLightboxUrl(null)} aria-label="Close">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
          <img
            src={lightboxUrl}
            alt="Proof of pickup"
            className="pr-lightbox-img"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}

      {/* Hero */}
      <div className="pr-hero">
        <div className="pr-hero-inner">
          <div className="pr-hero-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
              <line x1="16" y1="13" x2="8" y2="13"/>
              <line x1="16" y1="17" x2="8" y2="17"/>
            </svg>
          </div>
          <div>
            <div className="pr-hero-title">My Pickup Requests</div>
            <div className="pr-hero-sub">Track and manage all your garbage pickup requests</div>
          </div>
          <div className="pr-hero-count">{requests.length} request{requests.length !== 1 ? "s" : ""}</div>
        </div>
        <button className="pr-new-btn" onClick={() => navigate("/resident/new-pickup-request")}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="12" y1="5" x2="12" y2="19"/>
            <line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          New Request
        </button>
      </div>

      {successMessage && (
        <div className="pr-success">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
          {successMessage}
        </div>
      )}
      {error && <div className="pr-error">{error}</div>}

      {/* Empty state */}
      {requests.length === 0 ? (
        <div className="pr-card">
          <div className="pr-empty">
            <div className="pr-empty-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1F6F4A" strokeWidth="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
                <line x1="16" y1="13" x2="8" y2="13"/>
                <line x1="16" y1="17" x2="8" y2="17"/>
              </svg>
            </div>
            <div className="pr-empty-title">No pickup requests yet</div>
            <div className="pr-empty-sub">Create your first request and we'll schedule a pickup for you.</div>
            <button className="pr-empty-btn" onClick={() => navigate("/resident/new-pickup-request")}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="12" y1="5" x2="12" y2="19"/>
                <line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
              New Pickup Request
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Table */}
          <div className="pr-card">
            <div className="pr-table-wrap">
              <table className="pr-table">
                <thead>
                  <tr>
                    <th>Waste Type</th>
                    <th>Mode</th>
                    <th>Address</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.map((req) => (
                    <tr
                      key={req._id}
                      className={selectedId === req._id ? "pr-row-selected" : ""}
                      onClick={() => handleRowClick(req._id)}
                    >
                      <td className="pr-td-cap">{req.wasteType}</td>
                      <td className="pr-td-cap pr-td-muted">{req.pickupMode}</td>
                      <td className="pr-td-address">{req.pickupAddress || "—"}</td>
                      <td>
                        <span className={statusBadge(req.status)}>● {statusLabel(req.status)}</span>
                      </td>
                      <td className="pr-td-muted">{fmt(req.preferredPickupDate)}</td>
                      <td className="pr-td-muted">{req.preferredPickupTime || "—"}</td>
                      <td onClick={(e) => e.stopPropagation()} style={{ whiteSpace: "nowrap" }}>
                        {req.status === "pending" && (
                          <>
                            <button className="pr-action-edit" onClick={() => handleEditStart(req)}>Edit</button>
                            <button className="pr-action-cancel" onClick={() => setCancelTargetId(req._id)}>Cancel</button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Detail / Edit panel */}
          {selectedReq && (
            <div className="pr-detail">

              {/* LEFT: info */}
              <div className="pr-detail-left">
                    <div className="pr-detail-title">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#1F6F4A" strokeWidth="2">
                        <circle cx="12" cy="12" r="10"/>
                        <line x1="12" y1="8" x2="12" y2="12"/>
                        <line x1="12" y1="16" x2="12.01" y2="16"/>
                      </svg>
                      Request Details
                    </div>

                    <div className="pr-detail-rows">
                      <div className="pr-detail-row">
                        <span className="pr-detail-key">Status</span>
                        <span className={statusBadge(selectedReq.status)}>● {statusLabel(selectedReq.status)}</span>
                      </div>
                      <div className="pr-detail-row">
                        <span className="pr-detail-key">Waste Type</span>
                        <span className="pr-detail-val" style={{ textTransform: "capitalize" }}>{selectedReq.wasteType}</span>
                      </div>
                      <div className="pr-detail-row">
                        <span className="pr-detail-key">Pickup Mode</span>
                        <span className="pr-detail-val" style={{ textTransform: "capitalize" }}>{selectedReq.pickupMode}</span>
                      </div>
                      <div className="pr-detail-row">
                        <span className="pr-detail-key">Address</span>
                        <span className="pr-detail-val">{selectedReq.pickupAddress || "—"}</span>
                      </div>
                      <div className="pr-detail-row">
                        <span className="pr-detail-key">Preferred Date</span>
                        <span className="pr-detail-val">{fmt(selectedReq.preferredPickupDate)}</span>
                      </div>
                      <div className="pr-detail-row">
                        <span className="pr-detail-key">Preferred Time</span>
                        <span className="pr-detail-val">{selectedReq.preferredPickupTime || "—"}</span>
                      </div>
                      {selectedReq.notes && (
                        <div className="pr-detail-row">
                          <span className="pr-detail-key">Notes</span>
                          <span className="pr-detail-val">{selectedReq.notes}</span>
                        </div>
                      )}
                      {selectedReq.completedAt && (
                        <div className="pr-detail-row">
                          <span className="pr-detail-key">Completed</span>
                          <span className="pr-detail-val">{fmt(selectedReq.completedAt)}</span>
                        </div>
                      )}
                    </div>

                    {selectedReq.proofOfPickup?.url && (
                      <div className="pr-proof-wrap">
                        <div className="pr-proof-label">
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#1F6F4A" strokeWidth="2">
                            <rect x="3" y="3" width="18" height="18" rx="2"/>
                            <circle cx="8.5" cy="8.5" r="1.5"/>
                            <polyline points="21 15 16 10 5 21"/>
                          </svg>
                          Proof of Pickup
                        </div>
                        <img
                          src={selectedReq.proofOfPickup.url}
                          alt="Proof of pickup"
                          className="pr-proof-img"
                          onClick={() => setLightboxUrl(selectedReq.proofOfPickup.url)}
                        />
                      </div>
                    )}

                    {selectedReq.status === "pending" && (
                      <div className="pr-edit-actions" style={{ marginTop: 20 }}>
                        <button className="pr-save-btn" onClick={() => handleEditStart(selectedReq)}>Edit Request</button>
                        <button className="pr-discard-btn" onClick={() => setCancelTargetId(selectedReq._id)}>Cancel Request</button>
                      </div>
                    )}

                    {/* Review section — completed pickups only */}
                    {selectedReq.status === "completed" && (
                      selectedReq.review?.reviewedAt ? (
                        <div className="pr-review-submitted">
                          <div className="pr-review-submitted-title">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#1F6F4A" strokeWidth="2.5">
                              <polyline points="20 6 9 17 4 12"/>
                            </svg>
                            Your Review
                          </div>
                          <div className={`pr-review-confirm-badge ${selectedReq.review.confirmed ? "pr-review-confirm-yes" : "pr-review-confirm-no"}`}>
                            {selectedReq.review.confirmed ? "Garbage was collected" : "Garbage was NOT collected"}
                          </div>
                          {selectedReq.review.rating > 0 && (
                            <div className="pr-review-stars-display">
                              {[1,2,3,4,5].map((s) => (
                                <svg key={s} width="16" height="16" viewBox="0 0 24 24" fill={s <= selectedReq.review.rating ? "#f59e0b" : "none"} stroke="#f59e0b" strokeWidth="2">
                                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                                </svg>
                              ))}
                            </div>
                          )}
                          {selectedReq.review.comment && (
                            <p className="pr-review-comment-display">"{selectedReq.review.comment}"</p>
                          )}
                          <p className="pr-review-date">Reviewed on {fmt(selectedReq.review.reviewedAt)}</p>
                        </div>
                      ) : (
                        <div className="pr-review-form">
                          <div className="pr-review-title">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#1F6F4A" strokeWidth="2">
                              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                            </svg>
                            Rate Your Pickup
                          </div>

                          <p className="pr-review-question">Was your garbage collected?</p>
                          <div className="pr-review-confirm-btns">
                            <button
                              className={`pr-review-yes${reviewForm.confirmed === true ? " pr-review-yes-active" : ""}`}
                              onClick={() => setReviewForm((f) => ({ ...f, confirmed: true }))}
                            >
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                <polyline points="20 6 9 17 4 12"/>
                              </svg>
                              Yes, it was
                            </button>
                            <button
                              className={`pr-review-no${reviewForm.confirmed === false ? " pr-review-no-active" : ""}`}
                              onClick={() => setReviewForm((f) => ({ ...f, confirmed: false }))}
                            >
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                <line x1="18" y1="6" x2="6" y2="18"/>
                                <line x1="6" y1="6" x2="18" y2="18"/>
                              </svg>
                              No, it wasn't
                            </button>
                          </div>

                          <p className="pr-review-question">Rate your experience</p>
                          <div className="pr-review-stars">
                            {[1,2,3,4,5].map((s) => (
                              <button key={s} className="pr-review-star-btn" onClick={() => setReviewForm((f) => ({ ...f, rating: s }))}>
                                <svg width="22" height="22" viewBox="0 0 24 24" fill={s <= reviewForm.rating ? "#f59e0b" : "none"} stroke="#f59e0b" strokeWidth="2">
                                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                                </svg>
                              </button>
                            ))}
                          </div>

                          <textarea
                            className="pr-review-textarea"
                            placeholder="Leave a comment (optional)..."
                            value={reviewForm.comment}
                            onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))}
                            rows={3}
                          />

                          {reviewError && <div className="pr-review-error">{reviewError}</div>}

                          <button
                            className="pr-review-submit-btn"
                            onClick={() => handleSubmitReview(selectedReq._id)}
                            disabled={reviewSubmitting}
                          >
                            {reviewSubmitting ? "Submitting..." : "Submit Review"}
                          </button>
                        </div>
                      )
                    )}
              </div>

              {/* RIGHT: map */}
              <div className="pr-detail-right">
                <div className="pr-detail-map-label">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#1F6F4A" strokeWidth="2.5">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                    <circle cx="12" cy="10" r="3"/>
                  </svg>
                  Pickup Location
                </div>
                {resolvedLocation ? (
                  <div className="pr-detail-map-box">
                    <PickupMap position={resolvedLocation} />
                  </div>
                ) : (
                  <div className="pr-detail-map-empty">Could not resolve location for this request.</div>
                )}
              </div>

            </div>
          )}
        </>
      )}
    </div>
  );
};

export default PickupRequests;
