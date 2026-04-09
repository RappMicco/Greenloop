import { useState } from "react";
import { startPickupRequest } from "../../api/collectorApi.js";
import { useContext } from "react";
import { CollectorContext } from "../../contexts/collectorContext.js";
import "./StartRequest.css";

export const StartRequest = () => {
  const { pickupId, setConfirmStart, refreshAssigned, setRefreshStats } =
    useContext(CollectorContext);

  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  const handleStart = async () => {
    setError(null);
    setSuccessMsg(null);
    setBusy(true);
    try {
      const result = await startPickupRequest(pickupId);
      setSuccessMsg(result.message);
      await refreshAssigned();
      setRefreshStats((prev) => !prev);
      setTimeout(() => setConfirmStart(false), 800);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleOnClose = () => {
    setConfirmStart(false);
  };

  return (
    <div className="srm-overlay">
      <div className="srm-dialog">
        <div className="srm-icon-wrap">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polygon points="5 3 19 12 5 21 5 3"/>
          </svg>
        </div>

        <h2 className="srm-title">Start Pickup?</h2>
        <p className="srm-desc">
          You are about to mark this pickup as en route. This action will notify the resident.
        </p>

        {error && <div className="srm-error">{error}</div>}
        {successMsg && <div className="srm-success">{successMsg}</div>}

        <div className="srm-actions">
          <button className="srm-btn-cancel" onClick={handleOnClose} disabled={busy}>
            Cancel
          </button>
          <button className="srm-btn-start" onClick={handleStart} disabled={busy}>
            {busy ? "Starting..." : "Start"}
          </button>
        </div>
      </div>
    </div>
  );
};
