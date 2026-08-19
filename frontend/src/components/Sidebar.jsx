import {
  Activity,
  Apple,
  Bell,
  ClipboardList,
  HeartPulse,
  Home,
  LogOut,
  Map,
  Settings,
  ShieldCheck,
  UserPlus,
  Users,
  Utensils,
  TrendingUp,
  ChevronRight,
} from "lucide-react";

import { useLocation, useNavigate } from "react-router-dom";
import { useNotifications } from "../context/NotificationContext";

import "../styles/sidebar.css";

function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { unreadCount } = useNotifications();

  const menuItems = [
    {
      label: "Dashboard",
      icon: Home,
      path: "/healthcare-dashboard",
    },
    {
      label: "Register Beneficiary",
      icon: UserPlus,
      path: "/child-registration",
    },
    {
      label: "Risk Prediction",
      icon: HeartPulse,
      path: "/risk-prediction",
    },
    {
      label: "Records",
      icon: ClipboardList,
      path: "/prediction-history",
    },
    {
      label: "Nutrition Planner",
      icon: Apple,
      path: "/nutrition-planner",
    },
    {
      label: "Growth Monitoring",
      icon: TrendingUp,
      path: "/growth-monitoring",
    },
    {
      label: "Risk Map",
      icon: Map,
      path: "/risk-map",
    },
  ];

  const handleLogout = () => {
    localStorage.removeItem("malnutrition_token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <aside className="sidebar">

      {/* =====================================================
          BRAND
      ===================================================== */}

      <div className="sidebar-brand">

        <div className="brand-logo">
          <div className="brand-logo-glow"></div>

          <Apple
            size={30}
            strokeWidth={2.2}
          />
        </div>

        <div className="brand-text">
          <h1>NutriMap</h1>
          <span>Healthcare Intelligence</span>
        </div>

      </div>

      {/* =====================================================
          PROFILE CARD
      ===================================================== */}

      <div className="sidebar-profile">

        <div className="profile-avatar">
          C
        </div>

        <div className="profile-details">
          <strong>Charandeep Ks</strong>
          <span>
            <span className="online-dot"></span>
            Healthcare Worker
          </span>
        </div>

        <button
          className="profile-arrow"
          onClick={() => navigate("/profile")}
        >
          <ChevronRight size={17} />
        </button>

      </div>

      {/* =====================================================
          LOCATION
      ===================================================== */}

      <div className="sidebar-location">

        <div className="location-icon">
          <ShieldCheck size={15} />
        </div>

        <div>
          <span>Healthcare Center</span>
          <strong>Karnataka</strong>
        </div>

      </div>

      {/* =====================================================
          MAIN NAVIGATION
      ===================================================== */}

      <div className="sidebar-section">

        <span className="sidebar-section-title">
          WORKSPACE
        </span>

        <nav className="sidebar-nav">

          {menuItems.map((item) => {

            const Icon = item.icon;
            const active = isActive(item.path);

            return (
              <button
                key={item.label}
                className={`sidebar-item ${
                  active ? "active" : ""
                }`}
                onClick={() => navigate(item.path)}
              >

                <div className="sidebar-item-icon">
                  <Icon size={19} strokeWidth={2} />
                </div>

                <span>{item.label}</span>

                {active && (
                  <div className="active-indicator">
                    <ChevronRight size={15} />
                  </div>
                )}

              </button>
            );
          })}

        </nav>

      </div>

      {/* =====================================================
          INSIGHTS CARD
      ===================================================== */}

      <div className="sidebar-insight">

        <div className="insight-icon">
          <Activity size={19} />
        </div>

        <div className="insight-content">
          <strong>AI Monitoring</strong>
          <span>Prediction engine active</span>
        </div>

        <div className="insight-status">
          <span></span>
        </div>

      </div>

      {/* =====================================================
          BOTTOM NAVIGATION
      ===================================================== */}

      <div className="sidebar-bottom">

        <button
          className="sidebar-bottom-item"
          onClick={() => navigate("/notifications")}
        >
          <div className="bottom-icon notification-icon" style={{ position: "relative" }}>
            <Bell size={19} />
            {unreadCount > 0 && (
              <span className="notification-dot" style={{ position: "absolute", top: -2, right: -2 }}></span>
            )}
          </div>

          <span>Notifications</span>
        </button>

        <button
          className="sidebar-bottom-item"
          onClick={() => navigate("/profile")}
        >
          <div className="bottom-icon">
            <Settings size={19} />
          </div>

          <span>Settings</span>
        </button>

        <button
          className="sidebar-logout"
          onClick={handleLogout}
        >
          <div className="logout-icon">
            <LogOut size={19} />
          </div>

          <span>Logout</span>
        </button>

      </div>

      {/* =====================================================
          FOOTER
      ===================================================== */}

      <div className="sidebar-footer">
        <div className="footer-pulse"></div>

        <span>NutriMap</span>
        <small>v1.0 • AI Healthcare Platform</small>
      </div>

    </aside>
  );
}

export default Sidebar;