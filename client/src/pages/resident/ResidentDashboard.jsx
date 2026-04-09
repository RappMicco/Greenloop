import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { MapContainer, TileLayer, Marker, Popup, ZoomControl, useMap } from "react-leaflet";
import L from "leaflet";
import { getResidentProfile, getPickupRequestSummary, getPickupRequests } from "../../api/residentApi";
import { socket } from "../../lib/socket.js";
import "./ResidentDashboard.css";

//Payment imports
// =====================================================
import PaymentButton from "../../components/resident/PaymentButton";
import PaymentModal from "../../components/resident/PaymentModal";
import { createPaymentLink, getMyPaymentStatus, simulatePaymentSuccess } from "../../services/paymentServices.js";
// =====================================================

const geocodeCache = {};
// Module-level cache — survives page navigations within the same session
let dashboardCache = null;

const geocodeAddress = async (address) => {
  if (geocodeCache[address]) return geocodeCache[address];
  try {
    const res = await fetch(
      `${import.meta.env.VITE_API_URL}/geocode?address=${encodeURIComponent(address)}`
    );
    const data = await res.json();
    if (data) {
      geocodeCache[address] = data;
      return data;
    }
  } catch {}
  return null;
};

const fmtDistance = (m) =>
  m < 1000 ? `${Math.round(m)} m` : `${(m / 1000).toFixed(1)} km`;

const fmtDuration = (s) => {
  const mins = Math.round(s / 60);
  if (mins < 60) return `${mins} min`;
  return `${Math.floor(mins / 60)}h ${mins % 60}m`;
};

const statusBadgeClass = (status) => {
  switch (status) {
    case "completed": return "rd-badge rd-badge-blue";
    case "pending":   return "rd-badge rd-badge-yellow";
    case "en_route":  return "rd-badge rd-badge-green";
    case "cancelled": return "rd-badge rd-badge-red";
    case "assigned":  return "rd-badge rd-badge-blue";
    default:          return "rd-badge rd-badge-gray";
  }
};

const statusLabel = (status) => {
  switch (status) {
    case "en_route": return "En Route";
    default: return status.charAt(0).toUpperCase() + status.slice(1);
  }
};

const FitBounds = ({ home, collector }) => {
  const map = useMap();
  useEffect(() => {
    if (!collector) return;
    map.fitBounds(
      [[home.lat, home.lng], [collector.lat, collector.lng]],
      { padding: [48, 48], maxZoom: 16 }
    );
  }, [collector?.lat, collector?.lng]);
  return null;
};

const DashboardMap = ({ center, name, address, collectorPos }) => {
  const homeIcon = L.divIcon({
    className: "",
    html: `<div style="width:40px;height:40px;border-radius:50%;background:#15803d;border:3px solid #fff;box-shadow:0 4px 16px rgba(0,0,0,0.45);display:flex;align-items:center;justify-content:center;font-size:17px;">🏠</div>`,
    iconSize: [40, 40],
    iconAnchor: [20, 20],
    popupAnchor: [0, -26],
  });

  const collectorIcon = L.divIcon({
    className: "",
    html: `<div style="width:38px;height:38px;border-radius:50%;background:#1d4ed8;border:3px solid #fff;box-shadow:0 4px 16px rgba(29,78,216,0.5);display:flex;align-items:center;justify-content:center;font-size:17px;">🚛</div>`,
    iconSize: [38, 38],
    iconAnchor: [19, 19],
    popupAnchor: [0, -24],
  });

  return (
    <MapContainer
      center={[center.lat, center.lng]}
      zoom={16}
      style={{ width: "100%", height: "100%" }}
      zoomControl={false}
      attributionControl={false}
    >
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        subdomains="abcd"
        maxZoom={19}
      />
      <ZoomControl position="bottomright" />
      <FitBounds home={center} collector={collectorPos} />
      <Marker position={[center.lat, center.lng]} icon={homeIcon}>
        <Popup>
          <div style={{ fontFamily: "'Poppins', sans-serif", padding: "6px 2px", minWidth: "168px" }}>
            <div style={{ fontWeight: 800, fontSize: "13px", color: "#1a1a1a" }}>{name}</div>
            <div style={{ fontSize: "11px", color: "#9ca3af", marginTop: "2px" }}>{address}</div>
          </div>
        </Popup>
      </Marker>
      {collectorPos && (
        <Marker position={[collectorPos.lat, collectorPos.lng]} icon={collectorIcon}>
          <Popup>
            <div style={{ fontFamily: "'Poppins', sans-serif", padding: "6px 2px", minWidth: "140px" }}>
              <div style={{ fontWeight: 700, fontSize: "13px", color: "#1a1a1a" }}>Collector</div>
              <div style={{ fontSize: "11px", color: "#3b82f6", marginTop: "2px" }}>● Live tracking</div>
            </div>
          </Popup>
        </Marker>
      )}
    </MapContainer>
  );
};

const ResidentDashboard = () => {
  // =====================================================
  // ADDED: payment modal + loading state
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isCreatingPayment, setIsCreatingPayment] = useState(false);
  // ADDED: payment status state
  const [paymentStatus, setPaymentStatus] = useState(null);
  const [billingMonth, setBillingMonth] = useState(null);
  const [paymentAmount, setPaymentAmount] = useState(100);
  // ADDED: payment paid date state
  const [paymentPaidAt, setPaymentPaidAt] = useState(null);
  const [paymentExpiresAt, setPaymentExpiresAt] = useState(null); // ADDED: payment expiry date state

  // ADDED: create payment link handler using paymentServices
  // =====================================================
  const handleCreatePaymentLink = async () => {
    try {
      setIsCreatingPayment(true);
      const data = await createPaymentLink();
      if (data.checkoutUrl) {
        // Open PayMongo in new tab
        window.open(data.checkoutUrl, "_blank");

        // ADDED: auto simulate payment (for demo only)
        try {
          await simulatePaymentSuccess();
          const updated = await getMyPaymentStatus();
          setPaymentStatus(updated.status);
          setBillingMonth(updated.billingMonth);
          setPaymentAmount(updated.amount);
          setPaymentPaidAt(updated.paidAt);
          setPaymentExpiresAt(updated.expiresAt); // ADDED: save payment expiry date
        } catch (err) {
          console.error("Simulation failed:", err);
        }
        return;
      }

      throw new Error("No checkout URL returned");
    } catch (error) {
      console.error("Payment error:", error);
      alert(error.message || "Something went wrong while creating payment");
    } finally {
      setIsCreatingPayment(false);
      setIsPaymentModalOpen(false);
    }
  };
  // =====================================================

  const navigate = useNavigate();
  const [profile, setProfile] = useState(dashboardCache?.profile ?? null);
  const [summary, setSummary] = useState(dashboardCache?.summary ?? null);
  const [requests, setRequests] = useState(dashboardCache?.requests ?? []);
  const [mapCenter, setMapCenter] = useState(dashboardCache?.mapCenter ?? null);
  const [loading, setLoading] = useState(!dashboardCache);
  const [activeTab, setActiveTab] = useState("overview");
  const [collectorPos, setCollectorPos] = useState(null);
  const [collectorEta, setCollectorEta] = useState(null);

  // Socket: join resident room and listen for live collector location + data updates
  useEffect(() => {
    if (!profile?.user?._id) return;
    if (!socket.connected) socket.connect();
    socket.emit("joinRoom", { role: "resident", residentId: profile.user._id });
    socket.on("collector:location", ({ lat, lng, distance, duration }) => {
      setCollectorPos({ lat, lng });
      if (distance != null && duration != null)
        setCollectorEta({ distance, duration });
    });
    const onUpdate = async () => {
      try {
        const [summaryData, requestsData] = await Promise.all([
          getPickupRequestSummary(),
          getPickupRequests(),
        ]);
        setSummary(summaryData.summary);
        setRequests(requestsData.pickupRequests || []);
        if (dashboardCache) {
          dashboardCache.summary = summaryData.summary;
          dashboardCache.requests = requestsData.pickupRequests || [];
        }
      } catch {}
    };
    socket.on("pickup:updated", onUpdate);
    return () => {
      socket.off("collector:location");
      socket.off("pickup:updated", onUpdate);
    };
  }, [profile?.user?._id]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [profileData, summaryData, requestsData, paymentData] = await Promise.all([
          getResidentProfile(),
          getPickupRequestSummary(),
          getPickupRequests(),
          getMyPaymentStatus(),
        ]);
        setProfile(profileData);
        setSummary(summaryData.summary);
        setRequests(requestsData.pickupRequests || []);

        // ADDED: fetch payment status
        // =====================================================
        setPaymentStatus(paymentData.status);
        setBillingMonth(paymentData.billingMonth);
        setPaymentAmount(paymentData.amount);
        setPaymentPaidAt(paymentData.paidAt);
        setPaymentExpiresAt(paymentData.expiresAt); // ADDED: save payment expiry date
        // =====================================================

        // Geocode address for map
        const { street, barangay, city, province } = profileData.address || {};
        const fullAddress = [street, barangay, city, province].filter(Boolean).join(", ");
        const fallback = [city, province].filter(Boolean).join(", ");
        let coords = dashboardCache?.mapCenter ?? null;
        if (!coords) {
          if (fullAddress) coords = await geocodeAddress(fullAddress);
          if (!coords && fallback) coords = await geocodeAddress(fallback);
          if (!coords) coords = { lat: 13.9329, lng: 121.4228 };
        }
        setMapCenter(coords);

        // Save to module-level cache for instant display on next visit
        dashboardCache = { profile: profileData, summary: summaryData.summary, requests: requestsData.pickupRequests || [], mapCenter: coords };
      } catch {
        // continue with defaults
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="rd-page" style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "60vh" }}>
        <p style={{ color: "#9ca3af", fontSize: "14px" }}>Loading dashboard...</p>
      </div>
    );
  }

  const firstName = profile?.user?.firstName || "Resident";
  const lastName = profile?.user?.lastName || "";
  const fullName = [firstName, lastName].filter(Boolean).join(" ");
  const city = profile?.address?.city || "";
  const province = profile?.address?.province || "";
  const locationStr = [city, province].filter(Boolean).join(", ") || "—";

  const today = new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  const updatedStr = new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

  // Recent requests (last 4)
  const recentRequests = [...requests]
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .slice(0, 4);

  // Upcoming pickups (pending/assigned with future date, sorted ASC)
  const now = new Date();
  const upcomingPickups = requests
    .filter((r) => ["pending", "assigned"].includes(r.status) && r.preferredPickupDate && new Date(r.preferredPickupDate) >= now)
    .sort((a, b) => new Date(a.preferredPickupDate) - new Date(b.preferredPickupDate))
    .slice(0, 4);

  // Waste type distribution
  const wasteTypes = [
    { key: "recyclable", label: "Recyclable", color: "linear-gradient(90deg,#1F6F4A,#3FAE6A)", dot: "#3FAE6A" },
    { key: "organic",    label: "Organic",    color: "linear-gradient(90deg,#d4a017,#F2C94C)", dot: "#F2C94C" },
    { key: "general",    label: "General",    color: "linear-gradient(90deg,#6b7280,#9ca3af)", dot: "#9ca3af" },
    { key: "hazardous",  label: "Hazardous",  color: "linear-gradient(90deg,#dc2626,#f87171)", dot: "#f87171" },
  ];
  const totalRequests = requests.length;
  const wasteData = wasteTypes.map((wt) => ({
    ...wt,
    count: requests.filter((r) => r.wasteType === wt.key).length,
    pct: totalRequests > 0 ? Math.round((requests.filter((r) => r.wasteType === wt.key).length / totalRequests) * 100) : 0,
  }));

  const enRouteCount = requests.filter((r) => r.status === "en_route").length;
  const addressStr = [profile?.address?.street, city, province].filter(Boolean).join(", ");

  return (
    <div className="rd-page">

      {/* WELCOME CARD */}
      <div className="rd-wc">
        <div className="rd-wc-left">
          <div className="rd-wc-eyebrow">Resident Dashboard</div>
          <div className="rd-wc-name">Welcome, {firstName}</div>
          <div className="rd-wc-sub">Here's your pickup overview for today · {today}</div>
          <button className="rd-wc-cta" onClick={() => navigate("/resident/pickup-requests")}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="12" y1="5" x2="12" y2="19"/>
              <line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            New Pickup Request
          </button>
        </div>
        <div className="rd-wc-right">
          <div className="rd-wc-chip">
            <div className="rd-wc-pulse" />
            Account Active
          </div>
          {locationStr !== "—" && (
            <div className="rd-wc-chip" style={{ opacity: 0.65 }}>📍 {locationStr}</div>
          )}
          {enRouteCount > 0 && (
            <div className="rd-wc-chip" style={{ opacity: 0.65 }}>🚛 Pickup En Route</div>
          )}
        </div>
      </div>

      {/* ADDED: Payment Section */}
      {/* // ===================================================== */}
      <PaymentButton
        onOpen={() => {
          if (paymentStatus !== "paid") {
            setIsPaymentModalOpen(true);
          }
        }}
        paymentStatus={paymentStatus}
        amount={paymentAmount}
        paidAt={paymentPaidAt}
        expiresAt={paymentExpiresAt} // ADDED: pass expiry date to PaymentButton
      />
      {/* // ===================================================== */}

      {/* TABS */}
      <div className="rd-tabs-row">
        <div className="rd-tabs">
          <button className={`rd-tab ${activeTab === "overview" ? "rd-active" : ""}`} onClick={() => setActiveTab("overview")}>Overview</button>
          <button className={`rd-tab ${activeTab === "requests" ? "rd-active" : ""}`} onClick={() => navigate("/resident/pickup-requests")}>My Requests</button>
          <button className={`rd-tab ${activeTab === "analytics" ? "rd-active" : ""}`} onClick={() => setActiveTab("analytics")}>Analytics</button>
        </div>
        <div className="rd-tabs-meta">Updated {updatedStr}</div>
      </div>

      {/* LIVE TRACKING BAR */}
      {collectorPos && (
        <div className="rd-tracking-bar">
          <div className="rd-tracking-bar-left">
            <span className="rd-live-dot" />
            <span className="rd-tracking-label">Your collector is on the way</span>
          </div>
          {collectorEta ? (
            <div className="rd-tracking-chips">
              <div className="rd-tracking-chip">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z"/>
                  <circle cx="12" cy="10" r="3"/>
                </svg>
                {fmtDistance(collectorEta.distance)}
              </div>
              <div className="rd-tracking-chip">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10"/>
                  <polyline points="12 6 12 12 16 14"/>
                </svg>
                {fmtDuration(collectorEta.duration)} away
              </div>
            </div>
          ) : (
            <span className="rd-tracking-calculating">Calculating ETA...</span>
          )}
        </div>
      )}

      {/* TOP ROW */}
      <div className="rd-top-row">

        {/* 2×2 STAT GRID */}
        <div className="rd-sg">
          <div className="rd-sc">
            <div className="rd-sc-top">
              <div className="rd-sc-ico" style={{ background: "#e8f5ee" }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1F6F4A" strokeWidth="2.5">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                  <polyline points="14 2 14 8 20 8"/>
                  <line x1="16" y1="13" x2="8" y2="13"/>
                  <line x1="16" y1="17" x2="8" y2="17"/>
                </svg>
              </div>
            </div>
            <div className="rd-sc-lbl">Total Requests</div>
            <div className="rd-sc-val">{summary?.total ?? 0}</div>
          </div>

          <div className="rd-sc">
            <div className="rd-sc-top">
              <div className="rd-sc-ico" style={{ background: "#dbeafe" }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1d4ed8" strokeWidth="2.5">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
              </div>
            </div>
            <div className="rd-sc-lbl">Completed</div>
            <div className="rd-sc-val">{summary?.completed ?? 0}</div>
          </div>

          <div className="rd-sc">
            <div className="rd-sc-top">
              <div className="rd-sc-ico" style={{ background: "#fee2e2" }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2.5">
                  <line x1="18" y1="6" x2="6" y2="18"/>
                  <line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </div>
            </div>
            <div className="rd-sc-lbl">Cancelled</div>
            <div className="rd-sc-val">{summary?.cancelled ?? 0}</div>
          </div>

          <div className="rd-sc">
            <div className="rd-sc-top">
              <div className="rd-sc-ico" style={{ background: "#fef9c3" }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#b45309" strokeWidth="2.5">
                  <circle cx="12" cy="12" r="10"/>
                  <polyline points="12 6 12 12 16 14"/>
                </svg>
              </div>
            </div>
            <div className="rd-sc-lbl">Pending</div>
            <div className="rd-sc-val">{summary?.pending ?? 0}</div>
          </div>
        </div>

        {/* PICKUP SUMMARY */}
        <div className="rd-sum">
          <div className="rd-sum-head">Pickup Summary</div>
          <div className="rd-sum-row">
            <span className="rd-sum-lbl">En Route</span>
            <span className="rd-sum-val">{summary?.en_route ?? 0}</span>
          </div>
          <div className="rd-sum-row">
            <span className="rd-sum-lbl">Assigned</span>
            <span className="rd-sum-val">{summary?.assigned ?? 0}</span>
          </div>
          <div className="rd-sum-row">
            <span className="rd-sum-lbl">Location</span>
            <span className="rd-sum-val">{locationStr}</span>
          </div>
          <div className="rd-sum-row">
            <span className="rd-sum-lbl">Total Requests</span>
            <span className="rd-sum-val">{summary?.total ?? 0}</span>
          </div>
          <div className="rd-sum-row">
            <span className="rd-sum-lbl">Completion Rate</span>
            <span className="rd-sum-val">
              {(summary?.total ?? 0) > 0
                ? `${Math.round(((summary?.completed ?? 0) / summary.total) * 100)}%`
                : "—"}
            </span>
          </div>
        </div>

        {/* MAP */}
        <div className="rd-map-c">
          <div className="rd-map-pills">
            <span className="rd-map-pill">📍 My Location</span>
            {collectorPos ? (
              <span className="rd-map-pill rd-map-pill-live">
                <span className="rd-live-dot" />
                Live Tracking
              </span>
            ) : enRouteCount > 0 ? (
              <span className="rd-map-pill">🚛 En Route</span>
            ) : null}
          </div>
          {mapCenter && (
            <DashboardMap
              center={mapCenter}
              name={fullName}
              address={addressStr || locationStr}
              collectorPos={collectorPos}
            />
          )}
        </div>
      </div>

      {/* BOTTOM ROW */}
      <div className="rd-bot-row">

        {/* RECENT REQUESTS */}
        <div className="rd-card">
          <div className="rd-card-h">
            <div className="rd-card-t">Recent Requests</div>
            <button className="rd-card-btn" onClick={() => navigate("/resident/pickup-requests")}>
              + New Request
            </button>
          </div>
          <table className="rd-rtbl">
            <thead>
              <tr>
                <th>Request ID</th>
                <th>Type</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {recentRequests.length === 0 ? (
                <tr>
                  <td colSpan={4} className="rd-empty">No requests yet</td>
                </tr>
              ) : (
                recentRequests.map((req) => (
                  <tr key={req._id}>
                    <td><span className="rd-req-id">#{req._id.slice(-5).toUpperCase()}</span></td>
                    <td><span className="rd-cell-muted" style={{ textTransform: "capitalize" }}>{req.wasteType}</span></td>
                    <td>
                      <span className="rd-cell-muted">
                        {req.preferredPickupDate
                          ? new Date(req.preferredPickupDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
                          : "—"}
                      </span>
                    </td>
                    <td>
                      <span className={statusBadgeClass(req.status)}>
                        ● {statusLabel(req.status)}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* WASTE TYPE BARS */}
        <div className="rd-card">
          <div className="rd-card-h">
            <div className="rd-card-t">Waste Type</div>
          </div>
          <div className="rd-wt-legend">
            {wasteData.slice(0, 3).map((wt) => (
              <div key={wt.key} className="rd-wl-item">
                <div className="rd-wl-dot" style={{ background: wt.dot }} />
                {wt.label}
              </div>
            ))}
          </div>
          {wasteData.map((wt) => (
            <div key={wt.key} className="rd-wt-row">
              <div className="rd-wt-lbl">{wt.label}</div>
              <div className="rd-wt-track">
                <div className="rd-wt-bar" style={{ width: `${wt.pct}%`, background: wt.color }} />
              </div>
              <div className="rd-wt-pct">{wt.pct}%</div>
            </div>
          ))}
        </div>

        {/* UPCOMING PICKUPS */}
        <div className="rd-card">
          <div className="rd-card-h">
            <div className="rd-card-t">Upcoming Pickups</div>
          </div>
          {upcomingPickups.length === 0 ? (
            <div className="rd-sched-empty">No upcoming pickups scheduled</div>
          ) : (
            upcomingPickups.map((req) => {
              const d = new Date(req.preferredPickupDate);
              const day = d.getDate();
              const month = d.toLocaleDateString("en-US", { month: "short" });
              return (
                <div key={req._id} className="rd-sched-item">
                  <div className="rd-sched-cal">
                    <div className="rd-sched-day">{day}</div>
                    <div className="rd-sched-mo">{month}</div>
                  </div>
                  <div className="rd-sched-info">
                    <div className="rd-sched-type">{req.wasteType} waste</div>
                    <div className="rd-sched-time">{req.preferredPickupTime || "8:00 AM"}</div>
                  </div>
                  <span className={req.status === "assigned" ? "rd-badge rd-badge-green" : "rd-badge rd-badge-yellow"}>
                    {req.status === "assigned" ? "Confirmed" : "Scheduled"}
                  </span>
                </div>
              );
            })
          )}
        </div>

      </div>

      {/* ADDED: Payment Modal */}
      <PaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        onProceed={handleCreatePaymentLink}
        isCreatingPayment={isCreatingPayment}
      />
    </div>
  );
};

export default ResidentDashboard;
