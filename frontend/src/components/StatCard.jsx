import React from "react";
import "../styles/StatCard.css";

function StatCard({
  icon,
  title,
  value,
  description,
  type = "green",
}) {
  return (
    <div className={`stat-card ${type}`}>

      <div className="stat-card-icon">
        {icon}
      </div>

      <div className="stat-card-content">

        <p className="stat-card-title">
          {title}
        </p>

        <h2 className="stat-card-value">
          {value}
        </h2>

        <span className="stat-card-description">
          {description}
        </span>

      </div>

    </div>
  );
}

export default StatCard;