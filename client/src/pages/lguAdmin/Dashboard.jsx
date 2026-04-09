import { useEffect, useState } from "react";
import SummaryCard from "../../components/admin/SummaryCard";
import { getDashboardSummary } from "../../services/admin/analyticsService.js";
import { useAuth } from "../../contexts/authContext";
import { socket } from "../../lib/socket.js";

import "./Dashboard.css";

/* ── Inline SVG icons ─────────────────────────────── */
const IcoInbox = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/>
    <path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>
  </svg>
);
const IcoClock = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/>
    <polyline points="12 6 12 12 16 14"/>
  </svg>
);
const IcoLayers = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="12 2 2 7 12 12 22 7 12 2"/>
    <polyline points="2 17 12 22 22 17"/>
    <polyline points="2 12 12 17 22 12"/>
  </svg>
);
const IcoAlert = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
    <line x1="12" y1="9" x2="12" y2="13"/>
    <line x1="12" y1="17" x2="12.01" y2="17"/>
  </svg>
);
const IcoUserX = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
    <circle cx="8.5" cy="7" r="4"/>
    <line x1="18" y1="8" x2="23" y2="13"/>
    <line x1="23" y1="8" x2="18" y2="13"/>
  </svg>
);
const IcoUserCheck = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
    <circle cx="8.5" cy="7" r="4"/>
    <polyline points="17 11 19 13 23 9"/>
  </svg>
);
const IcoTruck = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="1" y="3" width="15" height="13" rx="1"/>
    <polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/>
    <circle cx="5.5" cy="18.5" r="2.5"/>
    <circle cx="18.5" cy="18.5" r="2.5"/>
  </svg>
);
const IcoUsers = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
    <circle cx="9" cy="7" r="4"/>
    <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
    <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
  </svg>
);
const IcoNav = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="3 11 22 2 13 21 11 13 3 11"/>
  </svg>
);
const IcoTool = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>
  </svg>
);

const SectionHeader = ({ label }) => (
  <div className="db-section-header">
    <div className="db-section-dot" />
    <span className="db-section-title">{label}</span>
    <div className="db-section-line" />
  </div>
);

const DashboardPage = () => {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchDashboardSummary = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await getDashboardSummary();
      setSummary(response.data || {});
    } catch (err) {
      setError(err.message || "Failed to load dashboard summary");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDashboardSummary(); }, []);

  useEffect(() => {
    const onUpdate = () => fetchDashboardSummary();
    socket.on("pickup:new", onUpdate);
    socket.on("pickup:updated", onUpdate);
    return () => {
      socket.off("pickup:new", onUpdate);
      socket.off("pickup:updated", onUpdate);
    };
  }, []);

  const totalRequestsToday     = summary?.totalRequestsToday ?? 0;
  const scheduledPickupsToday  = summary?.scheduledPickupsToday ?? 0;
  const openRequests           = summary?.openRequests ?? 0;
  const overdueRequests        = summary?.overdueRequests ?? 0;
  const unassignedRequests     = summary?.unassignedRequests ?? 0;
  const assignedRequests       = summary?.assignedRequests ?? 0;
  const enRouteRequests        = summary?.enRouteRequests ?? 0;
  const activeCollectors       = summary?.activeCollectors ?? 0;
  const availableCollectors    = summary?.availableCollectors ?? 0;
  const availableTrucks        = summary?.availableTrucks ?? 0;
  const inUseTrucks            = summary?.inUseTrucks ?? 0;
  const maintenanceTrucks      = summary?.maintenanceTrucks ?? 0;

  const v = {
    totalRequestsToday:    totalRequestsToday > 0    ? "info"    : "default",
    scheduledPickupsToday: scheduledPickupsToday > 0 ? "info"    : "default",
    openRequests:          openRequests > 0          ? "warning" : "success",
    overdueRequests:       overdueRequests > 0       ? "danger"  : "success",
    unassignedRequests:    unassignedRequests > 0    ? "warning" : "success",
    assignedRequests:      assignedRequests > 0      ? "info"    : "default",
    enRouteRequests:       enRouteRequests > 0       ? "info"    : "default",
    activeCollectors:      activeCollectors > 0      ? "success" : "danger",
    availableCollectors:   availableCollectors > 0   ? "success" : "danger",
    availableTrucks:       availableTrucks > 0       ? "success" : "danger",
    inUseTrucks:           inUseTrucks > 0           ? "info"    : "default",
    maintenanceTrucks:     maintenanceTrucks > 0     ? "warning" : "success",
  };

  return (
    <div className="db-page">

      {/* Hero header */}
      <div className="db-header">
        <div className="db-header-content">
          <p className="db-kicker">Admin Dashboard</p>
          <h2 className="db-title">Welcome back, {user?.firstName || "Admin"}</h2>
          <p className="db-subtitle">Actionable overview for today and current operational status.</p>
        </div>
        <div className="db-header-action">
          <button onClick={fetchDashboardSummary} disabled={loading} className="db-btn">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="23 4 23 10 17 10"/>
              <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
            </svg>
            {loading ? "Refreshing…" : "Refresh"}
          </button>
        </div>
      </div>

      {error && <div className="db-error">{error}</div>}

      {loading ? (
        <div className="db-grid">
          {Array.from({ length: 12 }).map((_, i) => <div key={i} className="db-skeleton" />)}
        </div>
      ) : (
        <>
          {/* Today's overview */}
          <div className="db-section">
            <SectionHeader label="Today's Overview" />
            <div className="db-grid">
              <SummaryCard title="Today's Requests"         value={totalRequestsToday}    variant={v.totalRequestsToday}    icon={<IcoInbox />} />
              <SummaryCard title="Scheduled Pickups Today"  value={scheduledPickupsToday} variant={v.scheduledPickupsToday} icon={<IcoClock />} />
              <SummaryCard title="Open Requests"            value={openRequests}           variant={v.openRequests}          icon={<IcoLayers />} />
              <SummaryCard title="Overdue Requests"         value={overdueRequests}        variant={v.overdueRequests}       icon={<IcoAlert />} />
            </div>
          </div>

          {/* Request flow */}
          <div className="db-section">
            <SectionHeader label="Request Flow" />
            <div className="db-grid">
              <SummaryCard title="Unassigned Requests" value={unassignedRequests} variant={v.unassignedRequests} icon={<IcoUserX />} />
              <SummaryCard title="Assigned Requests"   value={assignedRequests}   variant={v.assignedRequests}   icon={<IcoUserCheck />} />
              <SummaryCard title="En Route"            value={enRouteRequests}    variant={v.enRouteRequests}    icon={<IcoNav />} />
              <SummaryCard title="Active Collectors"   value={activeCollectors}   variant={v.activeCollectors}   icon={<IcoUsers />} />
            </div>
          </div>

          {/* Resource availability */}
          <div className="db-section">
            <SectionHeader label="Resource Availability" />
            <div className="db-grid">
              <SummaryCard title="Available Collectors" value={availableCollectors} variant={v.availableCollectors} icon={<IcoUsers />} />
              <SummaryCard title="Available Trucks"     value={availableTrucks}     variant={v.availableTrucks}     icon={<IcoTruck />} />
              <SummaryCard title="In-Use Trucks"        value={inUseTrucks}         variant={v.inUseTrucks}         icon={<IcoTruck />} />
              <SummaryCard title="Maintenance Trucks"   value={maintenanceTrucks}   variant={v.maintenanceTrucks}   icon={<IcoTool />} />
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default DashboardPage;
