import { useState, useContext } from "react";
import { CollectorContext } from "../../contexts/collectorContext.js";
import { Loading } from "./Loading.jsx";
import { completePickupRequest } from "../../api/collectorApi.js";
import "./CaptureProofModal.css";

export const CaptureProofModal = () => {
  const {
    proofPreview,
    selectedPickup,
    setSelectedPickup,
    image,
    setImage,
    setProofPreview,
    pickupId,
    loading,
    setLoading,
  } = useContext(CollectorContext);

  const [error, setError] = useState(null);

  if (!selectedPickup) return null;

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    const allowedTypes = ["image/jpeg", "image/png", "image/jpg"];
    setError(null);

    if (!allowedTypes.includes(file.type)) {
      setError("Only JPG and PNG images are allowed");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Max file size is 5MB");
      return;
    }

    if (file) {
      setProofPreview(URL.createObjectURL(file));
      setImage(file);
    }
  };

  const handleComplete = async () => {
    setError(null);
    if (!image) {
      setError("Please upload proof first!");
      return;
    }
    try {
      setLoading(true);
      const result = await completePickupRequest(pickupId, image);
      setImage("");
      setProofPreview(null);
      setSelectedPickup(false);
      // result.message is consumed silently; UI closes on success
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRetake = () => {
    setImage(null);
    setProofPreview("");
    setError(null);
  };

  const handleClose = () => {
    setSelectedPickup(false);
    setImage(null);
    setProofPreview("");
    setError(null);
  };

  return (
    <div className="cpm-overlay">
      {loading && <Loading />}
      <div className="cpm-modal">
        {/* Header */}
        <div className="cpm-header">
          <div className="cpm-header-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
              <circle cx="12" cy="13" r="4"/>
            </svg>
          </div>
          <h3 className="cpm-title">Complete Pickup</h3>
        </div>

        {/* Upload Area */}
        <label className={`cpm-upload ${proofPreview ? "cpm-upload-filled" : ""}`}>
          <input
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFileChange}
            className="cpm-file-input"
          />
          {!proofPreview ? (
            <div className="cpm-upload-empty">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
                <circle cx="12" cy="13" r="4"/>
              </svg>
              <span className="cpm-upload-primary">Capture or Upload Proof</span>
              <span className="cpm-upload-secondary">Tap here to choose an image</span>
            </div>
          ) : (
            <img
              src={proofPreview}
              alt="Proof preview"
              className="cpm-preview-img"
            />
          )}
        </label>

        {proofPreview && (
          <button className="cpm-retake-btn" onClick={handleRetake}>
            Retake image
          </button>
        )}

        {error && <div className="cpm-error">{error}</div>}

        {/* Footer */}
        <div className="cpm-footer">
          <button className="cpm-btn-cancel" onClick={handleClose} disabled={loading}>
            Cancel
          </button>
          <button className="cpm-btn-complete" onClick={handleComplete} disabled={loading}>
            {loading ? "Uploading..." : "Complete"}
          </button>
        </div>
      </div>
    </div>
  );
};
