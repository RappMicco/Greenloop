import { useContext, useEffect, useState } from 'react';
import { CollectorContext } from "../../contexts/collectorContext.js";
import { getAssignedPickupRequest, openPickupRequest } from '../../api/collectorApi.js';
import { fetchStats } from '../../api/collectorApi.js';
import { ViewRequest } from '../../components/collector/ViewRequest.jsx';
import { Loading } from '../../components/collector/Loading.jsx';
import { StartRequest } from '../../components/collector/StartRequest.jsx';
import { TableHeader } from '../../components/collector/TableHeader.jsx';
import { PickupRequestCard } from '../../components/collector/PickupRequestCard.jsx';
import { socket } from '../../lib/socket.js';
import "./CollectorDashboard.css";

export const CollectorDashboard = () => {
  const {
    stateCollector,
    dispatchCollector,
    setViewRequest,
    viewRequest,
    activeTab,
    view,
    setView,
    loading,
    setLoading,
    setPosition,
    confirmStart,
    setConfirmStart,
    setPickupId,
    setRefreshAssigned,
    refreshStats,
  } = useContext(CollectorContext);

  const [error, setError] = useState(null);

  const assignedPickupRequest = async () => {
    setLoading(true);
    try {
      const assignedPickup = await getAssignedPickupRequest();
      dispatchCollector({ type: "LOADASSIGNEDPICKUPREQUEST", payload: assignedPickup });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getStats = async () => {
    try {
      const stats = await fetchStats();
      dispatchCollector({ type: "LOAD_STATS", payload: stats });
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRequestStart = (id) => {
    setConfirmStart(true);
    setPickupId(id);
  };

  const handleView = async (id) => {
    try {
      setView(true);
      const viewReq = await openPickupRequest(id);
      setViewRequest(viewReq);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    const data = viewRequest.data;
    if (!data?._id) return; // skip initial empty state
    setPosition(null);
    if (data.pickupMode === "dropoff") {
      const loc = data.dropOfflocation;
      if (loc?.lat && loc?.lng) setPosition([loc.lat, loc.lng]);
    } else {
      const loc = data.residentLocation;
      if (loc?.lat && loc?.lng) setPosition([loc.lat, loc.lng]);
    }
  }, [viewRequest.data]);

  const today = new Date().toDateString();
  const assignedData = stateCollector.assigned?.data || [];
  const displayData = assignedData.filter((item) => item.status === "assigned");

  useEffect(() => {
    assignedPickupRequest();
    setRefreshAssigned(() => assignedPickupRequest);
  }, []);

  useEffect(() => {
    getStats();
  }, [refreshStats]);

  useEffect(() => {
    const onUpdate = () => { assignedPickupRequest(); getStats(); };
    socket.on("pickup:assigned", onUpdate);
    socket.on("pickup:updated", onUpdate);
    return () => {
      socket.off("pickup:assigned", onUpdate);
      socket.off("pickup:updated", onUpdate);
    };
  }, []);

  const stats = stateCollector.stats?.data || {};

  const getStatusClass = (status) => {
    if (status === "assigned") return "cdb-badge cdb-badge-yellow";
    if (status === "en_route") return "cdb-badge cdb-badge-blue";
    if (status === "completed") return "cdb-badge cdb-badge-green";
    return "cdb-badge cdb-badge-red";
  };

  return (
    <>
      {loading && <Loading />}
      {view && <ViewRequest />}
      {confirmStart && <StartRequest />}

      {/* Hero Banner */}
      <div className="cdb-hero">
        <div className="cdb-hero-inner">
          <div className="cdb-hero-icon">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="7" height="7" rx="1"/>
              <rect x="14" y="3" width="7" height="7" rx="1"/>
              <rect x="3" y="14" width="7" height="7" rx="1"/>
              <rect x="14" y="14" width="7" height="7" rx="1"/>
            </svg>
          </div>
          <div className="cdb-hero-text">
            <h1 className="cdb-hero-title">Dashboard</h1>
            <p className="cdb-hero-sub">Manage your assigned pickup requests</p>
          </div>
        </div>
        <div className="cdb-hero-chips">
          <div className="cdb-chip cdb-chip-yellow">
            <span className="cdb-chip-label">Assigned</span>
            <span className="cdb-chip-val">{stats.assigned ?? 0}</span>
          </div>
          <div className="cdb-chip cdb-chip-blue">
            <span className="cdb-chip-label">En Route</span>
            <span className="cdb-chip-val">{stats.en_route ?? 0}</span>
          </div>
          <div className="cdb-chip cdb-chip-green">
            <span className="cdb-chip-label">Completed</span>
            <span className="cdb-chip-val">{stats.completed ?? 0}</span>
          </div>
          <div className="cdb-chip cdb-chip-gray">
            <span className="cdb-chip-label">Total</span>
            <span className="cdb-chip-val">{stats.total ?? 0}</span>
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="cdb-content">
        <TableHeader />

        {error && (
          <div className="cdb-error">{error}</div>
        )}

        {/* Desktop Table */}
        <div className="cdb-table-card">
          <table className="cdb-table">
            <thead>
              <tr className="cdb-thead-row">
                <th className="cdb-th">Name</th>
                <th className="cdb-th">Address</th>
                <th className="cdb-th">Waste</th>
                <th className="cdb-th">Mode</th>
                <th className="cdb-th">Schedule</th>
                <th className="cdb-th">Status</th>
                <th className="cdb-th cdb-th-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {displayData.length === 0 ? (
                <tr>
                  <td colSpan="7" className="cdb-empty">No data found</td>
                </tr>
              ) : (
                displayData.map((item) => (
                  <tr key={item._id} className="cdb-tbody-row">
                    <td className="cdb-td cdb-td-name">{item.fullName}</td>
                    <td className="cdb-td">
                      {item.pickupMode === "dropoff" ? item.dropOffArea : item.pickupAddress}
                    </td>
                    <td className="cdb-td cdb-capitalize">{item.wasteType}</td>
                    <td className="cdb-td cdb-capitalize">{item.pickupMode}</td>
                    <td className="cdb-td">
                      <div className="cdb-date-cell">
                        {new Date(item.preferredPickupDate).toLocaleDateString()}
                        {new Date(item.preferredPickupDate).toDateString() === today && (
                          <span className="cdb-today-chip">Today</span>
                        )}
                      </div>
                    </td>
                    <td className="cdb-td">
                      <span className={getStatusClass(item.status)}>
                        {item.status}
                      </span>
                    </td>
                    <td className="cdb-td cdb-td-actions">
                      <div className="cdb-action-row">
                        <button
                          className="cdb-btn-view"
                          onClick={() => handleView(item._id)}
                        >
                          View
                        </button>
                        {item.status === "assigned" && (
                          <button
                            className="cdb-btn-start"
                            onClick={() => handleRequestStart(item._id)}
                          >
                            Start
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <PickupRequestCard />
      </div>
    </>
  );
};
