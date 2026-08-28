import React, { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Compass, Search, ArrowLeft, RotateCcw, Upload, X, Check,
  Scale, Layers, Activity, Filter, AlertTriangle, ShieldCheck, Database,
  ArrowRight, Globe
} from "lucide-react";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

import RiskOverviewPanel from "../components/RiskOverviewPanel";
import IndicatorSelector from "../components/IndicatorSelector";
import MapControls from "../components/MapControls";
import RiskMap from "../components/RiskMap";
import RiskLegend from "../components/RiskLegend";
import RegionDetailsDrawer from "../components/RegionDetailsDrawer";
import TopRiskAreasPanel from "../components/TopRiskAreasPanel";
import TopRiskStatesPanel from "../components/TopRiskStatesPanel";
import RiskDistributionChart from "../components/RiskDistributionChart";
import CompareModal from "../components/CompareModal";

import {
  getRiskMapData,
  getRiskMapSummary,
  getIndiaOverview,
  searchLocations,
  getStates,
  getDistricts,
  getCities,
  getWards,
  getLocationStatistics,
  getWardProfile,
  importWardDataset
} from "../services/riskMapApi";

import { toCanonicalStateName } from "../utils/geoNormalization";

import "../styles/RiskMapping.css";

function RiskMapping() {
  // Cascading 5-level location state: India -> State -> District -> Local Body -> Ward
  const [selectedState, setSelectedState] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [selectedCity, setSelectedCity] = useState("");
  const [selectedWard, setSelectedWard] = useState("");

  // Search & Hierarchical Suggestion State
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showSearchResults, setShowSearchResults] = useState(false);

  // Active Map Layers & Filters State
  const [activeIndicator, setActiveIndicator] = useState("risk_score");
  const [filterRiskLevel, setFilterRiskLevel] = useState("all");
  const [basemapTheme, setBasemapTheme] = useState("voyager");

  // Dynamic Overview & Metric Data
  const [indiaOverview, setIndiaOverview] = useState(null);
  const [summaryData, setSummaryData] = useState(null);
  const [mapData, setMapData] = useState(null);
  const [locationStats, setLocationStats] = useState(null);
  const [selectedRegion, setSelectedRegion] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Cascading Lists & Notices
  const [statesList, setStatesList] = useState([]);
  const [districtsList, setDistrictsList] = useState([]);
  const [citiesList, setCitiesList] = useState([]);
  const [wardsList, setWardsList] = useState([]);
  const [wardNotice, setWardNotice] = useState("");

  // Modals State
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [importFile, setImportFile] = useState(null);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState(null);

  // Search & Loading State
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ESCAPE KEY EVENT LISTENER TO CLOSE DRAWER
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setIsDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Synchronize URL parameters if present
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlState = params.get("state");
    const urlDistrict = params.get("district");
    if (urlState) {
      handleStateChange(urlState);
      if (urlDistrict) {
        setTimeout(() => handleDistrictChange(urlDistrict), 500);
      }
    } else {
      loadInitialData();
    }
  }, []);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      setError("");

      const [indiaRes, statesRes, summaryRes, mapRes, statsRes] = await Promise.all([
        getIndiaOverview(),
        getStates(),
        getRiskMapSummary(),
        getRiskMapData("state", filterRiskLevel, activeIndicator, searchQuery),
        getLocationStatistics({ state: "", district: "", city: "", ward: "" })
      ]);

      if (indiaRes?.success) setIndiaOverview(indiaRes);
      if (statesRes?.states) {
        const normStates = Array.from(new Set(statesRes.states.map(toCanonicalStateName))).sort();
        setStatesList(normStates);
      }
      if (summaryRes?.success) setSummaryData(summaryRes);
      if (mapRes?.success) setMapData(mapRes);
      if (statsRes?.success) setLocationStats(statsRes);

    } catch (err) {
      setError(err.message || "Failed to initialize GIS risk mapping data.");
    } finally {
      setLoading(false);
    }
  };

  // Determine current active level string
  const currentLevelLabel = useMemo(() => {
    if (selectedWard) return `Ward (${selectedWard})`;
    if (selectedCity) return `Local Body (${selectedCity})`;
    if (selectedDistrict) return `District (${selectedDistrict})`;
    if (selectedState) return `State (${toCanonicalStateName(selectedState)})`;
    return "India (National Level)";
  }, [selectedState, selectedDistrict, selectedCity, selectedWard]);

  // Dynamic filter count message
  const filterCountMessage = useMemo(() => {
    if (filterRiskLevel === "all") return null;
    const dist = summaryData?.district_risk_distribution || locationStats?.risk_distribution || {};
    const key = filterRiskLevel.toUpperCase();
    const count = dist[key] || 0;
    return `Showing ${count} ${filterRiskLevel.toUpperCase()} Risk Regions`;
  }, [filterRiskLevel, summaryData, locationStats]);

  // Step 1: State Selection Handler
  const handleStateChange = async (stateName) => {
    const canonicalState = toCanonicalStateName(stateName);
    setSelectedState(canonicalState);
    setSelectedDistrict("");
    setSelectedCity("");
    setSelectedWard("");
    setWardsList([]);
    setWardNotice("");

    if (!canonicalState) {
      loadInitialData();
      return;
    }

    try {
      setLoading(true);
      const [distRes, mapRes, statsRes] = await Promise.all([
        getDistricts(canonicalState),
        getRiskMapData("district", filterRiskLevel, activeIndicator, canonicalState),
        getLocationStatistics({ state: canonicalState })
      ]);

      if (distRes?.districts) setDistrictsList(distRes.districts);
      if (mapRes?.success) setMapData(mapRes);
      if (statsRes?.success) setLocationStats(statsRes);

      if (mapRes?.regions?.length > 0) {
        setSelectedRegion(mapRes.regions[0]);
        setIsDrawerOpen(true);
      }
    } catch (err) {
      setError(err.message || "Error loading district data for " + canonicalState);
    } finally {
      setLoading(false);
    }
  };

  // Step 2: District Selection Handler
  const handleDistrictChange = async (districtName) => {
    setSelectedDistrict(districtName);
    setSelectedCity("");
    setSelectedWard("");
    setWardsList([]);
    setWardNotice("");

    if (!districtName) {
      handleStateChange(selectedState);
      return;
    }

    try {
      setLoading(true);
      const [citiesRes, statsRes] = await Promise.all([
        getCities(districtName),
        getLocationStatistics({ state: selectedState, district: districtName })
      ]);

      const lbs = citiesRes?.local_bodies || citiesRes?.cities || [];
      setCitiesList(lbs);
      if (lbs.length > 0) {
        setWardNotice("");
      } else if (citiesRes && !citiesRes.ward_data_available) {
        setWardNotice(citiesRes.message || "Official ward dataset not currently available for this district.");
      }
      if (statsRes?.success) setLocationStats(statsRes);

      const matched = mapData?.regions?.find(r => (r.name || r.district || "").toLowerCase() === districtName.toLowerCase());
      if (matched) {
        setSelectedRegion(matched);
        setIsDrawerOpen(true);
      }

    } catch (err) {
      setError(err.message || "Error loading cities for " + districtName);
    } finally {
      setLoading(false);
    }
  };

  // Step 3: Local Body Selection Handler
  const handleCityChange = async (cityName) => {
    setSelectedCity(cityName);
    setSelectedWard("");

    if (!cityName) {
      handleDistrictChange(selectedDistrict);
      return;
    }

    try {
      setLoading(true);
      const [wardRes, statsRes] = await Promise.all([
        getWards(cityName),
        getLocationStatistics({ state: selectedState, district: selectedDistrict, city: cityName })
      ]);

      if (wardRes) {
        if (wardRes.ward_data_available && wardRes.wards?.length > 0) {
          setWardsList(wardRes.wards);
          setWardNotice("");
        } else {
          setWardsList([]);
          setWardNotice(wardRes.message || "Official ward dataset not currently available.");
        }
      }

      if (statsRes?.success) setLocationStats(statsRes);

    } catch (err) {
      setError(err.message || "Error loading ward data for " + cityName);
    } finally {
      setLoading(false);
    }
  };

  // Step 4: Ward Selection Handler
  const handleWardChange = async (wardName) => {
    setSelectedWard(wardName);

    if (!wardName) {
      handleCityChange(selectedCity);
      return;
    }

    try {
      setLoading(true);
      const [statsRes, profileRes] = await Promise.all([
        getLocationStatistics({
          state: selectedState,
          district: selectedDistrict,
          city: selectedCity,
          ward: wardName
        }),
        getWardProfile(selectedCity, wardName)
      ]);

      if (statsRes?.success) setLocationStats(statsRes);
      if (profileRes?.profile) {
        setSelectedRegion(profileRes.profile);
        setIsDrawerOpen(true);
      }

    } catch (err) {
      setError(err.message || "Error loading ward profile for " + wardName);
    } finally {
      setLoading(false);
    }
  };

  // Drill-down action callback from RegionDetailsDrawer
  const handleDrillDownFromDrawer = (targetLevel, targetName) => {
    if (targetLevel === "district") {
      handleStateChange(targetName || selectedState);
    } else if (targetLevel === "local_body") {
      handleDistrictChange(targetName || selectedDistrict);
    } else if (targetLevel === "ward") {
      handleCityChange(targetName || selectedCity);
    }
  };

  // ← Back Button Handler: Moves up one step in the hierarchy
  const handleGoBack = () => {
    if (selectedWard) {
      handleCityChange(selectedCity);
    } else if (selectedCity) {
      handleDistrictChange(selectedDistrict);
    } else if (selectedDistrict) {
      handleStateChange(selectedState);
    } else if (selectedState) {
      handleResetMap();
    }
  };

  const handleResetMap = () => {
    setSelectedState("");
    setSelectedDistrict("");
    setSelectedCity("");
    setSelectedWard("");
    setSearchQuery("");
    setWardsList([]);
    setWardNotice("");
    setSelectedRegion(null);
    setIsDrawerOpen(false);
    loadInitialData();
  };

  const handleSearchInput = async (query) => {
    setSearchQuery(query);
    if (!query || query.trim().length < 2) {
      setSearchResults([]);
      setShowSearchResults(false);
      return;
    }

    try {
      setIsSearching(true);
      const res = await searchLocations(query);
      if (res && res.success) {
        setSearchResults(res.results || []);
        setShowSearchResults(true);
      }
    } catch (err) {
      console.warn("Search failed:", err);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSearchResultClick = (item) => {
    setShowSearchResults(false);
    setSearchQuery(item.name);

    if (item.type === "State") {
      handleStateChange(item.state);
    } else if (item.type === "District") {
      setSelectedState(toCanonicalStateName(item.state));
      handleDistrictChange(item.district);
    } else if (item.type === "Ward") {
      setSelectedState(toCanonicalStateName(item.state));
      setSelectedDistrict(item.district);
      if (item.local_body) setSelectedCity(item.local_body);
      handleWardChange(item.ward_code || item.ward);
    }
  };

  const handleFileUploadAndImport = async () => {
    if (!importFile) return;
    try {
      setImporting(true);
      setImportResult(null);
      const res = await importWardDataset(importFile);
      setImportResult(res);
      if (res.success) {
        loadInitialData();
      }
    } catch (err) {
      setImportResult({ success: false, message: err.message || "Import failed." });
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="dashboard-app-layout">
      <Sidebar />

      <main className="dashboard-main-content">
        <Navbar
          title="NUTRIMAP — Malnutrition Risk Intelligence Map"
          description="Explore nutrition risk across India — from state to ward (NFHS-5 & GoI LGD Directory)"
        />

        <div className="risk-map-page-container" style={{ padding: "1.5rem 2rem", display: "flex", flexDirection: "column", gap: "1.5rem" }}>

          {/* TOP COMMAND HEADER */}
          <div className="risk-map-header-card" style={{ background: "#ffffff", borderRadius: "16px", padding: "1.5rem 2rem", border: "1px solid #e2e8f0", boxShadow: "0 4px 12px rgba(0,0,0,0.03)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.2rem" }}>
                <Compass size={20} color="#0d9488" />
                <span style={{ fontSize: "0.8rem", fontWeight: "800", color: "#0d9488", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  NUTRIMAP • Malnutrition Risk Intelligence System
                </span>
              </div>
              <h1 style={{ fontSize: "1.6rem", fontWeight: "800", color: "#0f172a", margin: 0 }}>
                Explore Nutrition Risk Across India — From State to Ward
              </h1>
            </div>

            <div style={{ display: "flex", gap: "0.75rem" }}>
              <button
                onClick={() => setShowCompareModal(true)}
                style={{ background: "#f1f5f9", color: "#0f172a", border: "1px solid #cbd5e1", padding: "0.6rem 1.2rem", borderRadius: "20px", fontSize: "0.85rem", fontWeight: "700", cursor: "pointer", display: "flex", alignItems: "center", gap: "0.4rem" }}
              >
                <Scale size={16} color="#0d9488" /> Compare Regions
              </button>

              <button
                onClick={() => setShowImportModal(true)}
                style={{ background: "#0f766e", color: "white", border: "none", padding: "0.6rem 1.2rem", borderRadius: "20px", fontSize: "0.85rem", fontWeight: "700", cursor: "pointer", display: "flex", alignItems: "center", gap: "0.4rem" }}
              >
                <Upload size={16} /> Admin LGD Ward Import
              </button>
            </div>
          </div>

          {/* DYNAMIC RISK OVERVIEW PANEL (FLOATING KPI CARDS OVERLAY) */}
          <RiskOverviewPanel
            indiaOverview={indiaOverview}
            summaryData={summaryData}
            currentLevel={currentLevelLabel}
            selectedState={selectedState}
            selectedDistrict={selectedDistrict}
            locationStats={locationStats}
          />

          {/* HIERARCHICAL NAV & INDICATOR SELECTION BAR */}
          <div style={{ background: "#ffffff", padding: "1.25rem 1.5rem", borderRadius: "16px", border: "1px solid #e2e8f0", boxShadow: "0 2px 8px rgba(0,0,0,0.02)", display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
              {/* BACK BUTTON & CURRENT LEVEL BADGE */}
              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                {(selectedState || selectedDistrict || selectedCity || selectedWard) && (
                  <button
                    onClick={handleGoBack}
                    style={{ background: "#f1f5f9", border: "1px solid #cbd5e1", borderRadius: "8px", padding: "0.45rem 0.85rem", fontSize: "0.85rem", fontWeight: "700", color: "#0f172a", cursor: "pointer", display: "flex", alignItems: "center", gap: "0.35rem" }}
                  >
                    <ArrowLeft size={16} /> ← Back
                  </button>
                )}

                <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                  <span style={{ fontSize: "0.78rem", fontWeight: "700", color: "#64748b", textTransform: "uppercase" }}>Current Level:</span>
                  <span style={{ fontSize: "0.85rem", fontWeight: "800", background: "#e0f2fe", color: "#0369a1", padding: "3px 10px", borderRadius: "12px", border: "1px solid #bae6fd" }}>
                    {currentLevelLabel}
                  </span>
                </div>

                {filterCountMessage && (
                  <span style={{ fontSize: "0.8rem", fontWeight: "800", color: "#dc2626", background: "#fef2f2", padding: "3px 10px", borderRadius: "12px", border: "1px solid #fecdd3" }}>
                    {filterCountMessage}
                  </span>
                )}
              </div>

              {/* UNIFIED GEOGRAPHIC SEARCH */}
              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", position: "relative" }}>
                <div className="filter-search-box" style={{ position: "relative" }}>
                  <Search size={16} color="#64748b" />
                  <input
                    type="text"
                    placeholder="Search state, district, local body or ward..."
                    value={searchQuery}
                    onChange={(e) => handleSearchInput(e.target.value)}
                    onFocus={() => { if (searchResults.length > 0) setShowSearchResults(true); }}
                  />

                  {/* SEARCH SUGGESTIONS DROPDOWN */}
                  {showSearchResults && searchResults.length > 0 && (
                    <div style={{
                      position: "absolute",
                      top: "110%",
                      right: 0,
                      left: 0,
                      background: "#ffffff",
                      border: "1px solid #cbd5e1",
                      borderRadius: "12px",
                      boxShadow: "0 10px 25px rgba(0,0,0,0.15)",
                      zIndex: 2000,
                      maxHeight: "260px",
                      overflowY: "auto"
                    }}>
                      {searchResults.map((item) => (
                        <div
                          key={item.id}
                          onClick={() => handleSearchResultClick(item)}
                          style={{
                            padding: "0.6rem 0.85rem",
                            borderBottom: "1px solid #f1f5f9",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            justify: "space-between",
                            fontSize: "0.85rem"
                          }}
                        >
                          <div>
                            <strong style={{ color: "#0f172a", display: "block" }}>{item.name}</strong>
                            <span style={{ fontSize: "0.72rem", color: "#64748b" }}>
                              {item.state} {item.district ? `› ${item.district}` : ""}
                            </span>
                          </div>
                          <span style={{ fontSize: "0.7rem", fontWeight: "800", padding: "2px 8px", borderRadius: "12px", background: item.type === "State" ? "#e0f2fe" : "#fef3c7", color: item.type === "State" ? "#0369a1" : "#b45309" }}>
                            {item.type}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  onClick={handleResetMap}
                  style={{ background: "#f1f5f9", border: "1px solid #cbd5e1", borderRadius: "8px", padding: "0.45rem 0.85rem", fontSize: "0.85rem", fontWeight: "700", color: "#334155", cursor: "pointer", display: "flex", alignItems: "center", gap: "0.4rem" }}
                >
                  <RotateCcw size={14} /> ⌖ Reset Map
                </button>
              </div>
            </div>

            {/* CLICKABLE 5-TIER BREADCRUMB TRAIL */}
            <div className="risk-breadcrumb-bar" style={{ background: "#f8fafc", padding: "0.6rem 1rem", borderRadius: "10px", border: "1px solid #e2e8f0", fontSize: "0.85rem", fontWeight: "600", display: "flex", alignItems: "center", gap: "0.4rem", flexWrap: "wrap" }}>
              <span style={{ color: "#64748b" }}>Breadcrumbs:</span>
              <button onClick={handleResetMap} style={{ background: "none", border: "none", color: "#0d9488", fontWeight: "700", cursor: "pointer", padding: 0 }}>
                🇮🇳 INDIA
              </button>

              {selectedState && (
                <>
                  <span style={{ color: "#94a3b8" }}>&gt;</span>
                  <button onClick={() => handleStateChange(selectedState)} style={{ background: "none", border: "none", color: selectedDistrict ? "#0d9488" : "#0f172a", fontWeight: "700", cursor: "pointer", padding: 0 }}>
                    {selectedState.toUpperCase()}
                  </button>
                </>
              )}

              {selectedDistrict && (
                <>
                  <span style={{ color: "#94a3b8" }}>&gt;</span>
                  <button onClick={() => handleDistrictChange(selectedDistrict)} style={{ background: "none", border: "none", color: selectedCity ? "#0d9488" : "#0f172a", fontWeight: "700", cursor: "pointer", padding: 0 }}>
                    {selectedDistrict.toUpperCase()}
                  </button>
                </>
              )}

              {selectedCity && (
                <>
                  <span style={{ color: "#94a3b8" }}>&gt;</span>
                  <button onClick={() => handleCityChange(selectedCity)} style={{ background: "none", border: "none", color: selectedWard ? "#0d9488" : "#0f172a", fontWeight: "700", cursor: "pointer", padding: 0 }}>
                    LOCAL BODIES ({selectedCity.toUpperCase()})
                  </button>
                </>
              )}

              {selectedWard && (
                <>
                  <span style={{ color: "#94a3b8" }}>&gt;</span>
                  <span style={{ color: "#0f172a", fontWeight: "800" }}>
                    WARD ({selectedWard.toUpperCase()})
                  </span>
                </>
              )}
            </div>

            {/* MAP INDICATOR METRIC SELECTOR */}
            <IndicatorSelector
              activeIndicator={activeIndicator}
              onSelectIndicator={(ind) => setActiveIndicator(ind)}
            />

            {/* 4-STEP CASCADING SELECTORS */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem" }}>
              <div>
                <label style={{ fontSize: "0.75rem", fontWeight: "700", color: "#64748b", display: "block", marginBottom: "0.25rem" }}>State</label>
                <select
                  value={selectedState}
                  onChange={(e) => handleStateChange(e.target.value)}
                  style={{ width: "100%", padding: "0.55rem 0.8rem", borderRadius: "10px", border: "1px solid #cbd5e1", fontSize: "0.9rem", fontWeight: "600" }}
                >
                  <option value="">All States (36)</option>
                  {statesList.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              <div>
                <label style={{ fontSize: "0.75rem", fontWeight: "700", color: "#64748b", display: "block", marginBottom: "0.25rem" }}>District</label>
                <select
                  value={selectedDistrict}
                  onChange={(e) => handleDistrictChange(e.target.value)}
                  disabled={!selectedState}
                  style={{ width: "100%", padding: "0.55rem 0.8rem", borderRadius: "10px", border: "1px solid #cbd5e1", fontSize: "0.9rem", fontWeight: "600" }}
                >
                  <option value="">{selectedState ? "Select District..." : "Select State First"}</option>
                  {districtsList.map(d => <option key={d.name} value={d.name}>{d.name}</option>)}
                </select>
              </div>

              <div>
                <label style={{ fontSize: "0.75rem", fontWeight: "700", color: "#64748b", display: "block", marginBottom: "0.25rem" }}>Local Body (LGD)</label>
                <select
                  value={selectedCity}
                  onChange={(e) => handleCityChange(e.target.value)}
                  disabled={!selectedDistrict}
                  style={{ width: "100%", padding: "0.55rem 0.8rem", borderRadius: "10px", border: "1px solid #cbd5e1", fontSize: "0.9rem", fontWeight: "600" }}
                >
                  <option value="">{selectedDistrict ? (citiesList.length > 0 ? "Select Local Body..." : "Local Body Data Pending") : "Select District First"}</option>
                  {citiesList.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
                </select>
              </div>

              <div>
                <label style={{ fontSize: "0.75rem", fontWeight: "700", color: "#64748b", display: "block", marginBottom: "0.25rem" }}>Ward</label>
                <select
                  value={selectedWard}
                  onChange={(e) => handleWardChange(e.target.value)}
                  disabled={!selectedCity || wardsList.length === 0}
                  style={{ width: "100%", padding: "0.55rem 0.8rem", borderRadius: "10px", border: "1px solid #cbd5e1", fontSize: "0.9rem", fontWeight: "600" }}
                >
                  <option value="">{!selectedCity ? "Select Local Body First" : (wardsList.length > 0 ? "Select Ward..." : "No Wards Ingested")}</option>
                  {wardsList.map(w => <option key={w.ward_code || w.name} value={w.ward_code || w.name}>{w.ward_name || w.name}</option>)}
                </select>
              </div>
            </div>

            {wardNotice && (
              <div style={{ background: "#fffbe6", border: "1px solid #ffe58f", color: "#873800", padding: "0.6rem 1rem", borderRadius: "8px", fontSize: "0.85rem" }}>
                ⚠️ {wardNotice}
              </div>
            )}
          </div>

          {/* MAIN GIS MAP & RIGHT STATE/DISTRICT REGION DETAILS DRAWER */}
          <div style={{ display: "grid", gridTemplateColumns: isDrawerOpen ? "1fr 380px" : "1fr", gap: "1.5rem", transition: "all 0.3s ease" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <RiskMap
                regions={mapData?.regions || []}
                selectedRegion={selectedRegion}
                onSelectRegion={(reg) => {
                  setSelectedRegion(reg);
                  setIsDrawerOpen(true);
                  if (!reg) return;
                  const rawName = (reg.name || reg.state || reg.district || "").trim();
                  if (!rawName) return;

                  if (!selectedState) {
                    const matchedState = statesList.find(s => s.toLowerCase() === rawName.toLowerCase()) || rawName;
                    handleStateChange(matchedState);
                  } else if (selectedState && !selectedDistrict) {
                    const matchedDist = districtsList.find(d => (d.name || d).toLowerCase() === rawName.toLowerCase());
                    const distName = matchedDist ? (matchedDist.name || matchedDist) : rawName;
                    handleDistrictChange(distName);
                  }
                }}
                onClearSelection={() => {
                  setSelectedRegion(null);
                  setIsDrawerOpen(false);
                }}
                level={selectedState ? "district" : "state"}
                selectedState={selectedState}
                selectedDistrict={selectedDistrict}
                selectedCity={selectedCity}
                selectedWard={selectedWard}
                wardsList={wardsList}
                onSelectWard={(wardObj) => {
                  if (wardObj && wardObj.name) handleWardChange(wardObj.name);
                }}
                activeIndicator={activeIndicator}
                filterRiskLevel={filterRiskLevel}
                basemapTheme={basemapTheme}
              />

              <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: "1rem" }}>
                <RiskLegend
                  activeFilter={filterRiskLevel}
                  onSelectFilter={(tier) => setFilterRiskLevel(tier)}
                />
                <MapControls
                  onZoomIn={() => {}}
                  onZoomOut={() => {}}
                  onResetView={handleResetMap}
                  onFitSelection={() => {}}
                  basemapTheme={basemapTheme}
                  onSelectBasemap={(theme) => setBasemapTheme(theme)}
                />
              </div>
            </div>

            {isDrawerOpen && (
              <div>
                <RegionDetailsDrawer
                  region={selectedRegion}
                  isOpen={isDrawerOpen}
                  onClose={() => {
                    setIsDrawerOpen(false);
                    setSelectedRegion(null);
                  }}
                  onDrillDown={handleDrillDownFromDrawer}
                />
              </div>
            )}
          </div>

          {/* LOWER ANALYTICS & HIGH-RISK PRIORITY AREAS PANEL */}
          <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
            <TopRiskStatesPanel
              statesList={statesList}
              mapRegions={mapData?.regions || []}
              onSelectState={(stName) => handleStateChange(stName)}
            />

            <TopRiskAreasPanel
              topAreas={summaryData?.top_10_high_risk_districts || []}
              onSelectArea={(area) => {
                if (area.state) setSelectedState(toCanonicalStateName(area.state));
                if (area.district) handleDistrictChange(area.district);
              }}
            />

            <div style={{ display: "grid", gridTemplateColumns: "360px 1fr", gap: "1.5rem" }}>
              <RiskDistributionChart distribution={locationStats?.risk_distribution} />

              <div style={{ background: "#ffffff", borderRadius: "16px", padding: "1.5rem", border: "1px solid #e2e8f0", display: "flex", flexDirection: "column", justifyContent: "center" }}>
                <h3 style={{ fontSize: "1.1rem", fontWeight: "800", color: "#0f172a", margin: "0 0 0.5rem 0" }}>
                  DATA & METHODOLOGY SOURCES
                </h3>
                <p style={{ margin: "0 0 1rem 0", color: "#64748b", fontSize: "0.85rem", lineHeight: "1.5" }}>
                  NutriMap ingests official <strong>NFHS-5 (2019–2021)</strong> national health survey metrics coupled with the Government of India <strong>Local Government Directory (LGD)</strong> administrative hierarchy across 36 States/UTs, 707 Districts, 2,796 Local Bodies, and 13,433 Wards.
                </p>
                <div style={{ display: "flex", gap: "1.5rem", fontSize: "0.82rem", color: "#1e293b", fontWeight: "700" }}>
                  <div>✓ 36 States/UTs Mapped</div>
                  <div>✓ 707 Districts Mapped</div>
                  <div>✓ All-India LGD Ingestion Pipeline Active</div>
                </div>
              </div>
            </div>
          </div>

          {/* DATA SOURCES & METHODOLOGY FOOTER DISCLAIMER */}
          <div style={{ textAlign: "center", fontSize: "0.8rem", color: "#64748b", borderTop: "1px solid #e2e8f0", paddingTop: "1.25rem", margin: "1rem 0" }}>
            <p style={{ margin: 0, lineHeight: "1.5" }}>
              <strong>NutriMap Public-Health Decision-Support Disclaimer:</strong> NFHS-5 nutrition indicators are available at state/district level. Ward-level outputs are contextual/model-derived estimates based on available administrative and demographic data and should not be interpreted as direct NFHS-5 ward measurements. NutriMap does not replace clinical diagnosis or professional medical advice.
            </p>
          </div>
        </div>
      </main>

      {/* COMPARE REGIONS MODAL */}
      <CompareModal
        isOpen={showCompareModal}
        onClose={() => setShowCompareModal(false)}
        statesList={statesList}
        mapRegions={mapData?.regions || []}
      />

      {/* ADMIN LGD WARD IMPORT MODAL */}
      {showImportModal && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(15,23,42,0.6)", backdropFilter: "blur(4px)", zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" }}>
          <div style={{ background: "#ffffff", borderRadius: "20px", padding: "2rem", width: "100%", maxWidth: "580px", boxShadow: "0 20px 25px -5px rgba(0,0,0,0.1)", position: "relative" }}>
            <button
              onClick={() => { setShowImportModal(false); setImportResult(null); setImportFile(null); }}
              style={{ position: "absolute", top: "1.25rem", right: "1.25rem", background: "#f1f5f9", border: "none", borderRadius: "50%", width: "32px", height: "32px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}
            >
              <X size={18} color="#64748b" />
            </button>

            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "#0d9488", fontSize: "0.8rem", fontWeight: "800", textTransform: "uppercase" }}>
              <Upload size={16} /> Admin Data Ingestion
            </div>

            <h2 style={{ margin: "0.4rem 0 0.2rem 0", fontSize: "1.4rem", fontWeight: "800", color: "#0f172a" }}>
              Import Official GoI LGD Ward Dataset
            </h2>
            <p style={{ margin: "0 0 1.25rem 0", color: "#64748b", fontSize: "0.85rem" }}>
              Upload the official Government of India Local Government Directory (LGD) ward dataset (CSV, XLSX, or JSON) to populate ward administrative boundaries across India.
            </p>

            <div style={{ border: "2px dashed #cbd5e1", borderRadius: "12px", padding: "1.5rem", textAlign: "center", background: "#f8fafc", marginBottom: "1.25rem" }}>
              <input
                type="file"
                accept=".csv, .xlsx, .xls, .json"
                onChange={(e) => setImportFile(e.target.files[0])}
                style={{ display: "none" }}
                id="lgd-file-input"
              />
              <label htmlFor="lgd-file-input" style={{ cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: "0.5rem" }}>
                <Upload size={32} color="#0d9488" />
                <span style={{ fontWeight: "700", color: "#0f172a", fontSize: "0.9rem" }}>
                  {importFile ? importFile.name : "Click to select CSV / XLSX / JSON file"}
                </span>
                <span style={{ fontSize: "0.75rem", color: "#64748b" }}>
                  Mandatory LGD Columns: state_name, district_name, local_body_name, ward_code, ward_name
                </span>
              </label>
            </div>

            {importResult && (
              <div style={{ background: importResult.success ? "#f0fdf4" : "#fef2f2", border: `1px solid ${importResult.success ? "#86efac" : "#fecdd3"}`, padding: "0.8rem 1rem", borderRadius: "10px", marginBottom: "1.25rem", fontSize: "0.85rem", color: importResult.success ? "#166534" : "#991b1b" }}>
                <strong>{importResult.success ? "Ingestion Successful!" : "Ingestion Notice"}</strong>
                <p style={{ margin: "0.2rem 0 0 0" }}>{importResult.message}</p>
                {importResult.metrics && (
                  <div style={{ marginTop: "0.5rem", fontSize: "0.75rem", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.4rem" }}>
                    <div>New Imported: <strong>{importResult.metrics.new_imported_wards}</strong></div>
                    <div>Duplicates Detected: <strong>{importResult.metrics.duplicate_codes_detected}</strong></div>
                    <div>Matched NFHS-5 Districts: <strong>{importResult.metrics.matched_districts_with_nfhs5}</strong></div>
                    <div>Unmatched Districts: <strong>{importResult.metrics.unmatched_districts_count}</strong></div>
                  </div>
                )}
              </div>
            )}

            <div style={{ display: "flex", gap: "0.75rem" }}>
              <button
                onClick={handleFileUploadAndImport}
                disabled={!importFile || importing}
                style={{ flex: 1, background: importFile ? "#0d9488" : "#94a3b8", color: "white", border: "none", padding: "0.75rem", borderRadius: "10px", fontWeight: "700", fontSize: "0.9rem", cursor: importFile ? "pointer" : "not-allowed", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.4rem" }}
              >
                {importing ? "Validating & Ingesting..." : "Validate & Import Ward Dataset"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default RiskMapping;
