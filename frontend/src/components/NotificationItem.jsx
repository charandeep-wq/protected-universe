import React from "react";
import { useNavigate } from "react-router-dom";
import {
  ShieldAlert,
  AlertCircle,
  Info,
  Apple,
  TrendingUp,
  MapPin,
  Calendar,
  ChevronRight,
  Activity,
  CheckCircle2,
} from "lucide-react";

// Format ISO date into clean relative time
export function getRelativeTime(isoDateStr) {
  if (!isoDateStr) return "Just now";
  const date = new Date(isoDateStr);
  const now = new Date();
  const diffInSeconds = Math.floor((now - date) / 1000);

  if (diffInSeconds < 60) return "Just now";
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `${diffInHours}h ago`;
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays === 1) return "Yesterday";
  if (diffInDays < 7) return `${diffInDays}d ago`;
  return date.toLocaleDateString("en-IN", { month: "short", day: "numeric" });
}

export function getPriorityMeta(priority, type) {
  const p = (priority || "").toLowerCase();
  const t = (type || "").toUpperCase();

  if (p === "critical" || t === "SEVERE_RISK") {
    return {
      badgeClass: "badge-critical",
      iconClass: "icon-critical",
      Icon: ShieldAlert,
      label: "Critical Risk",
      accentColor: "#ef4444",
    };
  }
  if (
    p === "high" ||
    t === "HIGH_RISK" ||
    t === "RISK_INCREASED" ||
    t === "GROWTH_ALERT" ||
    t === "AREA_RISK_ALERT" ||
    t === "FOLLOWUP_OVERDUE"
  ) {
    return {
      badgeClass: "badge-high",
      iconClass: "icon-high",
      Icon: AlertCircle,
      label: "High Priority",
      accentColor: "#f97316",
    };
  }
  if (p === "medium" || t === "NUTRITION_PLAN" || t === "FOLLOWUP_DUE") {
    return {
      badgeClass: "badge-medium",
      iconClass: "icon-medium",
      Icon: t === "NUTRITION_PLAN" ? Apple : Calendar,
      label: t === "NUTRITION_PLAN" ? "Nutrition Plan" : "Follow-up",
      accentColor: "#eab308",
    };
  }
  return {
    badgeClass: "badge-info",
    iconClass: "icon-info",
    Icon: Info,
    label: "Information",
    accentColor: "#3b82f6",
  };
}

function NotificationItem({ notification, onSelect, onCloseDropdown }) {
  const navigate = useNavigate();
  const meta = getPriorityMeta(notification.priority, notification.type);
  const timeAgo = getRelativeTime(notification.created_at);
  const IconComponent = meta.Icon;

  const handleClick = (e) => {
    e.stopPropagation();
    if (onSelect) onSelect(notification.id);
    if (onCloseDropdown) onCloseDropdown();
    if (notification.action_url) {
      navigate(notification.action_url);
    }
  };

  return (
    <div
      className={`notification-item-card ${!notification.is_read ? "unread" : ""}`}
      onClick={handleClick}
    >
      <div className={`notification-icon-box ${meta.iconClass}`}>
        <IconComponent size={18} strokeWidth={2.2} />
      </div>

      <div className="notification-details">
        <div className="notification-top-bar">
          <span className="notification-item-title">{notification.title}</span>
          <span className="notification-time">{timeAgo}</span>
        </div>

        <p className="notification-item-msg">{notification.message}</p>

        <div className="notification-bottom-bar">
          <span className={`notification-category-badge ${meta.badgeClass}`}>
            {meta.label}
          </span>

          {notification.action_url && (
            <button className="notification-action-link" onClick={handleClick}>
              View Action <ChevronRight size={13} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default NotificationItem;
