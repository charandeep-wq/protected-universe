import React from "react";
import { Plus, Minus, RotateCcw, Maximize2, Layers, MapPin, Eye } from "lucide-react";

function MapControls({
  onZoomIn = () => {},
  onZoomOut = () => {},
  onResetView = () => {},
  onFitSelection = () => {},
  basemapTheme = "voyager",
  onSelectBasemap = () => {},
  layerVisibility = { risk: true, boundaries: true, markers: true },
  onToggleLayer = () => {}
}) {
  return (
    <div className="gis-map-controls-floating" style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
      {/* BASEMAP THEME DROP-DOWN */}
      <div style={{ background: "rgba(255,255,255,0.95)", backdropFilter: "blur(8px)", padding: "0.35rem 0.65rem", borderRadius: "10px", border: "1px solid #cbd5e1", boxShadow: "0 4px 12px rgba(0,0,0,0.08)" }}>
        <select
          value={basemapTheme}
          onChange={(e) => onSelectBasemap(e.target.value)}
          style={{ background: "transparent", border: "none", fontSize: "0.78rem", fontWeight: "700", color: "#0f172a", outline: "none", cursor: "pointer" }}
        >
          <option value="voyager">🗺️ Carto Voyager</option>
          <option value="light">☀️ Positron Light</option>
          <option value="satellite">🛰️ Esri Satellite</option>
        </select>
      </div>

      {/* QUICK ZOOM & RESET TOOLBAR */}
      <div style={{ background: "rgba(255,255,255,0.95)", backdropFilter: "blur(8px)", borderRadius: "10px", border: "1px solid #cbd5e1", boxShadow: "0 4px 12px rgba(0,0,0,0.08)", display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <button
          onClick={onZoomIn}
          title="Zoom In"
          style={{ background: "none", border: "none", padding: "0.5rem", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", borderBottom: "1px solid #e2e8f0" }}
        >
          <Plus size={16} color="#334155" />
        </button>
        <button
          onClick={onZoomOut}
          title="Zoom Out"
          style={{ background: "none", border: "none", padding: "0.5rem", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", borderBottom: "1px solid #e2e8f0" }}
        >
          <Minus size={16} color="#334155" />
        </button>
        <button
          onClick={onResetView}
          title="Reset India View"
          style={{ background: "none", border: "none", padding: "0.5rem", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", borderBottom: "1px solid #e2e8f0" }}
        >
          <RotateCcw size={15} color="#0d9488" />
        </button>
        <button
          onClick={onFitSelection}
          title="Fit to Selection"
          style={{ background: "none", border: "none", padding: "0.5rem", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}
        >
          <Maximize2 size={15} color="#0369a1" />
        </button>
      </div>
    </div>
  );
}

export default MapControls;
