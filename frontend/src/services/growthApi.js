import { API_BASE_URL } from "../api/api";

export async function recordGrowthMeasurement(caseId, payload) {
  const token = localStorage.getItem("malnutrition_token");
  const response = await fetch(`${API_BASE_URL}/growth/${caseId}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(payload)
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.detail?.message || "Failed to record growth measurement.");
  }
  return data;
}

export async function getGrowthHistory(caseId) {
  const token = localStorage.getItem("malnutrition_token");
  const response = await fetch(`${API_BASE_URL}/growth/${caseId}/history`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.detail?.message || "Failed to fetch growth history.");
  }
  return data;
}

export async function getGrowthSummary(caseId) {
  const token = localStorage.getItem("malnutrition_token");
  const response = await fetch(`${API_BASE_URL}/growth/${caseId}/summary`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.detail?.message || "Failed to fetch growth summary.");
  }
  return data;
}

export async function deleteGrowthMeasurement(measurementId) {
  const token = localStorage.getItem("malnutrition_token");
  const response = await fetch(`${API_BASE_URL}/growth/measurement/${measurementId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.detail?.message || "Failed to delete measurement.");
  }
  return data;
}

export async function scheduleFollowUp(caseId, payload) {
  const token = localStorage.getItem("malnutrition_token");
  const response = await fetch(`${API_BASE_URL}/growth/${caseId}/followup`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(payload)
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.detail?.message || "Failed to schedule follow-up.");
  }
  return data;
}

export async function getFollowUps(caseId) {
  const token = localStorage.getItem("malnutrition_token");
  const response = await fetch(`${API_BASE_URL}/growth/${caseId}/followups`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.detail?.message || "Failed to fetch follow-ups.");
  }
  return data;
}

export async function downloadGrowthPDF(caseId) {
  const token = localStorage.getItem("malnutrition_token");
  const response = await fetch(`${API_BASE_URL}/growth/${caseId}/pdf`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
  if (!response.ok) {
    throw new Error("Failed to download Growth Monitoring PDF report.");
  }
  const blob = await response.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `NutriMap_Growth_Report_${caseId}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
}
