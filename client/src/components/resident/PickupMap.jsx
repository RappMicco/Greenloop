import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix leaflet default icon broken in Vite
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
});

// Fixes blank tiles when map appears inside a conditionally-rendered container
const InvalidateSize = () => {
  const map = useMap();
  useEffect(() => {
    setTimeout(() => map.invalidateSize(), 0);
  }, [map]);
  return null;
};

// Re-centers the map only on initial mount (not during drag)
const RecenterMap = ({ lat, lng }) => {
  const map = useMap();
  const mounted = useEffect(() => {
    map.setView([lat, lng]);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
};

// position: { lat, lng }
// draggable: bool
// onPositionChange: (lat, lng) => void — only needed when draggable is true
const PickupMap = ({ position, draggable = false, onPositionChange }) => {
  if (!position?.lat || !position?.lng) return <p>No location available.</p>;

  return (
    <MapContainer
      center={[position.lat, position.lng]}
      zoom={15}
      style={{ height: "300px", width: "100%" }}
    >
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        subdomains="abcd"
        maxZoom={19}
      />
      <InvalidateSize />
      <RecenterMap lat={position.lat} lng={position.lng} />
      <Marker
        position={[position.lat, position.lng]}
        draggable={draggable}
        eventHandlers={
          draggable && onPositionChange
            ? {
                dragend: (e) => {
                  const { lat, lng } = e.target.getLatLng();
                  onPositionChange(lat, lng);
                },
              }
            : {}
        }
      />
    </MapContainer>
  );
};

export default PickupMap;
