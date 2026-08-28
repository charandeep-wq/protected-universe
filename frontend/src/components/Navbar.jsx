import {
  Search,
  MapPin,
  Bell,
  ChevronDown,
  CalendarDays,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import NotificationBell from "./NotificationBell";
import useAuth from "../hooks/useAuth";
import "../styles/navbar.css";
import "../styles/notifications.css";

function Navbar({ title, description }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const today = new Date().toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const userName = user?.full_name || "Charandeep Ks";
  const userRole =
    user?.role === "parent"
      ? "Parent / Guardian"
      : user?.role === "admin"
      ? "Administrator"
      : "Healthcare Worker";
  const userLocation = user?.state || user?.health_center || "Karnataka";

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:9099";
  const avatarUrl = user?.profile_picture ? (user.profile_picture.startsWith("http") ? user.profile_picture : `${API_BASE_URL}${user.profile_picture}`) : null;

  const getInitials = (name) => {
    if (!name) return "CK";
    const parts = name.trim().split(" ");
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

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
            <span>{userLocation}</span>
            <small>Location / Center</small>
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
        <button
          className="navbar-profile"
          onClick={() => navigate("/profile")}
          title="View Profile & Settings"
        >

          <div className="navbar-avatar" style={{ overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={userName}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
                onError={(e) => { e.target.style.display = "none"; }}
              />
            ) : (
              getInitials(userName)
            )}
          </div>

          <div className="profile-info">
            <strong>{userName}</strong>
            <small>{userRole}</small>
          </div>

          <ChevronDown size={14} />

        </button>

      </div>

    </header>
  );
}

export default Navbar;