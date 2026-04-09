import { useState, useEffect, useRef } from "react";
import { MapContainer, TileLayer, Marker, Polyline, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { fetchRoute } from "../../api/collectorApi.js";
import { socket } from "../../lib/socket.js";
import "./NavigationMap.css";

const VITE_API_URL = import.meta.env.VITE_API_URL;

// Fix default icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: new URL("leaflet/dist/images/marker-icon.png", import.meta.url).href,
  iconRetinaUrl: new URL("leaflet/dist/images/marker-icon-2x.png", import.meta.url).href,
  shadowUrl: new URL("leaflet/dist/images/marker-shadow.png", import.meta.url).href,
});

const collectorIcon = L.divIcon({
  className: "",
  html: `<div class="nvm-dot-outer"><div class="nvm-dot-inner"></div></div>`,
  iconSize: [22, 22],
  iconAnchor: [11, 11],
});

const destIcon = L.divIcon({
  className: "",
  html: `<div class="nvm-dest-pin"></div>`,
  iconSize: [20, 20],
  iconAnchor: [10, 20],
});

const MapFollow = ({ position, follow }) => {
  const map = useMap();
  const isFirstRef = useRef(true);
  useEffect(() => {
    if (!position) return;
    if (isFirstRef.current) {
      map.flyTo(position, 16, { animate: true, duration: 1 });
      isFirstRef.current = false;
    } else if (follow) {
      map.panTo(position, { animate: true, duration: 0.5 });
    }
  }, [position, follow]);
  return null;
};

const MapEventHandler = ({ onDrag }) => {
  useMapEvents({ dragstart: onDrag });
  return null;
};

const InvalidateSize = () => {
  const map = useMap();
  useEffect(() => { setTimeout(() => map.invalidateSize(), 0); }, [map]);
  return null;
};

const getDistance = ([lat1, lng1], [lat2, lng2]) => {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const formatDistance = (m) =>
  m < 1000 ? `${Math.round(m)} m` : `${(m / 1000).toFixed(1)} km`;

const formatDuration = (s) => {
  const mins = Math.round(s / 60);
  if (mins < 60) return `${mins} min`;
  return `${Math.floor(mins / 60)}h ${mins % 60}m`;
};

export const NavigationMap = ({ pickup, onClose }) => {
  const [collectorPos, setCollectorPos] = useState(null);
  const [destination, setDestination] = useState(null);
  const [destReady, setDestReady] = useState(false);
  const [route, setRoute] = useState(null);
  const [routeInfo, setRouteInfo] = useState(null);
  const [routeError, setRouteError] = useState(null);
  const [locError, setLocError] = useState(null);
  const [follow, setFollow] = useState(true);
  const watchIdRef = useRef(null);
  const lastFetchPosRef = useRef(null);
  const lastEmitTimeRef = useRef(0);

  // Connect socket on mount
  useEffect(() => {
    if (!socket.connected) socket.connect();
  }, []);

  // Derive destination coordinates from pickup
  useEffect(() => {
    if (!pickup) return;
    const resolveDest = async () => {
      let dest = null;
      if (pickup.pickupMode === "dropoff") {
        const loc = pickup.dropOfflocation;
        if (loc?.lat && loc?.lng) dest = [loc.lat, loc.lng];
      } else {
        const loc = pickup.residentLocation;
        if (loc?.lat && loc?.lng) dest = [loc.lat, loc.lng];
      }
      // Geocode fallback if no stored coordinates
      if (!dest) {
        const geocode = async (addr) => {
          try {
            const res = await fetch(
              `${VITE_API_URL}/geocode?address=${encodeURIComponent(addr)}`
            );
            const data = await res.json();
            if (data?.lat && data?.lng) return data;
          } catch {}
          return null;
        };

        if (pickup.pickupMode === "dropoff") {
          const found = await geocode(pickup.dropOffArea);
          if (found) dest = [found.lat, found.lng];
        } else {
          const ra = pickup.residentAddress;
          // Try progressively less specific addresses until one resolves
          const attempts = [
            [ra?.barangay, ra?.city, ra?.province].filter(Boolean).join(", "),
            [ra?.city, ra?.province].filter(Boolean).join(", "),
            pickup.pickupAddress,
          ].filter(Boolean);

          for (const addr of attempts) {
            const found = await geocode(addr);
            if (found) { dest = [found.lat, found.lng]; break; }
          }
        }
      }
      setDestination(dest);
      setDestReady(true);
    };
    resolveDest();
  }, [pickup]);

  // Watch collector's GPS position
  useEffect(() => {
    if (!navigator.geolocation) {
      setLocError("Geolocation is not supported on this device.");
      return;
    }
    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => setCollectorPos([pos.coords.latitude, pos.coords.longitude]),
      (err) => {
        if (err.code === 1) setLocError("Location access denied. Please allow location in your browser settings.");
        else setLocError("Unable to get your location. Please try again.");
      },
      { enableHighAccuracy: true, timeout: 15000 }
    );
    return () => {
      if (watchIdRef.current != null)
        navigator.geolocation.clearWatch(watchIdRef.current);
    };
  }, []);

  // Emit position to resident (throttled to max once per 4s)
  useEffect(() => {
    if (!collectorPos || !pickup?.residentUserId) return;
    const now = Date.now();
    if (now - lastEmitTimeRef.current < 4000) return;
    lastEmitTimeRef.current = now;
    socket.emit("collector:location", {
      residentUserId: pickup.residentUserId,
      pickupId: pickup._id,
      lat: collectorPos[0],
      lng: collectorPos[1],
      distance: routeInfo?.distance ?? null,
      duration: routeInfo?.duration ?? null,
    });
  }, [collectorPos]);

  // Emit again when routeInfo arrives so resident gets distance/ETA immediately
  useEffect(() => {
    if (!routeInfo || !collectorPos || !pickup?.residentUserId) return;
    lastEmitTimeRef.current = Date.now();
    socket.emit("collector:location", {
      residentUserId: pickup.residentUserId,
      pickupId: pickup._id,
      lat: collectorPos[0],
      lng: collectorPos[1],
      distance: routeInfo.distance,
      duration: routeInfo.duration,
    });
  }, [routeInfo]);

  // Fetch route when collector position changes (skip if moved < 20m)
  useEffect(() => {
    if (!collectorPos || !destination) return;
    const last = lastFetchPosRef.current;
    if (last && getDistance(collectorPos, last) < 20) return;
    lastFetchPosRef.current = collectorPos;
    setRouteError(null);
    fetchRoute(collectorPos[0], collectorPos[1], destination[0], destination[1])
      .then((data) => {
        setRoute(data.route);
        setRouteInfo({ distance: data.distance, duration: data.duration });
      })
      .catch((err) => {
        setRouteError(err.message || "Route unavailable");
      });
  }, [collectorPos, destination]);

  const address =
    pickup?.pickupMode === "dropoff" ? pickup?.dropOffArea : pickup?.pickupAddress;

  const mapCenter = collectorPos || destination || [14.5995, 120.9842];

  return (
    <div className="nvm-overlay">
      {/* Header */}
      <div className="nvm-header">
        <button className="nvm-close-btn" onClick={onClose} aria-label="Close navigation">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        <div className="nvm-header-info">
          <p className="nvm-header-name">{pickup?.fullName}</p>
          <p className="nvm-header-address">{address}</p>
        </div>

        <div className="nvm-header-chips">
          {routeInfo ? (
            <>
              <span className="nvm-chip">{formatDistance(routeInfo.distance)}</span>
              <span className="nvm-chip">{formatDuration(routeInfo.duration)}</span>
            </>
          ) : routeError ? (
            <span className="nvm-chip-loading">Route unavailable</span>
          ) : destReady && !destination ? (
            <span className="nvm-chip-loading">Address not found</span>
          ) : (
            <span className="nvm-chip-loading">Calculating...</span>
          )}
        </div>
      </div>

      {/* Map area */}
      <div className="nvm-map-wrap">
        {locError ? (
          <div className="nvm-error-state">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            <p>{locError}</p>
          </div>
        ) : !collectorPos ? (
          <div className="nvm-waiting">
            <div className="nvm-waiting-pulse" />
            <p>Waiting for your location...</p>
          </div>
        ) : (
          <MapContainer
            center={mapCenter}
            zoom={15}
            style={{ height: "100%", width: "100%" }}
            zoomControl={true}
          >
            <TileLayer
              url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
              subdomains="abcd"
              maxZoom={19}
              attribution='&copy; <a href="https://carto.com/">CARTO</a>'
            />
            <InvalidateSize />
            <MapFollow position={collectorPos} follow={follow} />
            <MapEventHandler onDrag={() => setFollow(false)} />

            {/* Collector live position */}
            <Marker position={collectorPos} icon={collectorIcon} />

            {/* Destination */}
            {destination && <Marker position={destination} icon={destIcon} />}

            {/* Route polyline */}
            {route && (
              <Polyline
                positions={route}
                pathOptions={{ color: "#38a169", weight: 5, opacity: 0.85, lineJoin: "round" }}
              />
            )}
          </MapContainer>
        )}

        {/* Re-center / follow button */}
        {collectorPos && (
          <button
            className={`nvm-recenter-btn${follow ? " nvm-following" : ""}`}
            onClick={() => setFollow(true)}
            aria-label="Re-center map"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="3" />
              <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
              <circle cx="12" cy="12" r="8" strokeOpacity="0.3" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
};
