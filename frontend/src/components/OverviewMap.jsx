import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const makeIcon = (color) => L.divIcon({
  className: "overview-pin",
  html: `<div style="width:16px;height:16px;background:${color};border:2px solid white;border-radius:50%;box-shadow:0 2px 6px rgba(0,0,0,0.4)"></div>`,
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

export default function OverviewMap({ vehicles = [] }) {
  return (
    <div style={{ height: 220, width: "100%" }} className="overflow-hidden rounded-xl border border-[#E2E8F0] dark:border-[#334155]">
      <MapContainer center={[28.6139, 77.2090]} zoom={10} style={{ height: "100%", width: "100%" }} scrollWheelZoom={false} dragging={true}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {vehicles.map((v, i) => {
          // ✅ FIX: Pehle backend ke real GPS coords, phir position, phir fallback
          // Backend me coords [lng, lat] me aate hain, Leaflet ko [lat, lng] chahiye
          const pos = v.location?.coordinates
            ? [v.location.coordinates[1], v.location.coordinates[0]]
            : v.position || [28.6139 + i * 0.05, 77.209 + i * 0.05];

          // ✅ FIX: Driver ka naam - backend me kabhi currentDriver, kabhi driver, kabhi string hota hai
          const driverName = typeof v.currentDriver === "object" ? v.currentDriver?.name
            : typeof v.driver === "object" ? v.driver?.name
            : v.driverName || v.driver || "Unassigned";

          return (
            <Marker
              key={v._id || i}
              position={pos}
              icon={makeIcon(v.status === "maintenance" ? "#F59E0B" : v.status === "idle" ? "#3B82F6" : "#16A34A")}
            >
              <Popup>
                <b>{v.vehicleNumber || v.plate || v.id}</b><br />
                {driverName} • {v.status}<br />
                {v.location?.city || v.location?.address || "Delhi NCR"}
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
      <style>{`.leaflet-container { background: #e5e7eb; z-index: 0; }`}</style>
    </div>
  );
}