import React from "react";
import { AlertTriangle, CheckCircle, ShieldAlert, Info } from "lucide-react";

function GrowthAlertsCard({ alerts = [], status = "Stable" }) {
  const isCritical = alerts.some((a) => a.includes("CRITICAL") || a.includes("SAM"));
  const isWarning = alerts.some((a) => a.includes("WARNING") || a.includes("faltering"));

  return (
    <div className={`growth-alerts-card ${isCritical ? "critical" : isWarning ? "warning" : "normal"}`}>
      <div className="alerts-card-header">
        {isCritical ? (
          <ShieldAlert size={22} color="#dc2626" />
        ) : isWarning ? (
          <AlertTriangle size={22} color="#d97706" />
        ) : (
          <CheckCircle size={22} color="#16a34a" />
        )}
        <h3>Growth Monitoring Alerts & Clinical Guidance</h3>
      </div>

      <div className="alerts-body">
        {alerts && alerts.length > 0 ? (
          <ul className="alerts-list">
            {alerts.map((alert, idx) => (
              <li key={idx} className={alert.includes("CRITICAL") ? "critical-item" : alert.includes("WARNING") ? "warning-item" : ""}>
                <Info size={16} />
                <span>{alert}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="no-alerts">No adverse growth alerts detected. Child growth is progressing within expected WHO reference ranges.</p>
        )}
      </div>
    </div>
  );
}

export default GrowthAlertsCard;
