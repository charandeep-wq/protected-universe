import {
  Activity,
  Apple,
  Bell,
  BookOpen,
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
import useAuth from "../hooks/useAuth";

import "../styles/sidebar.css";

function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { unreadCount } = useNotifications();
  const { user, logout } = useAuth();

  const userRole = user?.role || "";
  const userName = user?.full_name || "Charandeep Ks";
  let roleLabel = "Healthcare Worker";
  if (userRole === "parent") roleLabel = "Parent / Guardian";
  else if (userRole === "guide") roleLabel = "Community Guide";
  else if (userRole === "head_admin") roleLabel = "Head Admin";
  else if (userRole === "district_admin" || userRole === "admin") roleLabel = "District Admin";
  else if (userRole === "asha_worker") roleLabel = "ASHA Worker";

  const userLocation = user?.state || user?.health_center || "Karnataka";

  const getMenuItems = () => {
    if (userRole === "parent" || userRole === "guide") {
      return [
        {
          label: "Dashboard",
          icon: Home,
          path: "/dashboard",
        },
        {
          label: "Check Malnutrition",
          icon: HeartPulse,
          path: "/risk-prediction",
        },
        {
          label: "Health Report",
          icon: ClipboardList,
          path: "/health-report",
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
      ];
    }

    if (userRole === "admin") {
      return [
        {
          label: "Admin Dashboard",
          icon: Home,
          path: "/admin-dashboard",
        },
        {
          label: "Risk Prediction",
          icon: HeartPulse,
          path: "/risk-prediction",
        },
        {
          label: "Records & Analytics",
          icon: ClipboardList,
          path: "/prediction-history",
        },
        {
          label: "Risk Map",
          icon: Map,
          path: "/risk-map",
        },
        {
          label: "Data & Methodology",
          icon: BookOpen,
          path: "/methodology",
        },
      ];
    }

    // Default: Healthcare Worker
    return [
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
  };

  const menuItems = getMenuItems();

  const handleLogout = () => {
    if (logout) {
      logout();
    } else {
      localStorage.removeItem("malnutrition_token");
      localStorage.removeItem("malnutrition_user");
    }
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
          {userName.charAt(0).toUpperCase()}
        </div>

        <div className="profile-details">
          <strong>{userName}</strong>
          <span>
            <span className="online-dot"></span>
            {roleLabel}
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
          <span>Location / Center</span>
          <strong>{userLocation}</strong>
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
          className={`sidebar-bottom-item ${location.pathname === "/notifications" ? "active" : ""}`}
          onClick={() => navigate("/notifications")}
          title="Notifications & Alerts"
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
          className={`sidebar-bottom-item ${location.pathname === "/profile" || location.pathname === "/settings" ? "active" : ""}`}
          onClick={() => navigate("/settings")}
          title="Profile & App Settings"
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