import React from "react";
import { Trash2, FileSpreadsheet } from "lucide-react";

function GrowthHistoryTable({ measurements = [], onDeleteMeasurement }) {
  if (!measurements || measurements.length === 0) {
    return (
      <div className="growth-table-card empty">
        <FileSpreadsheet size={32} color="#94a3b8" />
        <h4 style={{ color: "#64748b", margin: "0.5rem 0 0 0" }}>No Growth Measurement Records</h4>
        <p style={{ fontSize: "0.85rem", color: "#94a3b8" }}>Click <strong>+ Record New Measurement</strong> to create the first assessment entry.</p>
      </div>
    );
  }

  return (
    <div className="growth-table-card">
      <div className="table-header">
        <h3>Historical Growth Measurements</h3>
        <span className="table-count-tag">{measurements.length} Record(s) Logged</span>
      </div>

      <div className="table-responsive-wrapper">
        <table className="growth-history-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Age (Months)</th>
              <th>Weight (kg)</th>
              <th>Height (cm)</th>
              <th>MUAC (cm)</th>
              <th>BMI</th>
              <th>WHO Z-Scores (WAZ / HAZ / WHZ)</th>
              <th>Growth Status</th>
              <th>Notes</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {[...measurements].reverse().map((item) => (
              <tr key={item.id}>
                <td><strong>{item.measurement_date}</strong></td>
                <td>{item.age_months !== undefined && item.age_months !== null ? `${item.age_months} Mo` : "--"}</td>
                <td><strong>{item.weight_kg} kg</strong></td>
                <td><strong>{item.height_cm} cm</strong></td>
                <td>{item.muac_cm !== undefined && item.muac_cm !== null ? `${item.muac_cm} cm` : "--"}</td>
                <td>{item.bmi !== undefined && item.bmi !== null ? item.bmi : "--"}</td>
                <td>
                  <span className="zscore-pill">
                    WAZ: {item.waz ?? "-"} | HAZ: {item.haz ?? "-"} | WHZ: {item.whz ?? "-"}
                  </span>
                </td>
                <td>
                  <span className={`status-badge ${String(item.growth_status || "stable").toLowerCase().replace(" ", "-")}`}>
                    {item.growth_status || "Stable"}
                  </span>
                </td>
                <td className="notes-col">{item.notes || "--"}</td>
                <td>
                  <button
                    className="delete-icon-btn"
                    title="Delete Measurement"
                    onClick={() => {
                      if (window.confirm("Are you sure you want to delete this growth measurement record?")) {
                        onDeleteMeasurement(item.id);
                      }
                    }}
                  >
                    <Trash2 size={16} color="#ef4444" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default GrowthHistoryTable;
