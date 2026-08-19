const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:9099";

export async function loginUser(loginData) {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(loginData),
  });
  return response.json();
}

export async function predictRisk(childData) {
  const token = localStorage.getItem("malnutrition_token");

  const headers = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}/predict-risk`, {
    method: "POST",
    headers,
    body: JSON.stringify(childData),
  });

  const data = await response.json();

  if (!response.ok) {
    const errorMsg =
      data?.detail?.message ||
      (typeof data?.detail === "string" ? data.detail : null) ||
      "Malnutrition risk prediction failed.";
    throw new Error(errorMsg);
  }

  return data;
}

export async function registerChild(childData) {
  const token = localStorage.getItem("malnutrition_token");

  const headers = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}/predict`, {
    method: "POST",
    headers,
    body: JSON.stringify(childData),
  });

  const data = await response.json();

  if (!response.ok) {
    const errorMsg =
      data?.detail?.message ||
      (typeof data?.detail === "string" ? data.detail : null) ||
      "Unable to evaluate risk for beneficiary.";
    throw new Error(errorMsg);
  }

  return data;
}

export async function generateNutritionPlan(caseId, preferences = {}) {
  const token = localStorage.getItem("malnutrition_token");
  const headers = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const response = await fetch(`${API_BASE_URL}/nutrition-plans/generate`, {
    method: "POST",
    headers,
    body: JSON.stringify({ case_id: caseId, preferences }),
  });

  const data = await response.json();
  if (!response.ok) {
    const errorMsg =
      data?.detail?.message ||
      (typeof data?.detail === "string" ? data.detail : null) ||
      "Failed to generate nutrition plan.";
    throw new Error(errorMsg);
  }
  return data;
}

export async function saveNutritionPlan(planData) {
  const token = localStorage.getItem("malnutrition_token");
  const headers = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const response = await fetch(`${API_BASE_URL}/nutrition-plans`, {
    method: "POST",
    headers,
    body: JSON.stringify(planData),
  });

  const data = await response.json();
  if (!response.ok) {
    const errorMsg =
      data?.detail?.message ||
      (typeof data?.detail === "string" ? data.detail : null) ||
      "Failed to save nutrition plan.";
    throw new Error(errorMsg);
  }
  return data;
}

export async function getAllNutritionPlans() {
  const token = localStorage.getItem("malnutrition_token");
  const headers = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const response = await fetch(`${API_BASE_URL}/nutrition-plans`, {
    method: "GET",
    headers,
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.detail?.message || "Failed to fetch nutrition plans.");
  }
  return data;
}

export async function getNutritionPlanByChild(caseId) {
  const token = localStorage.getItem("malnutrition_token");
  const headers = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const response = await fetch(`${API_BASE_URL}/nutrition-plans/${caseId}`, {
    method: "GET",
    headers,
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.detail?.message || "Nutrition plan not found.");
  }
  return data;
}

export async function deleteNutritionPlan(planId) {
  const token = localStorage.getItem("malnutrition_token");
  const headers = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const response = await fetch(`${API_BASE_URL}/nutrition-plans/${planId}`, {
    method: "DELETE",
    headers,
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.detail?.message || "Failed to delete nutrition plan.");
  }
  return data;
}

export async function getNotifications(params = {}) {
  const token = localStorage.getItem("malnutrition_token");
  const headers = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const query = new URLSearchParams();
  if (params.unreadOnly) query.append("unread_only", "true");
  if (params.priority && params.priority !== "all") query.append("priority", params.priority);
  if (params.type && params.type !== "all") query.append("type", params.type);
  if (params.limit) query.append("limit", params.limit);
  if (params.offset) query.append("offset", params.offset);

  const queryString = query.toString() ? `?${query.toString()}` : "";
  const response = await fetch(`${API_BASE_URL}/notifications${queryString}`, {
    method: "GET",
    headers,
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.detail?.message || "Failed to fetch notifications.");
  }
  return data;
}

export async function getUnreadNotificationCount() {
  const token = localStorage.getItem("malnutrition_token");
  const headers = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const response = await fetch(`${API_BASE_URL}/notifications/unread-count`, {
    method: "GET",
    headers,
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.detail?.message || "Failed to fetch unread notification count.");
  }
  return data;
}

export async function markNotificationRead(notificationId) {
  const token = localStorage.getItem("malnutrition_token");
  const headers = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const response = await fetch(`${API_BASE_URL}/notifications/${notificationId}/read`, {
    method: "PUT",
    headers,
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.detail?.message || "Failed to mark notification as read.");
  }
  return data;
}

export async function markAllNotificationsRead() {
  const token = localStorage.getItem("malnutrition_token");
  const headers = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const response = await fetch(`${API_BASE_URL}/notifications/read-all`, {
    method: "PUT",
    headers,
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.detail?.message || "Failed to mark all notifications as read.");
  }
  return data;
}

export async function deleteNotification(notificationId) {
  const token = localStorage.getItem("malnutrition_token");
  const headers = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const response = await fetch(`${API_BASE_URL}/notifications/${notificationId}`, {
    method: "DELETE",
    headers,
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.detail?.message || "Failed to delete notification.");
  }
  return data;
}

export { API_BASE_URL };