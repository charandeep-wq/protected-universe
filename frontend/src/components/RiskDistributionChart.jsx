import React from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";

const RISK_COLORS = {
  Low: "#22c55e",
  Moderate: "#eab308",
  High: "#f97316",
  Severe: "#ef4444"
};

function CustomTooltip({ active, payload }) {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="chart-tooltip-box" style={{ background: "#ffffff", border: "1px solid #cbd5e1", borderRadius: "8px", padding: "0.5rem 0.8rem", boxShadow: "0 4px 12px rgba(0,0,0,0.1)", fontSize: "0.85rem" }}>
        <p style={{ margin: 0, fontWeight: "700", color: data.color }}>
          {data.name} Tier
        </p>
        <p style={{ margin: "0.2rem 0 0 0", color: "#334155" }}>
          Beneficiaries: <strong>{data.value.toLocaleString()}</strong> ({data.percentage}%)
        </p>
      </div>
    );
  }
  return null;
}

function RiskDistributionChart({ distribution }) {
  if (!distribution) return null;

  const data = [
    { name: "Low", value: distribution.low?.count || 0, percentage: distribution.low?.percentage || 0, color: RISK_COLORS.Low },
    { name: "Moderate", value: distribution.moderate?.count || 0, percentage: distribution.moderate?.percentage || 0, color: RISK_COLORS.Moderate },
    { name: "High", value: distribution.high?.count || 0, percentage: distribution.high?.percentage || 0, color: RISK_COLORS.High },
    { name: "Severe", value: distribution.severe?.count || 0, percentage: distribution.severe?.percentage || 0, color: RISK_COLORS.Severe }
  ];

  const total = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="risk-distribution-chart-card">
      <div className="chart-card-header" style={{ marginBottom: "1rem" }}>
        <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: "700", color: "#0f172a" }}>
          Population Risk Distribution
        </h3>
        <span style={{ fontSize: "0.85rem", color: "#64748b" }}>
          Classification across {total.toLocaleString()} beneficiaries
        </span>
      </div>

      <div style={{ width: "100%", height: 260, position: "relative" }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={65}
              outerRadius={95}
              paddingAngle={4}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend
              verticalAlign="bottom"
              height={36}
              formatter={(value, entry) => (
                <span style={{ color: "#334155", fontSize: "0.85rem", fontWeight: "600" }}>
                  {value} ({entry.payload.percentage}%)
                </span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default RiskDistributionChart;
