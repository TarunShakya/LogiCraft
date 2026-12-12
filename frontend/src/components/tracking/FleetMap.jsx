import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const makeIcon = (color) => L.divIcon({
  className: "fleet-pin",
  html: `<div style="width:18px;height:18px;background:${color};border:2px solid white;border-radius:50%;box-shadow:0 2px 6px rgba(0,0,0,0.4)"></div>`,
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

export default function FleetMap({ vehicles = [], selected, selectedId, onSelect }) {
  // ✅ LiveTracking se `selected` object aata hai, `selectedId` bhi support kiya
  const selectedKey = selected?.id || selected?._id || selectedId;

  return (
    <div style={{ height: "100%", minHeight: 420, width: "100%" }} className="overflow-hidden rounded-xl border border-[#E2E8F0] dark:border-[#334155]">
      <MapContainer center={[28.6139, 77.2090]} zoom={11} style={{ height: "100%", minHeight: 420, width: "100%" }} scrollWheelZoom={true}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {vehicles.map((v, i) => {
          // ✅ LiveTracking me position pehle se [lat, lng] me bana hua hai, isliye wahi use karo
          const pos = v.position
            ? v.position
            : v.location?.coordinates
              ? [v.location.coordinates[1], v.location.coordinates[0]]
              : [28.6139 + i * 0.05, 77.209 + i * 0.05];

          const driverName = typeof v.driver === "object" ? v.driver?.name : v.driverName || v.driver || "Unassigned";
          const key = v.id || v._id;
          const isSelected = String(key) === String(selectedKey);

          return (
            <Marker
              key={key || i}
              position={pos}
              icon={makeIcon(isSelected ? "#EF4444" : v.status === "maintenance" ? "#F59E0B" : v.status === "idle" ? "#3B82F6" : "#16A34A")}
              eventHandlers={{
                click: () => {
                  // ✅ LiveTracking ka setSelectedId ID expect karta hai, isliye ID bhejo, poora object nahi
                  if (onSelect) onSelect(key);
                }
              }}
            >
              <Popup>
                <b>{v.vehicleNumber || v.plate || v.id}</b><br />
                {driverName} • {v.status}<br />
                {typeof v.location === "string" ? v.location : v.location?.city || v.coords || "Delhi NCR"} • {v.speed ? `${v.speed} km/h` : "0 km/h"}<br />
                {v.destination ? `Next: ${v.destination}` : ""}
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
      <style>{`.leaflet-container { background: #e5e7eb; z-index: 0; }`}</style>
    </div>
  );
}