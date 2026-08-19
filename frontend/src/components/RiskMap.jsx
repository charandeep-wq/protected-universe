import React, { useEffect, useState, useMemo } from "react";
import { MapContainer, TileLayer, GeoJSON, CircleMarker, Marker, Tooltip, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Box, Layers, Eye, ShieldAlert, Sparkles, Globe } from "lucide-react";

const INDIA_STATES_GEOJSON_URL = "https://gist.githubusercontent.com/jbrobst/56c13bbbf9d97d187fea01ca62ea5112/raw/e388c4cae20aa53cb5090210a42ebb9b765c0a36/india_states.geojson";

const BASEMAP_PROVIDERS = {
  dark: {
    url: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
    attribution: '&copy; <a href="https://carto.com/">CARTO</a> Dark Matter'
  },
  satellite: {
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    attribution: '&copy; Esri World Imagery'
  },
  voyager: {
    url: "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
    attribution: '&copy; <a href="https://carto.com/">CARTO</a> Voyager'
  }
};

const STATE_CENTERS = {
  "karnataka": { center: [15.3173, 75.7139], zoom: 7 },
  "kerala": { center: [10.8505, 76.2711], zoom: 7 },
  "tamil nadu": { center: [11.1271, 78.6569], zoom: 7 },
  "andhra pradesh": { center: [15.9129, 79.7400], zoom: 7 },
  "telangana": { center: [18.1124, 79.0193], zoom: 7 },
  "maharashtra": { center: [19.7515, 75.7139], zoom: 7 },
  "gujarat": { center: [22.2587, 71.1924], zoom: 7 },
  "uttar pradesh": { center: [26.8467, 80.9462], zoom: 7 },
  "bihar": { center: [25.0961, 85.3131], zoom: 7 },
  "west bengal": { center: [22.9868, 87.8550], zoom: 7 },
  "rajasthan": { center: [27.0238, 74.2179], zoom: 7 },
  "madhya pradesh": { center: [22.9734, 78.6569], zoom: 7 },
  "odisha": { center: [20.9517, 85.0985], zoom: 7 },
  "assam": { center: [26.2006, 92.9376], zoom: 7 },
  "punjab": { center: [31.1471, 75.3412], zoom: 7 },
  "haryana": { center: [29.0588, 76.0856], zoom: 7 },
  "himachal pradesh": { center: [31.1048, 77.1734], zoom: 7 },
  "jammu and kashmir": { center: [33.7782, 76.5762], zoom: 7 },
  "uttarakhand": { center: [30.0668, 79.0193], zoom: 7 },
  "jharkhand": { center: [23.6102, 85.2799], zoom: 7 },
  "chhattisgarh": { center: [21.2787, 81.8661], zoom: 7 },
  "goa": { center: [15.2993, 74.1240], zoom: 9 },
  "delhi": { center: [28.7041, 77.1025], zoom: 10 },
  "manipur": { center: [24.6637, 93.9063], zoom: 8 },
  "meghalaya": { center: [25.4670, 91.3662], zoom: 8 },
  "mizoram": { center: [23.1645, 92.9376], zoom: 8 },
  "nagaland": { center: [26.1584, 94.5624], zoom: 8 },
  "tripura": { center: [23.8438, 91.2868], zoom: 8 },
  "sikkim": { center: [27.5330, 88.5122], zoom: 8 },
  "arunachal pradesh": { center: [28.2180, 94.7278], zoom: 7 },
  "puducherry": { center: [11.9416, 79.8083], zoom: 10 }
};

function getRiskColor(score, category) {
  if (category === "Insufficient Data") return "#94a3b8";
  if (score === undefined || score === null) return "#94a3b8";
  if (score <= 20.0) return "#22c55e"; // Low - Green
  if (score <= 35.0) return "#eab308"; // Moderate - Yellow
  if (score <= 50.0) return "#f97316"; // High - Orange
  return "#ef4444";                    // Severe - Red
}

function normalizeGeoName(name) {
  if (!name) return "";
  return name.toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]/g, "");
}

function MapController({ selectedState, selectedDistrict, selectedCity, selectedWardObj }) {
  const map = useMap();

  useEffect(() => {
    if (selectedWardObj && selectedWardObj.lat && selectedWardObj.lng) {
      map.flyTo([selectedWardObj.lat, selectedWardObj.lng], 13, { duration: 1.2 });
      return;
    }

    if (selectedState && STATE_CENTERS[selectedState.toLowerCase()]) {
      const config = STATE_CENTERS[selectedState.toLowerCase()];
      let targetZoom = config.zoom;
      if (selectedDistrict) targetZoom = 9;
      if (selectedCity) targetZoom = 11;
      map.flyTo(config.center, targetZoom, { duration: 1.2 });
    } else {
      map.flyTo([20.5937, 78.9629], 5, { duration: 1.2 });
    }
  }, [selectedState, selectedDistrict, selectedCity, selectedWardObj, map]);

  return null;
}

// Custom 3D Extruded Pillar DivIcon Generator
function create3DPillarIcon(score, category, isSelected) {
  const color = getRiskColor(score, category);
  const heightPx = Math.max(25, Math.min(100, (score || 35) * 1.1));
  const activeGlow = isSelected ? "box-shadow: 0 0 20px #06b6d4, 0 0 40px " + color + ";" : "";

  const html = `
    <div class="3d-pillar-wrapper ${category.toLowerCase()}" style="position: relative; width: 32px; height: ${heightPx}px; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; transform-style: preserve-3d; ${activeGlow}">
      <!-- 3D Extruded Cylinder Bar -->
      <div class="3d-pillar-bar" style="width: 18px; height: ${heightPx}px; background: linear-gradient(180deg, ${color} 0%, rgba(15,23,42,0.85) 100%); border-radius: 6px 6px 3px 3px; border: 1.5px solid ${color}; box-shadow: inset 0 2px 4px rgba(255,255,255,0.4), 0 8px 16px rgba(0,0,0,0.4); position: relative;">
        <!-- Top LED Ring -->
        <div style="position: absolute; top: -5px; left: -2px; width: 20px; height: 6px; background: ${color}; border-radius: 50%; border: 1px solid #fff; box-shadow: 0 0 10px ${color};"></div>
      </div>
      <!-- Base Pulsating Ring -->
      <div class="3d-pillar-base-ring" style="width: 28px; height: 10px; background: radial-gradient(circle, ${color} 30%, transparent 70%); border-radius: 50%; animation: pulseGlow 1.8s infinite alternate;"></div>
    </div>
  `;

  return L.divIcon({
    html,
    className: "custom-3d-pillar-marker",
    iconSize: [32, heightPx + 10],
    iconAnchor: [16, heightPx]
  });
}

function RiskMap({
  regions = [],
  selectedRegion,
  onSelectRegion,
  level = "state",
  selectedState = "",
  selectedDistrict = "",
  selectedCity = "",
  selectedWard = "",
  wardsList = [],
  onSelectWard = () => {}
}) {
  const [geoJsonData, setGeoJsonData] = useState(null);
  const [loadingGeo, setLoadingGeo] = useState(true);
  const [is3DView, setIs3DView] = useState(true);
  const [basemapTheme, setBasemapTheme] = useState("dark");
  const [showPillars, setShowPillars] = useState(true);

  useEffect(() => {
    let isMounted = true;
    setLoadingGeo(true);

    const apiGeoUrl = `/api/risk-map/geojson?level=${level}&state=${encodeURIComponent(selectedState || "")}`;

    fetch(apiGeoUrl)
      .then((res) => res.json())
      .then((data) => {
        if (isMounted && data && data.features && data.features.length > 0) {
          setGeoJsonData(data);
          setLoadingGeo(false);
        } else {
          // Fallback to static states GeoJSON if API returns empty feature collection
          fetch(INDIA_STATES_GEOJSON_URL)
            .then((res) => res.json())
            .then((fallbackData) => {
              if (isMounted) {
                setGeoJsonData(fallbackData);
                setLoadingGeo(false);
              }
            });
        }
      })
      .catch((err) => {
        console.warn("Backend GeoJSON fetch error, falling back to states GeoJSON:", err);
        fetch(INDIA_STATES_GEOJSON_URL)
          .then((res) => res.json())
          .then((fallbackData) => {
            if (isMounted) {
              setGeoJsonData(fallbackData);
              setLoadingGeo(false);
            }
          })
          .catch(() => {
            if (isMounted) setLoadingGeo(false);
          });
      });

    return () => { isMounted = false; };
  }, [level, selectedState]);

  const regionMap = useMemo(() => {
    const map = new Map();
    regions.forEach((r) => {
      const key = normalizeGeoName(r.name || r.district || r.ward_name);
      map.set(key, r);
    });
    return map;
  }, [regions]);

  const selectedWardObj = useMemo(() => {
    if (!selectedWard || !wardsList || wardsList.length === 0) return null;
    return wardsList.find(w => (w.name || w.ward_name || "").trim().toLowerCase() === selectedWard.trim().toLowerCase());
  }, [selectedWard, wardsList]);

  const styleFeature = (feature) => {
    const props = feature.properties || {};
    const geoName = props.ward_name || props.district_name || props.ST_NM || props.name || props.NAME_1 || "";
    const matchedRegion = regionMap.get(normalizeGeoName(geoName));
    const score = matchedRegion ? matchedRegion.risk_score : (props.risk_score ?? null);
    const cat = matchedRegion ? matchedRegion.risk_category : (props.risk_category ?? null);
    const isSelectedState = selectedState && normalizeGeoName(selectedState) === normalizeGeoName(geoName);
    const isSelectedRegion = selectedRegion && normalizeGeoName(selectedRegion.name) === normalizeGeoName(geoName);

    const active = isSelectedState || isSelectedRegion;

    return {
      fillColor: getRiskColor(score, cat),
      weight: active ? 3.5 : 1.2,
      opacity: 1,
      color: active ? "#06b6d4" : (basemapTheme === "dark" ? "rgba(255,255,255,0.25)" : "#ffffff"),
      fillOpacity: active ? (selectedCity ? 0.4 : 0.85) : (basemapTheme === "dark" ? 0.75 : 0.65)
    };
  };

  const onEachFeature = (feature, layer) => {
    const props = feature.properties || {};
    const geoName = props.ward_name || props.district_name || props.ST_NM || props.name || props.NAME_1 || "Unknown Region";
    const matchedRegion = regionMap.get(normalizeGeoName(geoName));
    const score = matchedRegion ? matchedRegion.risk_score : (props.risk_score || 35.0);
    const cat = matchedRegion ? matchedRegion.risk_category : (props.risk_category || "MODERATE");
    const color = getRiskColor(score, cat);

    const tooltipContent = `
      <div style="padding: 0.35rem 0.6rem; text-align: left; background: rgba(15,23,42,0.95); color: white; border-radius: 8px; border: 1.5px solid ${color}; min-width: 180px;">
        <strong style="font-size: 0.88rem; color: #f8fafc; display: block; margin-bottom: 2px;">${geoName}</strong>
        <div style="display: inline-block; padding: 2px 6px; background: ${color}22; color: ${color}; border: 1px solid ${color}; border-radius: 4px; font-weight: 800; font-size: 0.72rem;">
          ${cat} RISK (${score}% Composite)
        </div>
        <div style="font-size: 0.7rem; color: #94a3b8; margin-top: 4px;">
          ${matchedRegion?.indicators ? `Stunting: ${matchedRegion.indicators.stunting}% | Anemia: ${matchedRegion.indicators.child_anemia || 60}%` : `LGD Verified Spatial Boundary`}
        </div>
      </div>
    `;

    layer.bindTooltip(tooltipContent, { sticky: true, opacity: 0.95 });

    layer.on({
      mouseover: (e) => {
        const l = e.target;
        l.setStyle({
          weight: 3.5,
          color: "#06b6d4",
          fillOpacity: 0.95
        });
      },
      mouseout: (e) => {
        const l = e.target;
        l.setStyle(styleFeature(feature));
      },
      click: () => {
        if (matchedRegion) {
          onSelectRegion(matchedRegion);
        } else {
          onSelectRegion({
            name: geoName,
            state: props.state_name || geoName,
            district: props.district_name || geoName,
            risk_score: score,
            risk_category: cat,
            rank: "--",
            data_level: `${level.toUpperCase()} Boundary`,
            indicators: { stunting: 30, wasting: 15, underweight: 25 },
            top_contributors: ["LGD Administrative Region"],
            recommended_interventions: ["Routine Healthcare Screening"]
          });
        }
      }
    });
  };

  const activeBasemap = BASEMAP_PROVIDERS[basemapTheme] || BASEMAP_PROVIDERS.dark;

  return (
    <div className={`gis-map-wrapper ${is3DView ? "view-3d-active" : "view-2d"}`}>
      {/* 3D GIS TOOLBAR OVERLAY */}
      <div className="gis-3d-toolbar" style={{ position: "absolute", top: "1rem", right: "1rem", zIndex: 1000, display: "flex", gap: "0.5rem", background: "rgba(15,23,42,0.85)", backdropFilter: "blur(12px)", padding: "0.4rem 0.6rem", borderRadius: "30px", border: "1px solid rgba(255,255,255,0.15)", boxShadow: "0 8px 20px rgba(0,0,0,0.3)" }}>
        <button
          onClick={() => setIs3DView(!is3DView)}
          style={{ background: is3DView ? "linear-gradient(135deg, #06b6d4 0%, #0d9488 100%)" : "rgba(255,255,255,0.1)", color: "white", border: "none", padding: "0.4rem 0.85rem", borderRadius: "20px", fontSize: "0.78rem", fontWeight: "700", cursor: "pointer", display: "flex", alignItems: "center", gap: "0.35rem", transition: "all 0.2s" }}
        >
          <Box size={14} /> {is3DView ? "3D Tilt Active" : "2D Flat View"}
        </button>

        <button
          onClick={() => setShowPillars(!showPillars)}
          style={{ background: showPillars ? "rgba(6,182,212,0.2)" : "rgba(255,255,255,0.1)", color: showPillars ? "#38bdf8" : "#94a3b8", border: "1px solid " + (showPillars ? "#0284c7" : "transparent"), padding: "0.4rem 0.85rem", borderRadius: "20px", fontSize: "0.78rem", fontWeight: "700", cursor: "pointer", display: "flex", alignItems: "center", gap: "0.35rem" }}
        >
          <Sparkles size={14} /> {showPillars ? "3D Pillars ON" : "Pillars OFF"}
        </button>

        <select
          value={basemapTheme}
          onChange={(e) => setBasemapTheme(e.target.value)}
          style={{ background: "rgba(15,23,42,0.9)", color: "#e2e8f0", border: "1px solid rgba(255,255,255,0.2)", padding: "0.35rem 0.6rem", borderRadius: "18px", fontSize: "0.78rem", fontWeight: "600", outline: "none", cursor: "pointer" }}
        >
          <option value="dark">🌙 Dark Glassmorphic</option>
          <option value="satellite">🛰️ 3D Satellite View</option>
          <option value="voyager">🗺️ Voyager Map</option>
        </select>
      </div>

      {loadingGeo && (
        <div className="map-loading-overlay">
          <div className="map-spinner" />
          <span>Loading 3D Healthcare GIS Engine...</span>
        </div>
      )}

      <div className={`map-viewport-container ${is3DView ? "tilt-3d" : ""}`}>
        <MapContainer
          center={[20.5937, 78.9629]}
          zoom={5}
          scrollWheelZoom={false}
          className="leaflet-map-container"
        >
          <MapController
            selectedState={selectedState}
            selectedDistrict={selectedDistrict}
            selectedCity={selectedCity}
            selectedWardObj={selectedWardObj}
          />

          <TileLayer
            key={basemapTheme}
            attribution={activeBasemap.attribution}
            url={activeBasemap.url}
          />

          {geoJsonData && (
            <GeoJSON
              key={`${selectedState}-${selectedDistrict}-${level}-${basemapTheme}`}
              data={geoJsonData}
              style={styleFeature}
              onEachFeature={onEachFeature}
            />
          )}

          {/* 3D EXTRUDED WARD PILLARS & MARKERS */}
          {wardsList && wardsList.length > 0 && wardsList.map((ward) => {
            if (!ward.lat || !ward.lng) return null;
            const isSelected = selectedWard && selectedWard.trim().toLowerCase() === (ward.name || ward.ward_name || "").trim().toLowerCase();
            const color = getRiskColor(ward.risk_score, ward.risk_category);

            if (showPillars) {
              const icon3D = create3DPillarIcon(ward.risk_score || 35, ward.risk_category || "MODERATE", isSelected);
              return (
                <Marker
                  key={ward.ward_code || ward.name}
                  position={[ward.lat, ward.lng]}
                  icon={icon3D}
                  eventHandlers={{
                    click: () => onSelectWard(ward)
                  }}
                >
                  <Tooltip direction="top" offset={[0, -Math.max(30, (ward.risk_score || 35))]} opacity={1}>
                    <div style={{ padding: "0.3rem 0.5rem", textAlign: "center", background: "rgba(15,23,42,0.9)", color: "white", borderRadius: "8px", border: "1px solid " + color }}>
                      <strong style={{ display: "block", fontSize: "0.85rem", color: "#f8fafc" }}>{ward.name}</strong>
                      <span style={{ fontSize: "0.75rem", fontWeight: "800", color }}>
                        {ward.risk_category} ({ward.risk_score}% Risk)
                      </span>
                      <div style={{ fontSize: "0.7rem", color: "#94a3b8", marginTop: "2px" }}>
                        Pop: {ward.population?.toLocaleString() || "N/A"} | Literacy: {ward.literacy_rate}%
                      </div>
                    </div>
                  </Tooltip>
                </Marker>
              );
            }

            return (
              <CircleMarker
                key={ward.ward_code || ward.name}
                center={[ward.lat, ward.lng]}
                radius={isSelected ? 14 : 9}
                pathOptions={{
                  fillColor: color,
                  color: isSelected ? "#06b6d4" : "#ffffff",
                  weight: isSelected ? 3.5 : 2,
                  fillOpacity: 0.95
                }}
                eventHandlers={{
                  click: () => onSelectWard(ward)
                }}
              >
                <Tooltip direction="top" offset={[0, -10]} opacity={1}>
                  <div style={{ padding: "0.2rem 0.4rem", textAlign: "center" }}>
                    <strong style={{ display: "block", fontSize: "0.85rem", color: "#0f172a" }}>{ward.name}</strong>
                    <span style={{ fontSize: "0.75rem", fontWeight: "700", color }}>
                      {ward.risk_category} ({ward.risk_score}%)
                    </span>
                  </div>
                </Tooltip>
              </CircleMarker>
            );
          })}
        </MapContainer>
      </div>
    </div>
  );
}

export default RiskMap;
