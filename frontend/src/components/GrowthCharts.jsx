import React, { useState, useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from "recharts";
import { TrendingUp, Calendar } from "lucide-react";

function GrowthCharts({ measurements = [] }) {
  const [activeTab, setActiveTab] = useState("weight"); // 'weight', 'height', 'muac', 'zscore'
  const [timeFilter, setTimeFilter] = useState("all"); // '1m', '3m', '6m', '1y', 'all'

  // Filter measurements based on time filter
  const filteredData = useMemo(() => {
    if (!measurements || measurements.length === 0) return [];

    let data = [...measurements].sort((a, b) => new Date(a.measurement_date) - new Date(b.measurement_date));

    if (timeFilter === "all") return data;

    const now = new Date();
    let daysToSubtract = 365;
    if (timeFilter === "1m") daysToSubtract = 30;
    if (timeFilter === "3m") daysToSubtract = 90;
    if (timeFilter === "6m") daysToSubtract = 180;

    const cutoff = new Date(now.setDate(now.getDate() - daysToSubtract));
    return data.filter((m) => new Date(m.measurement_date) >= cutoff);
  }, [measurements, timeFilter]);

  if (!measurements || measurements.length === 0) {
    return (
      <div className="growth-chart-card empty">
        <TrendingUp size={36} color="#94a3b8" />
        <h4>No Growth Chart Data Available</h4>
        <p>Record at least 2 growth measurements to visualize longitudinal trends.</p>
      </div>
    );
  }

  return (
    <div className="growth-chart-card">
      <div className="chart-header">
        <div className="chart-title-group">
          <h3>
            <TrendingUp size={20} color="#0d9488" /> Longitudinal Growth Charts
          </h3>
          <span className="chart-sub">
            Tracking {filteredData.length} recorded assessment(s) over time
          </span>
        </div>

        {/* TIME FILTER BUTTONS */}
        <div className="chart-controls">
          <div className="time-filter-buttons">
            <button className={timeFilter === "1m" ? "active" : ""} onClick={() => setTimeFilter("1m")}>1M</button>
            <button className={timeFilter === "3m" ? "active" : ""} onClick={() => setTimeFilter("3m")}>3M</button>
            <button className={timeFilter === "6m" ? "active" : ""} onClick={() => setTimeFilter("6m")}>6M</button>
            <button className={timeFilter === "1y" ? "active" : ""} onClick={() => setTimeFilter("1y")}>1Y</button>
            <button className={timeFilter === "all" ? "active" : ""} onClick={() => setTimeFilter("all")}>All</button>
          </div>
        </div>
      </div>

      {/* METRIC SELECTION TABS */}
      <div className="chart-metric-tabs">
        <button className={activeTab === "weight" ? "active" : ""} onClick={() => setActiveTab("weight")}>
          Weight Trend (kg)
        </button>
        <button className={activeTab === "height" ? "active" : ""} onClick={() => setActiveTab("height")}>
          Height / Length (cm)
        </button>
        <button className={activeTab === "muac" ? "active" : ""} onClick={() => setActiveTab("muac")}>
          MUAC (cm)
        </button>
        <button className={activeTab === "zscore" ? "active" : ""} onClick={() => setActiveTab("zscore")}>
          WHO Z-Scores (SD)
        </button>
      </div>

      {/* RECHARTS CANVAS */}
      <div className="chart-container-body" style={{ width: "100%", height: 320, marginTop: "1rem" }}>
        <ResponsiveContainer width="100%" height="100%">
          {activeTab === "weight" && (
            <LineChart data={filteredData} margin={{ top: 10, right: 30, left: 10, bottom: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="measurement_date" stroke="#64748b" tick={{ fontSize: 12 }} />
              <YAxis domain={['auto', 'auto']} stroke="#64748b" unit=" kg" tick={{ fontSize: 12 }} />
              <Tooltip
                contentStyle={{ background: "#ffffff", borderRadius: "10px", border: "1px solid #cbd5e1", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }}
                formatter={(val) => [`${val} kg`, "Weight"]}
              />
              <Line type="monotone" dataKey="weight_kg" name="Weight (kg)" stroke="#0d9488" strokeWidth={3} dot={{ r: 5, fill: "#0d9488" }} activeDot={{ r: 8 }} />
            </LineChart>
          )}

          {activeTab === "height" && (
            <LineChart data={filteredData} margin={{ top: 10, right: 30, left: 10, bottom: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="measurement_date" stroke="#64748b" tick={{ fontSize: 12 }} />
              <YAxis domain={['auto', 'auto']} stroke="#64748b" unit=" cm" tick={{ fontSize: 12 }} />
              <Tooltip
                contentStyle={{ background: "#ffffff", borderRadius: "10px", border: "1px solid #cbd5e1" }}
                formatter={(val) => [`${val} cm`, "Height/Length"]}
              />
              <Line type="monotone" dataKey="height_cm" name="Height (cm)" stroke="#3b82f6" strokeWidth={3} dot={{ r: 5, fill: "#3b82f6" }} />
            </LineChart>
          )}

          {activeTab === "muac" && (
            <LineChart data={filteredData} margin={{ top: 10, right: 30, left: 10, bottom: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="measurement_date" stroke="#64748b" tick={{ fontSize: 12 }} />
              <YAxis domain={[8, 22]} stroke="#64748b" unit=" cm" tick={{ fontSize: 12 }} />
              <Tooltip
                contentStyle={{ background: "#ffffff", borderRadius: "10px", border: "1px solid #cbd5e1" }}
                formatter={(val) => [`${val} cm`, "MUAC"]}
              />
              <Line type="monotone" dataKey="muac_cm" name="MUAC (cm)" stroke="#f97316" strokeWidth={3} dot={{ r: 5, fill: "#f97316" }} />
            </LineChart>
          )}

          {activeTab === "zscore" && (
            <LineChart data={filteredData} margin={{ top: 10, right: 30, left: 10, bottom: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="measurement_date" stroke="#64748b" tick={{ fontSize: 12 }} />
              <YAxis domain={[-4, 4]} stroke="#64748b" unit=" SD" tick={{ fontSize: 12 }} />
              <Tooltip contentStyle={{ background: "#ffffff", borderRadius: "10px", border: "1px solid #cbd5e1" }} />
              <Legend verticalAlign="top" height={36} />
              <Line type="monotone" dataKey="waz" name="Weight-for-Age (WAZ)" stroke="#a855f7" strokeWidth={2} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="haz" name="Height-for-Age (HAZ)" stroke="#3b82f6" strokeWidth={2} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="whz" name="Weight-for-Height (WHZ)" stroke="#ef4444" strokeWidth={2} dot={{ r: 4 }} />
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default GrowthCharts;
