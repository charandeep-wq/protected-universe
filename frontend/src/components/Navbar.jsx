import {
  Search,
  MapPin,
  Bell,
  ChevronDown,
  CalendarDays,
} from "lucide-react";

import NotificationBell from "./NotificationBell";
import "../styles/navbar.css";
import "../styles/notifications.css";

function Navbar({ title, description }) {
  const today = new Date().toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const userName =
    localStorage.getItem("user_name") ||
    localStorage.getItem("name") ||
    "Charandeep Ks";

  const userRole =
    localStorage.getItem("user_role") ||
    "Healthcare Worker";

  return (
    <header className="top-navbar">

      {/* LEFT SIDE */}
      <div className="navbar-heading">

        <span className="navbar-eyebrow">
          NUTRIMAP HEALTHCARE PLATFORM
        </span>

        <h1>{title || "Healthcare Dashboard"}</h1>

        <p>
          {description ||
            "Monitor nutrition risks, beneficiaries and interventions."}
        </p>

      </div>

      {/* RIGHT SIDE */}
      <div className="navbar-actions">

        {/* SEARCH */}
        <div className="navbar-search">
          <Search size={17} />

          <input
            type="text"
            placeholder="Search beneficiary..."
          />
        </div>

        {/* LOCATION */}
        <button className="navbar-location">

          <MapPin size={17} />

          <div>
            <span>Karnataka</span>
            <small>Health Center</small>
          </div>

          <ChevronDown size={14} />

        </button>

        {/* DATE */}
        <div className="navbar-date">

          <CalendarDays size={16} />

          <span>{today}</span>

        </div>

        {/* NOTIFICATION */}
        <NotificationBell />

        {/* PROFILE */}
        <button className="navbar-profile">

          <div className="navbar-avatar">
            {userName.charAt(0).toUpperCase()}
          </div>

          <div className="navbar-profile-info">
            <strong>{userName}</strong>
            <span>{userRole}</span>
          </div>

          <ChevronDown size={14} />

        </button>

      </div>

    </header>
  );
}

export default Navbar;