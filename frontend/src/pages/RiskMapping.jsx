import React, { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Map, Search, Filter, RefreshCw, AlertTriangle, ShieldCheck, Database,
  ChevronRight, MapPin, Layers, Stethoscope, AlertCircle, Info, RotateCcw,
  Eye, CheckCircle2, Activity, Users, FileCheck, CalendarCheck, X, Upload, Check
} from "lucide-react";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

import RiskStats from "../components/RiskStats";
import RiskMap from "../components/RiskMap";
import RiskLegend from "../components/RiskLegend";
import RegionDetails from "../components/RegionDetails";
import RiskDistributionChart from "../components/RiskDistributionChart";

import {
  getRiskMapData,
  getRiskMapSummary,
  getStates,
  getDistricts,
  getCities,
  getWards,
  getLocationStatistics,
  getWardProfile,
  importWardDataset
} from "../services/riskMapApi";

import "../styles/RiskMapping.css";

function RiskMapping() {
  // Cascading location state
  const [selectedState, setSelectedState] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [selectedCity, setSelectedCity] = useState("");
  const [selectedWard, setSelectedWard] = useState("");

  // Lists & Notifications
  const [statesList, setStatesList] = useState([]);
  const [districtsList, setDistrictsList] = useState([]);
  const [citiesList, setCitiesList] = useState([]);
  const [wardsList, setWardsList] = useState([]);
  const [wardNotice, setWardNotice] = useState("");

  // Admin Import Modal state
  const [showImportModal, setShowImportModal] = useState(false);
  const [importFile, setImportFile] = useState(null);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState(null);

  // Filters & Search
  const [riskLevel, setRiskLevel] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Analytics data
  const [mapData, setMapData] = useState(null);
  const [summaryData, setSummaryData] = useState(null);
  const [locationStats, setLocationStats] = useState(null);
  const [selectedRegion, setSelectedRegion] = useState(null);
  const [wardProfileData, setWardProfileData] = useState(null);
  const [showWardModal, setShowWardModal] = useState(false);

  // UI state
  const [loading, setLoading] = useState(true);
  const [loadingWard, setLoadingWard] = useState(false);
  const [error, setError] = useState("");

  // Load initial states and summary
  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      setError("");

      const [statesRes, summaryRes, mapRes, statsRes] = await Promise.all([
        getStates(),
        getRiskMapSummary(),
        getRiskMapData("state", riskLevel, "all", searchQuery),
        getLocationStatistics({ state: "", district: "", city: "", ward: "" })
      ]);

      if (statesRes?.states) setStatesList(statesRes.states);
      if (summaryRes?.success) setSummaryData(summaryRes);
      if (mapRes?.success) setMapData(mapRes);
      if (statsRes?.success) setLocationStats(statsRes);

    } catch (err) {
      setError(err.message || "Failed to initialize GIS risk mapping data.");
    } finally {
      setLoading(false);
    }
  };

  // Step 1: State Selection Handler
  const handleStateChange = async (stateName) => {
    setSelectedState(stateName);
    setSelectedDistrict("");
    setSelectedCity("");
    setSelectedWard("");
    setWardsList([]);
    setWardNotice("");
    setWardProfileData(null);

    if (!stateName) {
      loadInitialData();
      return;
    }

    try {
      setLoading(true);
      const [distRes, mapRes, statsRes] = await Promise.all([
        getDistricts(stateName),
        getRiskMapData("district", riskLevel, "all", stateName),
        getLocationStatistics({ state: stateName })
      ]);

      if (distRes?.districts) setDistrictsList(distRes.districts);
      if (mapRes?.success) setMapData(mapRes);
      if (statsRes?.success) setLocationStats(statsRes);

      if (mapRes?.regions?.length > 0) {
        setSelectedRegion(mapRes.regions[0]);
      }
    } catch (err) {
      setError(err.message || "Error loading district data for " + stateName);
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
    setWardProfileData(null);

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

      const matched = mapData?.regions?.find(r => r.name.toLowerCase() === districtName.toLowerCase());
      if (matched) setSelectedRegion(matched);

    } catch (err) {
      setError(err.message || "Error loading cities for " + districtName);
    } finally {
      setLoading(false);
    }
  };

  // Step 3: City / Local Body Selection Handler
  const handleCityChange = async (cityName) => {
    setSelectedCity(cityName);
    setSelectedWard("");
    setWardProfileData(null);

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
          setWardNotice(wardRes.message || "Official ward dataset not currently available. Operating at District NFHS-5 level.");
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
      setWardProfileData(null);
      handleCityChange(selectedCity);
      return;
    }

    try {
      setLoadingWard(true);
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
      if (profileRes?.success) setWardProfileData(profileRes.profile);

    } catch (err) {
      setError(err.message || "Error loading ward profile for " + wardName);
    } finally {
      setLoadingWard(false);
    }
  };

  const handleSelectWardFromMap = (wardObj) => {
    if (!wardObj || !wardObj.name) return;
    handleWardChange(wardObj.name);
  };

  const handleResetMap = () => {
    setSelectedState("");
    setSelectedDistrict("");
    setSelectedCity("");
    setSelectedWard("");
    setSearchQuery("");
    setWardsList([]);
    setWardNotice("");
    setWardProfileData(null);
    loadInitialData();
  };

  const handleSearchSelect = (term) => {
    if (!term) return;
    const lower = term.toLowerCase();

    const matchedWard = wardsList.find(w => (w.name || "").toLowerCase().includes(lower));
    if (matchedWard) {
      handleWardChange(matchedWard.name);
      setSearchQuery("");
      return;
    }

    const matchedState = statesList.find(s => s.toLowerCase().includes(lower));
    if (matchedState) {
      handleStateChange(matchedState);
      setSearchQuery("");
      return;
    }

    const matchedRegion = mapData?.regions?.find(r => r.name.toLowerCase().includes(lower));
    if (matchedRegion) {
      setSelectedRegion(matchedRegion);
      if (matchedRegion.state) handleStateChange(matchedRegion.state);
      setSearchQuery("");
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

  const counts = summaryData?.counts || {};
  const wardStatus = summaryData?.ward_data_status || {};

  return (
    <div className="dashboard-app-layout">
      <Sidebar />

      <main className="dashboard-main-content">
        <Navbar
          title="Malnutrition Risk Mapping"
          description="Geospatial nutrition risk decision support: NFHS-5 District Indicators + GoI LGD Wards"
        />

        <div className="risk-map-page-container">
          {/* TOP HEADER BANNER */}
          <div className="risk-map-header-card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
            <div>
              <h1 style={{ display: "flex", alignItems: "center", gap: "0.5rem", margin: 0 }}>
                <Map size={28} /> All-India Ward-Level Malnutrition Risk Mapping
              </h1>
              <p style={{ margin: "0.4rem 0 0 0" }}>
                Multi-level healthcare GIS mapping: District NFHS-5 factsheets combined with Government of India LGD Ward boundary framework.
              </p>
            </div>
            <div className="header-badge-group" style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
              <div style={{ background: "rgba(255,255,255,0.15)", padding: "0.5rem 1rem", borderRadius: "30px", fontSize: "0.85rem", fontWeight: "600", display: "flex", alignItems: "center", gap: "0.4rem" }}>
                <Database size={16} />
                <span>NFHS-5 Factsheet Active</span>
              </div>
              <button
                onClick={() => setShowImportModal(true)}
                style={{ background: "#0d9488", color: "white", border: "none", padding: "0.5rem 1rem", borderRadius: "30px", fontSize: "0.85rem", fontWeight: "700", cursor: "pointer", display: "flex", alignItems: "center", gap: "0.4rem", boxShadow: "0 2px 8px rgba(0,0,0,0.15)" }}
              >
                <Upload size={16} /> Admin LGD Ward Import
              </button>
            </div>
          </div>

          {/* OVERVIEW SUMMARY CARDS */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "1rem", margin: "1rem 0" }}>
            <div style={{ background: "#ffffff", padding: "1rem", borderRadius: "12px", border: "1px solid #e2e8f0", boxShadow: "0 2px 6px rgba(0,0,0,0.02)" }}>
              <span style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: "700", textTransform: "uppercase" }}>States / UTs</span>
              <h3 style={{ margin: "0.2rem 0 0 0", fontSize: "1.5rem", color: "#0f172a", fontWeight: "800" }}>{counts.states || 36}</h3>
              <span style={{ fontSize: "0.7rem", color: "#16a34a", fontWeight: "600" }}>NFHS-5 Active</span>
            </div>

            <div style={{ background: "#ffffff", padding: "1rem", borderRadius: "12px", border: "1px solid #e2e8f0", boxShadow: "0 2px 6px rgba(0,0,0,0.02)" }}>
              <span style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: "700", textTransform: "uppercase" }}>Districts</span>
              <h3 style={{ margin: "0.2rem 0 0 0", fontSize: "1.5rem", color: "#0f172a", fontWeight: "800" }}>{counts.districts || 699}</h3>
              <span style={{ fontSize: "0.7rem", color: "#16a34a", fontWeight: "600" }}>NFHS-5 Active</span>
            </div>

            <div style={{ background: "#ffffff", padding: "1rem", borderRadius: "12px", border: "1px solid #e2e8f0", boxShadow: "0 2px 6px rgba(0,0,0,0.02)" }}>
              <span style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: "700", textTransform: "uppercase" }}>Local Bodies</span>
              <h3 style={{ margin: "0.2rem 0 0 0", fontSize: "1.5rem", color: counts.local_bodies > 0 ? "#0f172a" : "#64748b", fontWeight: "800" }}>
                {counts.local_bodies || 0}
              </h3>
              <span style={{ fontSize: "0.7rem", color: counts.local_bodies > 0 ? "#16a34a" : "#d97706", fontWeight: "700" }}>
                {counts.local_bodies > 0 ? "LGD Ingested" : "LGD Import Pending"}
              </span>
            </div>

            <div style={{ background: "#ffffff", padding: "1rem", borderRadius: "12px", border: "1px solid #e2e8f0", boxShadow: "0 2px 6px rgba(0,0,0,0.02)" }}>
              <span style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: "700", textTransform: "uppercase" }}>Wards</span>
              <h3 style={{ margin: "0.2rem 0 0 0", fontSize: "1.5rem", color: counts.wards > 0 ? "#0f172a" : "#64748b", fontWeight: "800" }}>
                {counts.wards || 0}
              </h3>
              <span style={{ fontSize: "0.7rem", color: counts.wards > 0 ? "#16a34a" : "#d97706", fontWeight: "700" }}>
                {counts.wards > 0 ? "LGD Ingested" : "LGD Import Pending"}
              </span>
            </div>

            <div style={{ background: "#ffffff", padding: "1rem", borderRadius: "12px", border: "1px solid #e2e8f0", boxShadow: "0 2px 6px rgba(0,0,0,0.02)" }}>
              <span style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: "700", textTransform: "uppercase" }}>High Risk Districts</span>
              <h3 style={{ margin: "0.2rem 0 0 0", fontSize: "1.5rem", color: "#ea580c", fontWeight: "800" }}>{counts.high_risk_districts || 0}</h3>
              <span style={{ fontSize: "0.7rem", color: "#ea580c", fontWeight: "600" }}>Score 36–50</span>
            </div>

            <div style={{ background: "#ffffff", padding: "1rem", borderRadius: "12px", border: "1px solid #e2e8f0", boxShadow: "0 2px 6px rgba(0,0,0,0.02)" }}>
              <span style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: "700", textTransform: "uppercase" }}>Severe Risk Districts</span>
              <h3 style={{ margin: "0.2rem 0 0 0", fontSize: "1.5rem", color: "#dc2626", fontWeight: "800" }}>{counts.severe_risk_districts || 0}</h3>
              <span style={{ fontSize: "0.7rem", color: "#dc2626", fontWeight: "600" }}>Score &gt;50</span>
            </div>
          </div>

          {/* ERROR ALERT WITH RETRY */}
          {error && (
            <div className="dash-alert alert-error" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "#fef2f2", border: "1px solid #fecdd3", color: "#991b1b", padding: "0.8rem 1.2rem", borderRadius: "12px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <AlertTriangle size={18} />
                <span>{error}</span>
              </div>
              <button
                onClick={loadInitialData}
                style={{ background: "#ef4444", color: "white", border: "none", padding: "0.4rem 0.8rem", borderRadius: "6px", fontWeight: "600", cursor: "pointer", display: "flex", alignItems: "center", gap: "0.4rem" }}
              >
                <RefreshCw size={14} /> Retry
              </button>
            </div>
          )}

          {/* HIERARCHICAL LOCATION SELECTOR PANEL */}
          <div className="risk-location-selector-card" style={{ background: "#ffffff", borderRadius: "16px", padding: "1.25rem 1.5rem", border: "1px solid #e2e8f0", boxShadow: "0 4px 12px rgba(0,0,0,0.03)", display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <MapPin size={20} color="#0d9488" />
                <h3 style={{ margin: 0, fontSize: "1.05rem", fontWeight: "700", color: "#0f172a" }}>
                  Geographical Drilldown: India → State → District → Local Body → Ward
                </h3>
              </div>

              {/* SEARCH LOCATION & RESET MAP */}
              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                <div className="filter-search-box">
                  <Search size={16} color="#64748b" />
                  <input
                    type="text"
                    placeholder="Search location (State, District, Ward)..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter") handleSearchSelect(searchQuery); }}
                  />
                </div>

                <button
                  onClick={handleResetMap}
                  style={{ background: "#f1f5f9", border: "1px solid #cbd5e1", borderRadius: "8px", padding: "0.5rem 0.95rem", fontSize: "0.85rem", fontWeight: "700", color: "#334155", cursor: "pointer", display: "flex", alignItems: "center", gap: "0.4rem" }}
                >
                  <RotateCcw size={14} /> Reset Map
                </button>
              </div>
            </div>

            {/* 4-STEP CASCADING SELECTORS */}
            <div className="location-steps-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem" }}>
              {/* STEP 1: STATE */}
              <div className="step-select-group">
                <label style={{ fontSize: "0.75rem", fontWeight: "700", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.04em", display: "block", marginBottom: "0.3rem" }}>
                  Step 1 — State
                </label>
                <select
                  value={selectedState}
                  onChange={(e) => handleStateChange(e.target.value)}
                  style={{ width: "100%", padding: "0.55rem 0.8rem", borderRadius: "10px", border: "1px solid #cbd5e1", background: "#f8fafc", fontSize: "0.9rem", fontWeight: "600", color: "#0f172a", outline: "none", cursor: "pointer" }}
                >
                  <option value="">Select State (All India)</option>
                  {statesList.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              {/* STEP 2: DISTRICT */}
              <div className="step-select-group">
                <label style={{ fontSize: "0.75rem", fontWeight: "700", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.04em", display: "block", marginBottom: "0.3rem" }}>
                  Step 2 — District
                </label>
                <select
                  value={selectedDistrict}
                  onChange={(e) => handleDistrictChange(e.target.value)}
                  disabled={!selectedState}
                  style={{ width: "100%", padding: "0.55rem 0.8rem", borderRadius: "10px", border: "1px solid #cbd5e1", background: !selectedState ? "#f1f5f9" : "#f8fafc", fontSize: "0.9rem", fontWeight: "600", color: "#0f172a", outline: "none", cursor: selectedState ? "pointer" : "not-allowed" }}
                >
                  <option value="">{selectedState ? "Select District..." : "Select State First"}</option>
                  {districtsList.map((d) => (
                    <option key={d.name} value={d.name}>{d.name}</option>
                  ))}
                </select>
              </div>

              {/* STEP 3: LOCAL BODY */}
              <div className="step-select-group">
                <label style={{ fontSize: "0.75rem", fontWeight: "700", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.04em", display: "block", marginBottom: "0.3rem" }}>
                  Step 3 — Local Body (LGD)
                </label>
                <select
                  value={selectedCity}
                  onChange={(e) => handleCityChange(e.target.value)}
                  disabled={!selectedDistrict}
                  style={{ width: "100%", padding: "0.55rem 0.8rem", borderRadius: "10px", border: "1px solid #cbd5e1", background: !selectedDistrict ? "#f1f5f9" : "#f8fafc", fontSize: "0.9rem", fontWeight: "600", color: "#0f172a", outline: "none", cursor: selectedDistrict ? "pointer" : "not-allowed" }}
                >
                  <option value="">{selectedDistrict ? (citiesList.length > 0 ? "Select Local Body..." : "Local Body Data Pending") : "Select District First"}</option>
                  {citiesList.map((c) => (
                    <option key={c.name} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>

              {/* STEP 4: WARD */}
              <div className="step-select-group">
                <label style={{ fontSize: "0.75rem", fontWeight: "700", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.04em", display: "block", marginBottom: "0.3rem" }}>
                  Step 4 — Ward
                </label>
                <select
                  value={selectedWard}
                  onChange={(e) => handleWardChange(e.target.value)}
                  disabled={!selectedCity || wardsList.length === 0}
                  style={{ width: "100%", padding: "0.55rem 0.8rem", borderRadius: "10px", border: "1px solid #cbd5e1", background: (!selectedCity || wardsList.length === 0) ? "#f1f5f9" : "#f8fafc", fontSize: "0.9rem", fontWeight: "600", color: "#0f172a", outline: "none", cursor: (selectedCity && wardsList.length > 0) ? "pointer" : "not-allowed" }}
                >
                  <option value="">
                    {!selectedCity
                      ? "Select Local Body First"
                      : (wardsList.length > 0 ? "Select Ward..." : "No Ward Data Ingested")}
                  </option>
                  {wardsList.map((w) => (
                    <option key={w.ward_code || w.name} value={w.ward_code || w.name}>{w.ward_name || w.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* WARD NOTICE BANNER */}
            {wardNotice && (
              <div style={{ background: "#fffbe6", border: "1px solid #ffe58f", color: "#873800", padding: "0.6rem 1rem", borderRadius: "8px", fontSize: "0.85rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <Info size={16} color="#d48806" />
                <span>{wardNotice}</span>
              </div>
            )}
          </div>

          {/* LOCATION BREADCRUMB */}
          <div className="risk-breadcrumb-bar" style={{ background: "#ffffff", padding: "0.65rem 1.2rem", borderRadius: "12px", border: "1px solid #e2e8f0", fontSize: "0.875rem", fontWeight: "600", display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <span style={{ color: "#64748b" }}>Hierarchy:</span>
            <button onClick={handleResetMap} style={{ background: "none", border: "none", color: "#0d9488", fontWeight: "700", cursor: "pointer", padding: 0 }}>
              India
            </button>

            {selectedState && (
              <>
                <span style={{ color: "#94a3b8" }}>›</span>
                <button onClick={() => handleStateChange(selectedState)} style={{ background: "none", border: "none", color: selectedDistrict ? "#0d9488" : "#0f172a", fontWeight: "700", cursor: "pointer", padding: 0 }}>
                  {selectedState}
                </button>
              </>
            )}

            {selectedDistrict && (
              <>
                <span style={{ color: "#94a3b8" }}>›</span>
                <button onClick={() => handleDistrictChange(selectedDistrict)} style={{ background: "none", border: "none", color: selectedCity ? "#0d9488" : "#0f172a", fontWeight: "700", cursor: "pointer", padding: 0 }}>
                  {selectedDistrict}
                </button>
              </>
            )}

            {selectedCity && (
              <>
                <span style={{ color: "#94a3b8" }}>›</span>
                <button onClick={() => handleCityChange(selectedCity)} style={{ background: "none", border: "none", color: selectedWard ? "#0d9488" : "#0f172a", fontWeight: "700", cursor: "pointer", padding: 0 }}>
                  {selectedCity}
                </button>
              </>
            )}

            {selectedWard && (
              <>
                <span style={{ color: "#94a3b8" }}>›</span>
                <span style={{ color: "#0f172a", fontWeight: "800", background: "#e0f2fe", padding: "0.15rem 0.5rem", borderRadius: "6px" }}>
                  {selectedWard}
                </span>
              </>
            )}
          </div>

          {/* MAIN MAP & REGION DETAILS LAYOUT */}
          <div className="gis-map-layout-grid">
            <div className="map-card-wrapper">
              <RiskMap
                regions={mapData?.regions || []}
                selectedRegion={selectedRegion}
                onSelectRegion={(reg) => setSelectedRegion(reg)}
                level={selectedState ? "district" : "state"}
                selectedState={selectedState}
                selectedDistrict={selectedDistrict}
                selectedCity={selectedCity}
                selectedWard={selectedWard}
                wardsList={wardsList}
                onSelectWard={handleSelectWardFromMap}
              />
              <RiskLegend />
            </div>

            <div>
              <RegionDetails region={selectedRegion} />
            </div>
          </div>

          {/* ANALYTICS GRID */}
          <div style={{ display: "grid", gridTemplateColumns: "360px 1fr", gap: "1.5rem", alignItems: "start" }}>
            <RiskDistributionChart distribution={locationStats?.risk_distribution} />

            <div className="high-risk-table-card">
              <div className="card-title" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <ShieldCheck size={20} color="#dc2626" />
                  <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: "700" }}>
                    High-Risk Priority Areas ({locationStats?.level || "District"})
                  </h3>
                </div>
                <span style={{ fontSize: "0.85rem", color: "#64748b" }}>Ranked strictly within NFHS-5 factsheet dataset</span>
              </div>

              {summaryData?.top_10_high_risk_districts?.length > 0 ? (
                <div className="ranking-table-wrapper">
                  <table className="ranking-table">
                    <thead>
                      <tr>
                        <th>Rank</th>
                        <th>District</th>
                        <th>State</th>
                        <th>Risk Score</th>
                        <th>Category</th>
                        <th>Stunting %</th>
                        <th>Wasting %</th>
                        <th>Child Anemia %</th>
                      </tr>
                    </thead>
                    <tbody>
                      {summaryData.top_10_high_risk_districts.map((area, idx) => (
                        <tr key={area.district || idx}>
                          <td><strong>#{idx + 1}</strong></td>
                          <td><strong>{area.district}</strong></td>
                          <td>{area.state}</td>
                          <td><strong style={{ color: area.risk_score > 50 ? "#dc2626" : "#d97706" }}>{area.risk_score}</strong></td>
                          <td>
                            <span className={`risk-badge-lg ${String(area.risk_category || "HIGH").toLowerCase()}`} style={{ fontSize: "0.75rem", padding: "0.2rem 0.6rem" }}>
                              {area.risk_category}
                            </span>
                          </td>
                          <td>{area.stunting}%</td>
                          <td>{area.wasting}%</td>
                          <td>{area.child_anemia}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div style={{ background: "#f8fafc", border: "1px dashed #cbd5e1", borderRadius: "12px", padding: "1.5rem", textAlign: "center", color: "#64748b" }}>
                  No high risk priority areas found.
                </div>
              )}
            </div>
          </div>

          {/* FOOTER DATA SOURCE DISCLOSURE */}
          <div style={{ textAlign: "center", fontSize: "0.8rem", color: "#64748b", borderTop: "1px solid #e2e8f0", paddingTop: "1rem", marginTop: "1rem" }}>
            <p>
              <strong>Data Transparency Standard:</strong> NFHS-5 National Family Health Survey (District Factsheet 2019-2021) & GoI Local Government Directory (LGD).
              <br />
              NFHS-5 metrics are explicitly district-level indicators. Official all-India ward records can be ingested via the Admin LGD Import pipeline.
            </p>
          </div>
        </div>
      </main>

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
                {importing ? <RefreshCw size={16} className="animate-spin" /> : <Check size={16} />}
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
