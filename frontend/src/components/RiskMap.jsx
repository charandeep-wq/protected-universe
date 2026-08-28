import React, { useEffect, useState, useMemo, useRef, useCallback } from "react";
import { MapContainer, TileLayer, GeoJSON, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { X, Maximize, Home, AlertTriangle } from "lucide-react";
import { getRiskCategoryFromScore, normalizeGeoKey, toCanonicalStateName } from "../utils/geoNormalization";

// ── Constants ────────────────────────────────────────────────────────────────
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:9099";
const LOCAL_GEOJSON = "/india_states.geojson";
const EXTERNAL_FALLBACK = "https://gist.githubusercontent.com/jbrobst/56c13bbbf9d97d187fea01ca62ea5112/raw/e388c4cae20aa53cb5090210a42ebb9b765c0a36/india_states.geojson";
const INDIA_CENTER = [20.5937, 78.9629];
const INDIA_ZOOM = 5;

const FILL = { LOW: "#22c55e", MODERATE: "#facc15", HIGH: "#f97316", SEVERE: "#ef4444", NO_DATA: "#475569" };
const BRDR = { LOW: "#16a34a", MODERATE: "#ca8a04", HIGH: "#ea580c", SEVERE: "#dc2626", NO_DATA: "#334155" };

const STATE_CENTERS = {
  karnataka: { center: [15.3173, 75.7139], zoom: 7 },
  kerala: { center: [10.8505, 76.2711], zoom: 7 },
  tamilnadu: { center: [11.1271, 78.6569], zoom: 7 },
  andhrapradesh: { center: [15.9129, 79.74], zoom: 7 },
  maharashtra: { center: [19.7515, 75.7139], zoom: 7 },
  uttarpradesh: { center: [26.8467, 80.9462], zoom: 7 },
};

function featureName(props) {
  return props.ST_NM || props.ward_name || props.district_name || props.state_name || props.name || props.NAME_1 || "Unknown";
}

function getStyle(region) {
  if (!region) return { cat: "NO_DATA", color: FILL.NO_DATA, border: BRDR.NO_DATA, score: 0 };
  const score = region.risk_score ?? 0;
  const raw = (region.risk_category || getRiskCategoryFromScore(score) || "").toUpperCase();
  const cat = ["LOW", "MODERATE", "HIGH", "SEVERE"].includes(raw) ? raw : "NO_DATA";
  return { cat, score, color: FILL[cat] || FILL.NO_DATA, border: BRDR[cat] || BRDR.NO_DATA };
}

// ── Sub-components ───────────────────────────────────────────────────────────
function MapController({ selectedState, geoRef }) {
  const map = useMap();
  useEffect(() => {
    if (selectedState) {
      const ck = normalizeGeoKey(selectedState);
      const found = Object.entries(STATE_CENTERS).find(([k]) => normalizeGeoKey(k) === ck);
      if (found) { map.flyTo(found[1].center, found[1].zoom, { duration: 1.2 }); return; }
    }
    if (geoRef.current) {
      const b = geoRef.current.getBounds();
      if (b && b.isValid()) { map.flyToBounds(b, { padding: [20, 20], maxZoom: 6, duration: 1.2 }); return; }
    }
    map.flyTo(INDIA_CENTER, INDIA_ZOOM, { duration: 1.2 });
  }, [selectedState, map]);
  return null;
}

function FitBoundsOnLoad({ geoRef }) {
  const map = useMap();
  const fitted = useRef(false);
  useEffect(() => {
    if (fitted.current) return;
    const tryFit = () => {
      if (!geoRef.current) return;
      const b = geoRef.current.getBounds();
      if (b && b.isValid()) { map.fitBounds(b, { padding: [20, 20], maxZoom: 6 }); map.invalidateSize(); fitted.current = true; }
    };
    tryFit();
    const t = setTimeout(tryFit, 400);
    return () => clearTimeout(t);
  }, [map, geoRef]);
  return null;
}

function InvalidateSizeOnMount() {
  const map = useMap();
  useEffect(() => { const t = setTimeout(() => map.invalidateSize(), 200); return () => clearTimeout(t); }, [map]);
  return null;
}

function HomeControl({ geoRef }) {
  const map = useMap();
  const handleHome = useCallback(() => {
    if (geoRef.current) {
      const b = geoRef.current.getBounds();
      if (b && b.isValid()) { map.flyToBounds(b, { padding: [20, 20], maxZoom: 6, duration: 1.0 }); return; }
    }
    map.flyTo(INDIA_CENTER, INDIA_ZOOM, { duration: 1.0 });
  }, [map, geoRef]);
  return (
    <div className="leaflet-top leaflet-right" style={{ pointerEvents: "auto", marginTop: 80 }}>
      <div className="leaflet-control leaflet-bar">
        <button onClick={handleHome} title="Reset to India view"
          style={{ width: 30, height: 30, background: "#1e293b", border: "none", color: "#94a3b8", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 4 }}>
          <Home size={14} />
        </button>
      </div>
    </div>
  );
}

// ── Main Component ───────────────────────────────────────────────────────────
function RiskMap({ regions = [], onSelectRegion, level = "state", selectedState = "", riskSummary = null, mapHeight = 430 }) {
  const [geoJsonData, setGeoJsonData] = useState(null);
  const [loadingGeo, setLoadingGeo] = useState(true);
  const [geoError, setGeoError] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerData, setDrawerData] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const geoRef = useRef(null);
  const mapWrapperRef = useRef(null);

  // Load GeoJSON
  useEffect(() => {
    let cancelled = false;
    setLoadingGeo(true);
    setGeoError(null);
    async function load() {
      const sources = [
        `${API_BASE_URL}/risk-map/geojson?level=${level}&state=${encodeURIComponent(selectedState || "")}`,
        LOCAL_GEOJSON,
        EXTERNAL_FALLBACK,
      ];
      for (const url of sources) {
        try {
          const res = await fetch(url);
          if (!res.ok) continue;
          const data = await res.json();
          if (data?.features?.length > 0) {
            if (!cancelled) { setGeoJsonData(data); setLoadingGeo(false); }
            return;
          }
        } catch (_) {}
      }
      if (!cancelled) { setGeoError("Could not load India map boundaries."); setLoadingGeo(false); }
    }
    load();
    return () => { cancelled = true; };
  }, [level, selectedState]);

  // Region map
  const regionMap = useMemo(() => {
    const m = new Map();
    regions.forEach((r) => {
      const k = normalizeGeoKey(r.name || r.state || r.district || r.ward_name || "");
      if (k) m.set(k, r);
    });
    return m;
  }, [regions]);

  const styleFeature = useCallback((feature) => {
    const { color, border } = getStyle(regionMap.get(normalizeGeoKey(featureName(feature.properties || {}))));
    return { fillColor: color, weight: 0.8, opacity: 1, color: border, fillOpacity: 0.78 };
  }, [regionMap]);

  const onEachFeature = useCallback((feature, layer) => {
    const props = feature.properties || {};
    const raw = featureName(props);
    const canon = toCanonicalStateName(raw);
    const region = regionMap.get(normalizeGeoKey(raw));
    const { cat, score, color } = getStyle(region);
    const screenings = region?.total_screenings ?? region?.screenings ?? "\u2014";
    const riskLbl = cat === "NO_DATA" ? "No Data" : cat;
    const scoreLbl = cat !== "NO_DATA" && score ? `${Number(score).toFixed(1)}%` : "\u2014";

    layer.bindTooltip(
      `<div style="padding:12px 16px;background:#1e293b;border-radius:10px;border:1.5px solid ${color};min-width:185px;font-family:Inter,sans-serif;color:#f8fafc;box-shadow:0 8px 24px rgba(0,0,0,.5);">` +
      `<div style="font-weight:700;font-size:15px;margin-bottom:10px;">${canon}</div>` +
      `<div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:5px;"><span style="color:#94a3b8;">Risk Level:</span><strong style="color:${color};">${riskLbl}</strong></div>` +
      `<div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:5px;"><span style="color:#94a3b8;">Risk Score:</span><strong>${scoreLbl}</strong></div>` +
      `<div style="display:flex;justify-content:space-between;font-size:13px;"><span style="color:#94a3b8;">Screenings:</span><strong>${screenings}</strong></div>` +
      `<div style="margin-top:10px;font-size:11px;color:#0d9488;text-align:right;">Click for details \u2192</div></div>`,
      { sticky: true, opacity: 1 }
    );

    layer.on({
      mouseover: (e) => {
        e.target.setStyle({ weight: 2.5, color: "#14b8a6", fillOpacity: 0.95 });
        if (!L.Browser.ie && !L.Browser.opera && !L.Browser.edge) e.target.bringToFront();
      },
      mouseout: (e) => { if (geoRef.current) geoRef.current.resetStyle(e.target); },
      click: (e) => {
        L.DomEvent.stopPropagation(e);
        if (layer._map && layer.getBounds) {
          const b = layer.getBounds();
          if (b.isValid()) layer._map.fitBounds(b, { padding: [40, 40], animate: true, duration: 1.2 });
        }
        const payload = { name: canon, state: props.state_name || canon, district: props.district_name || canon, risk_score: score ?? 0, risk_category: cat, screenings, indicators: region?.indicators || {}, top_contributors: region?.top_contributors || [] };
        setDrawerData(payload);
        setDrawerOpen(true);
        if (onSelectRegion) onSelectRegion(payload);
      },
    });
  }, [regionMap, onSelectRegion]);

  // Fullscreen
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) mapWrapperRef.current?.requestFullscreen?.().catch(() => {});
    else document.exitFullscreen?.();
  };
  useEffect(() => {
    const h = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", h);
    return () => document.removeEventListener("fullscreenchange", h);
  }, []);

  const wH = isFullscreen ? "100vh" : `${mapHeight}px`;

  return (
    <div ref={mapWrapperRef} style={{ position: "relative", width: "100%", height: wH, minHeight: wH, borderRadius: isFullscreen ? 0 : 8, overflow: "hidden", background: "#0b1121" }}>

      {/* Loading */}
      {loadingGeo && (
        <div style={{ position: "absolute", inset: 0, zIndex: 2000, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "rgba(11,17,33,.9)", color: "#94a3b8", gap: 14 }}>
          <div style={{ width: 36, height: 36, border: "3px solid #334155", borderTopColor: "#0d9488", borderRadius: "50%", animation: "risk-spin 0.8s linear infinite" }} />
          <span style={{ fontSize: 13 }}>Loading India map…</span>
        </div>
      )}

      {/* Error */}
      {!loadingGeo && geoError && !geoJsonData && (
        <div style={{ position: "absolute", inset: 0, zIndex: 2000, display: "flex", alignItems: "center", justifyContent: "center", color: "#ef4444", background: "#0b1121", flexDirection: "column", gap: 8 }}>
          <AlertTriangle size={24} />
          <span style={{ fontSize: 13 }}>{geoError}</span>
        </div>
      )}

      {/* Legend */}
      <div style={{ position: "absolute", top: 12, left: 12, zIndex: 1000, background: "rgba(15,23,42,.93)", backdropFilter: "blur(6px)", borderRadius: 10, padding: "12px 14px", border: "1px solid #334155", minWidth: 150, pointerEvents: "none" }}>
        <div style={{ fontSize: 10, fontWeight: 700, color: "#64748b", marginBottom: 8, letterSpacing: "0.08em" }}>RISK LEVEL</div>
        {[["LOW (< 20%)", FILL.LOW], ["MODERATE (20-35%)", FILL.MODERATE], ["HIGH (35-50%)", FILL.HIGH], ["SEVERE (> 50%)", FILL.SEVERE], ["NO DATA", FILL.NO_DATA]].map(([lbl, clr]) => (
          <div key={lbl} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5 }}>
            <div style={{ width: 10, height: 10, borderRadius: "50%", background: clr, flexShrink: 0 }} />
            <span style={{ fontSize: 11, color: "#cbd5e1" }}>{lbl}</span>
          </div>
        ))}
      </div>

      {/* Fullscreen button */}
      <button onClick={toggleFullscreen} title="Toggle fullscreen"
        style={{ position: "absolute", top: 12, right: 12, zIndex: 1000, background: "rgba(15,23,42,.85)", border: "1px solid #334155", borderRadius: 6, padding: "5px 7px", cursor: "pointer", color: "#94a3b8" }}>
        <Maximize size={14} />
      </button>

      {/* Hint */}
      <div style={{ position: "absolute", bottom: 28, left: 12, zIndex: 900, background: "rgba(15,23,42,.75)", borderRadius: 6, padding: "4px 10px", fontSize: 11, color: "#64748b", pointerEvents: "none" }}>
        Click on a state to view details and statistics
      </div>

      {/* Map */}
      <MapContainer center={INDIA_CENTER} zoom={INDIA_ZOOM} scrollWheelZoom={false} style={{ width: "100%", height: "100%", background: "#0b1121" }} zoomControl={true}>
        <InvalidateSizeOnMount />
        <MapController selectedState={selectedState} geoRef={geoRef} />
        <TileLayer
          attribution='&copy; <a href="https://carto.com/">CARTO</a> Dark Matter'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          maxZoom={18}
          subdomains="abcd"
        />
        {geoJsonData && (
          <>
            <GeoJSON
              ref={geoRef}
              key={`${level}-${selectedState}-${geoJsonData?.features?.length}`}
              data={geoJsonData}
              style={styleFeature}
              onEachFeature={onEachFeature}
            />
            <FitBoundsOnLoad geoRef={geoRef} />
          </>
        )}
        <HomeControl geoRef={geoRef} />
      </MapContainer>

      {/* Side Drawer */}
      {drawerOpen && drawerData && (
        <div style={{ position: "absolute", top: 0, right: 0, bottom: 0, width: 240, zIndex: 1500, background: "rgba(15,23,42,.97)", backdropFilter: "blur(8px)", borderLeft: "1px solid #334155", overflowY: "auto", padding: "18px 16px", transition: "transform .3s ease" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: 15, color: "#f8fafc" }}>{drawerData.name}</div>
              <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>{drawerData.state}</div>
            </div>
            <button onClick={() => setDrawerOpen(false)} style={{ background: "none", border: "none", cursor: "pointer", color: "#64748b", padding: 2 }}>
              <X size={16} />
            </button>
          </div>
          <div style={{ marginBottom: 14 }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: "#64748b", textTransform: "uppercase", marginBottom: 4 }}>Overall Risk</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: FILL[drawerData.risk_category] || FILL.NO_DATA }}>
              {drawerData.risk_category === "NO_DATA" ? "No Data" : drawerData.risk_category}
              {drawerData.risk_score > 0 && <span style={{ fontSize: 13, opacity: 0.8, marginLeft: 6 }}>({Number(drawerData.risk_score).toFixed(1)}%)</span>}
            </div>
          </div>
          <div style={{ height: 1, background: "#334155", margin: "14px 0" }} />
          {[["Screenings", drawerData.screenings ?? "\u2014"], ["Risk Score", drawerData.risk_score > 0 ? `${Number(drawerData.risk_score).toFixed(1)}%` : "\u2014"]].map(([k, v]) => (
            <div key={k} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6, color: "#cbd5e1" }}>
              <span style={{ color: "#94a3b8" }}>{k}</span>
              <strong>{v}</strong>
            </div>
          ))}
        </div>
      )}

      <style>{`@keyframes risk-spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

export default RiskMap;
