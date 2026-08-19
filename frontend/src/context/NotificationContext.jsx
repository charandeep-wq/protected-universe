import { createContext, useState, useEffect, useCallback, useContext } from "react";
import {
  getNotifications,
  getUnreadNotificationCount,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification as removeNotificationApi,
} from "../api/api";

export const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch unread count from FastAPI backend
  const fetchUnreadCount = useCallback(async () => {
    try {
      const data = await getUnreadNotificationCount();
      if (data && typeof data.count === "number") {
        setUnreadCount(data.count);
      }
    } catch (err) {
      console.warn("Could not load unread notification count:", err.message);
    }
  }, []);

  // Fetch notifications list from FastAPI backend
  const fetchNotifications = useCallback(async (params = {}) => {
    setLoading(true);
    setError(null);
    try {
      const data = await getNotifications(params);
      if (data && Array.isArray(data.notifications)) {
        setNotifications(data.notifications);
      }
    } catch (err) {
      console.error("Failed to load notifications list:", err);
      setError("Unable to load notifications. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Mark single notification as read
  const markAsRead = async (notificationId) => {
    // Optimistic UI update
    setNotifications((prev) =>
      prev.map((n) => (n.id === notificationId ? { ...n, is_read: true } : n))
    );
    setUnreadCount((prev) => Math.max(0, prev - 1));

    try {
      await markNotificationRead(notificationId);
      await fetchUnreadCount();
    } catch (err) {
      console.error("Failed to mark notification read:", err);
      fetchNotifications();
    }
  };

  // Mark all notifications as read
  const markAllAsRead = async () => {
    // Optimistic UI update
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    setUnreadCount(0);

    try {
      await markAllNotificationsRead();
      await fetchUnreadCount();
    } catch (err) {
      console.error("Failed to mark all notifications read:", err);
      fetchNotifications();
    }
  };

  // Delete notification
  const removeNotification = async (notificationId) => {
    const item = notifications.find((n) => n.id === notificationId);
    setNotifications((prev) => prev.filter((n) => n.id !== notificationId));
    if (item && !item.is_read) {
      setUnreadCount((prev) => Math.max(0, prev - 1));
    }

    try {
      await removeNotificationApi(notificationId);
      await fetchUnreadCount();
    } catch (err) {
      console.error("Failed to delete notification:", err);
      fetchNotifications();
    }
  };

  // Set up 30-second polling for live updates without full page reload
  useEffect(() => {
    fetchUnreadCount();
    fetchNotifications();

    const intervalId = setInterval(() => {
      fetchUnreadCount();
      fetchNotifications();
    }, 30000);

    return () => clearInterval(intervalId);
  }, [fetchUnreadCount, fetchNotifications]);

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        loading,
        error,
        fetchNotifications,
        fetchUnreadCount,
        markAsRead,
        markAllAsRead,
        removeNotification,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error("useNotifications must be used within a NotificationProvider");
  }
  return context;
}
