import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import { useNotifications } from "../context/NotificationContext";
import { getPriorityMeta, getRelativeTime } from "../components/NotificationItem";
import {
  Bell,
  CheckCheck,
  Trash2,
  ExternalLink,
  Inbox,
  RefreshCw,
  ShieldAlert,
  AlertCircle,
  Apple,
  Calendar,
  Layers,
  MapPin,
  CheckCircle2,
} from "lucide-react";
import "../styles/notifications.css";

function NotificationsPage() {
  const navigate = useNavigate();
  const {
    notifications,
    unreadCount,
    loading,
    error,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
    removeNotification,
  } = useNotifications();

  const [activeTab, setActiveTab] = useState("all");

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  // Compute Statistics
  const criticalCount = notifications.filter(
    (n) => (n.priority || "").toLowerCase() === "critical" || (n.type || "").toUpperCase() === "SEVERE_RISK"
  ).length;

  const highCount = notifications.filter(
    (n) => (n.priority || "").toLowerCase() === "high" || (n.type || "").toUpperCase() === "HIGH_RISK"
  ).length;

  const followupCount = notifications.filter(
    (n) => (n.type || "").toUpperCase() === "FOLLOWUP_DUE" || (n.type || "").toUpperCase() === "FOLLOWUP_OVERDUE"
  ).length;

  // Filter List
  const filteredNotifications = notifications.filter((item) => {
    const priority = (item.priority || "").toLowerCase();
    const type = (item.type || "").toUpperCase();

    if (activeTab === "unread") return !item.is_read;
    if (activeTab === "critical") return priority === "critical" || type === "SEVERE_RISK";
    if (activeTab === "high") return priority === "high" || type === "HIGH_RISK" || type === "RISK_INCREASED" || type === "GROWTH_ALERT";
    if (activeTab === "followup") return type === "FOLLOWUP_DUE" || type === "FOLLOWUP_OVERDUE";
    if (activeTab === "nutrition") return type === "NUTRITION_PLAN";
    if (activeTab === "arearisk") return type === "AREA_RISK_ALERT";
    return true;
  });

  const handleCardClick = (item) => {
    if (!item.is_read) {
      markAsRead(item.id);
    }
    if (item.action_url) {
      navigate(item.action_url);
    }
  };

  return (
    <div className="dashboard-app-layout">
      <Sidebar />

      <main className="dashboard-main-content">
        <Navbar
          title="Notification Center"
          description="Real-time clinical notification system for malnutrition screening, risk updates, and follow-ups."
        />

        <div className="notifications-page-wrapper">
          {/* STATS OVERVIEW CARDS */}
          <div className="notifications-stats-grid">
            <div className="stat-summary-card">
              <div className="stat-card-icon icon-blue">
                <Layers size={20} />
              </div>
              <div className="stat-card-info">
                <span className="stat-label">Total Notifications</span>
                <strong className="stat-value">{notifications.length}</strong>
              </div>
            </div>

            <div className="stat-summary-card">
              <div className="stat-card-icon icon-amber">
                <Bell size={20} />
              </div>
              <div className="stat-card-info">
                <span className="stat-label">Unread Alerts</span>
                <strong className="stat-value">{unreadCount}</strong>
              </div>
            </div>

            <div className="stat-summary-card">
              <div className="stat-card-icon icon-red">
                <ShieldAlert size={20} />
              </div>
              <div className="stat-card-info">
                <span className="stat-label">Critical Risks</span>
                <strong className="stat-value">{criticalCount}</strong>
              </div>
            </div>

            <div className="stat-summary-card">
              <div className="stat-card-icon icon-orange">
                <Calendar size={20} />
              </div>
              <div className="stat-card-info">
                <span className="stat-label">Follow-ups Due</span>
                <strong className="stat-value">{followupCount}</strong>
              </div>
            </div>
          </div>

          {/* PAGE TOOLBAR */}
          <div className="notifications-page-toolbar">
            <div className="toolbar-left-info">
              <h3>Clinical Alerts & Activity Feed</h3>
              <p>
                {unreadCount > 0
                  ? `Action required: ${unreadCount} unread alert${unreadCount > 1 ? "s" : ""} pending review.`
                  : "All clinical notifications have been reviewed."}
              </p>
            </div>

            <div className="toolbar-actions">
              <button
                className="toolbar-btn btn-secondary"
                onClick={() => fetchNotifications()}
                title="Refresh notifications"
              >
                <RefreshCw size={15} className={loading ? "spin-animation" : ""} />
                Refresh
              </button>

              {unreadCount > 0 && (
                <button className="toolbar-btn btn-primary" onClick={markAllAsRead}>
                  <CheckCheck size={16} /> Mark All as Read
                </button>
              )}
            </div>
          </div>

          {/* CATEGORY FILTER PILLS */}
          <div className="notifications-filter-pills">
            <button
              className={`filter-pill ${activeTab === "all" ? "active" : ""}`}
              onClick={() => setActiveTab("all")}
            >
              <Layers size={14} /> All Notifications ({notifications.length})
            </button>

            <button
              className={`filter-pill ${activeTab === "unread" ? "active" : ""}`}
              onClick={() => setActiveTab("unread")}
            >
              <Bell size={14} /> Unread ({unreadCount})
            </button>

            <button
              className={`filter-pill ${activeTab === "critical" ? "active" : ""}`}
              onClick={() => setActiveTab("critical")}
            >
              <ShieldAlert size={14} /> Critical ({criticalCount})
            </button>

            <button
              className={`filter-pill ${activeTab === "high" ? "active" : ""}`}
              onClick={() => setActiveTab("high")}
            >
              <AlertCircle size={14} /> High Priority ({highCount})
            </button>

            <button
              className={`filter-pill ${activeTab === "followup" ? "active" : ""}`}
              onClick={() => setActiveTab("followup")}
            >
              <Calendar size={14} /> Follow-ups ({followupCount})
            </button>

            <button
              className={`filter-pill ${activeTab === "nutrition" ? "active" : ""}`}
              onClick={() => setActiveTab("nutrition")}
            >
              <Apple size={14} /> Nutrition Plans
            </button>

            <button
              className={`filter-pill ${activeTab === "arearisk" ? "active" : ""}`}
              onClick={() => setActiveTab("arearisk")}
            >
              <MapPin size={14} /> Area Risk
            </button>
          </div>

          {/* ERROR ALERT */}
          {error && (
            <div className="notifications-error-banner">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {/* FEED LIST */}
          <div className="notifications-feed-list">
            {loading && notifications.length === 0 ? (
              <div className="notifications-empty-panel">
                <div className="spinner-dots"></div>
                <p>Loading Notification Feed...</p>
              </div>
            ) : filteredNotifications.length === 0 ? (
              <div className="notifications-empty-panel">
                <Inbox size={42} />
                <h4>No Notifications Found</h4>
                <p>There are no notifications matching the selected filter option.</p>
              </div>
            ) : (
              filteredNotifications.map((item) => {
                const meta = getPriorityMeta(item.priority, item.type);
                const timeAgo = getRelativeTime(item.created_at);
                const IconComp = meta.Icon;

                return (
                  <div
                    key={item.id}
                    className={`page-notification-card ${!item.is_read ? "is-unread" : ""}`}
                  >
                    <div className={`card-side-bar ${meta.iconClass}`}>
                      <IconComp size={20} strokeWidth={2.2} />
                    </div>

                    <div className="card-main-content">
                      <div className="card-header-row">
                        <div className="card-title-group">
                          <h4 className="card-title-text">{item.title}</h4>
                          <span className={`card-priority-badge ${meta.badgeClass}`}>
                            {meta.label}
                          </span>
                          {!item.is_read && <span className="unread-dot-badge">NEW</span>}
                        </div>

                        <span className="card-timestamp">{timeAgo}</span>
                      </div>

                      <p className="card-description-text">{item.message}</p>

                      <div className="card-footer-row">
                        {item.action_url && (
                          <button
                            className="card-action-btn"
                            onClick={() => handleCardClick(item)}
                          >
                            <span>Open Module</span>
                            <ExternalLink size={13} />
                          </button>
                        )}

                        {!item.is_read && (
                          <button
                            className="card-mark-read-btn"
                            onClick={() => markAsRead(item.id)}
                          >
                            <CheckCircle2 size={14} /> Mark as Read
                          </button>
                        )}

                        <button
                          className="card-delete-btn"
                          onClick={() => removeNotification(item.id)}
                          title="Delete notification"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default NotificationsPage;
