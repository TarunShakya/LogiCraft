import { useEffect, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker, Tooltip, Polyline, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Plus, Minus, LocateFixed } from "lucide-react";
import { Card } from "@/components/ui/card";
import { STATUS } from "./status";

const TILES = {
  map: { url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", attribution: "&copy; OpenStreetMap contributors" },
  satellite: { url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", attribution: "Tiles &copy; Esri" },
};

const TRUCK = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/></svg>`;

const pin = (color, selected) =>
  L.divIcon({
    className: "",
    iconSize: [34, 34],
    iconAnchor: [17, 17],
    html: `<div style="width:34px;height:34px;border-radius:50%;background:${color};border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center;${selected ? `outline:4px solid ${color}55;` : ""}">${TRUCK}</div>`,
  });

function FlyTo({ position }) {
  const map = useMap();
  useEffect(() => {
    if (position) map.flyTo(position, Math.max(map.getZoom(), 11), { duration: 0.8 });
  }, [position, map]);
  return null;
}

function Controls({ selected }) {
  const map = useMap();
  const ref = useRef(null);
  useEffect(() => {
    if (ref.current) L.DomEvent.disableClickPropagation(ref.current);
  }, []);
  const btn = "flex h-9 w-9 items-center justify-center rounded-lg bg-white text-slate-700 shadow hover:bg-slate-50";
  return (
    <div ref={ref} className="absolute right-3 top-3 z-[1000] flex flex-col gap-2">
      <button type="button" aria-label="Zoom in" className={btn} onClick={() => map.zoomIn()}><Plus className="h-4 w-4" /></button>
      <button type="button" aria-label="Zoom out" className={btn} onClick={() => map.zoomOut()}><Minus className="h-4 w-4" /></button>
      <button type="button" aria-label="Center on selected vehicle" className={btn} onClick={() => selected && map.flyTo(selected.position, 12)}><LocateFixed className="h-4 w-4" /></button>
    </div>
  );
}

export default function FleetMap({ vehicles, selected, onSelect }) {
  const [layer, setLayer] = useState("map");
  const tab = (on) =>
    `rounded-lg px-4 py-2 text-sm font-semibold shadow ${on ? "bg-primary text-primary-foreground" : "bg-white text-slate-700 hover:bg-slate-50"}`;

  return (
    <Card className="overflow-hidden">
      <div className="relative isolate h-[320px] sm:h-[400px] lg:h-[420px]">
        <MapContainer center={[28.6139, 77.209]} zoom={10} zoomControl={false} className="h-full w-full">
          <TileLayer key={layer} url={TILES[layer].url} attribution={TILES[layer].attribution} />
          {selected?.route?.length > 1 && <Polyline positions={selected.route} pathOptions={{ color: "#2563EB", weight: 4 }} />}
          {vehicles.map((v) => (
            <Marker key={`${v.id}-${v.id === selected?.id}`} position={v.position} icon={pin(STATUS[v.status].color, v.id === selected?.id)} eventHandlers={{ click: () => onSelect(v.id) }}>
              <Tooltip direction="top" offset={[0, -18]} permanent={v.id === selected?.id}>
                <strong>{v.id}</strong> · {STATUS[v.status].label} · {v.speed} km/h
              </Tooltip>
            </Marker>
          ))}
          <FlyTo position={selected?.position} />
          <Controls selected={selected} />
        </MapContainer>
        <div className="absolute left-3 top-3 z-[1000] flex gap-2">
          <button type="button" className={tab(layer === "map")} onClick={() => setLayer("map")}>Map</button>
          <button type="button" className={tab(layer === "satellite")} onClick={() => setLayer("satellite")}>Satellite</button>
        </div>
      </div>
      <ul className="flex flex-wrap gap-x-5 gap-y-2 px-5 py-3 text-xs text-muted-foreground">
        {["onroute", "idle", "maintenance", "delayed"].map((k) => (
          <li key={k} className="flex items-center gap-2">
            <span className={`h-2.5 w-2.5 rounded-full ${STATUS[k].dot}`} aria-hidden="true" />
            {STATUS[k].label}
          </li>
        ))}
      </ul>
    </Card>
  );
}
