import React, { useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { Bell, CheckCheck, Inbox, ArrowRight, ShieldCheck } from "lucide-react";
import NotificationItem from "./NotificationItem";
import { useNotifications } from "../context/NotificationContext";

function NotificationDropdown({ isOpen, onClose }) {
  const { notifications, unreadCount, markAsRead, markAllAsRead, loading } = useNotifications();
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        if (onClose) onClose();
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="notification-dropdown-panel" ref={dropdownRef}>
      {/* HEADER */}
      <div className="dropdown-panel-header">
        <div className="header-title-group">
          <div className="header-icon-circle">
            <Bell size={17} />
          </div>
          <div>
            <h4>Healthcare Alerts</h4>
            <span>Real-time Clinical Monitoring</span>
          </div>
        </div>

        {unreadCount > 0 ? (
          <button className="dropdown-mark-all-btn" onClick={markAllAsRead}>
            <CheckCheck size={14} /> Mark all read
          </button>
        ) : (
          <span className="all-caught-up-pill">
            <ShieldCheck size={13} /> Active
          </span>
        )}
      </div>

      {/* BODY LIST */}
      <div className="dropdown-panel-body">
        {loading && notifications.length === 0 ? (
          <div className="dropdown-loading-state">
            <div className="spinner-dots"></div>
            <p>Fetching clinical notifications...</p>
          </div>
        ) : notifications.length === 0 ? (
          <div className="dropdown-empty-state">
            <div className="empty-icon-box">
              <Inbox size={26} />
            </div>
            <h5>No New Alerts</h5>
            <p>All child predictions and clinical follow-ups are up to date.</p>
          </div>
        ) : (
          notifications.slice(0, 8).map((item) => (
            <NotificationItem
              key={item.id}
              notification={item}
              onSelect={markAsRead}
              onCloseDropdown={onClose}
            />
          ))
        )}
      </div>

      {/* FOOTER */}
      <div className="dropdown-panel-footer">
        <Link to="/notifications" className="view-all-center-btn" onClick={onClose}>
          <span>Open Notification Center</span>
          <ArrowRight size={14} />
        </Link>
      </div>
    </div>
  );
}

export default NotificationDropdown;
