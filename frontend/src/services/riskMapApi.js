import { API_BASE_URL } from "../api/api";

export async function getRiskMapData(level = "state", riskLevel = "all", indicator = "all", search = "") {
  const token = localStorage.getItem("malnutrition_token");
  const headers = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const queryParams = new URLSearchParams({
    level,
    risk_level: riskLevel,
    indicator,
    search
  });

  const response = await fetch(`${API_BASE_URL}/risk-map?${queryParams.toString()}`, {
    method: "GET",
    headers
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.detail?.message || "Failed to load risk mapping data.");
  }
  return data;
}

export async function getIndiaOverview() {
  const token = localStorage.getItem("malnutrition_token");
  const headers = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const response = await fetch(`${API_BASE_URL}/risk-map/india`, {
    method: "GET",
    headers
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.detail?.message || "Failed to load India overview statistics.");
  }
  return data;
}

export async function searchLocations(query = "") {
  if (!query || query.trim().length < 2) return { success: true, results: [] };
  const token = localStorage.getItem("malnutrition_token");
  const headers = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const response = await fetch(`${API_BASE_URL}/risk-map/search?q=${encodeURIComponent(query)}`, {
    method: "GET",
    headers
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.detail?.message || "Failed to search locations.");
  }
  return data;
}

export async function getRiskMapSummary() {
  const token = localStorage.getItem("malnutrition_token");
  const headers = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const response = await fetch(`${API_BASE_URL}/risk-map/summary`, {
    method: "GET",
    headers
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.detail?.message || "Failed to load summary statistics.");
  }
  return data;
}

export async function getRiskMapWeights() {
  const token = localStorage.getItem("malnutrition_token");
  const headers = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const response = await fetch(`${API_BASE_URL}/risk-map/weights`, {
    method: "GET",
    headers
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.detail?.message || "Failed to load indicator weights.");
  }
  return data;
}

export async function getStates() {
  const token = localStorage.getItem("malnutrition_token");
  const headers = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const response = await fetch(`${API_BASE_URL}/risk-map/states`, { method: "GET", headers });
  const data = await response.json();
  if (!response.ok) throw new Error(data?.detail?.message || "Failed to load states.");
  return data;
}

export async function getDistricts(state = "") {
  const token = localStorage.getItem("malnutrition_token");
  const headers = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const query = state ? `?state=${encodeURIComponent(state)}` : "";
  const response = await fetch(`${API_BASE_URL}/risk-map/districts${query}`, { method: "GET", headers });
  const data = await response.json();
  if (!response.ok) throw new Error(data?.detail?.message || "Failed to load districts.");
  return data;
}

export async function getCities(district = "") {
  const token = localStorage.getItem("malnutrition_token");
  const headers = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const response = await fetch(`${API_BASE_URL}/risk-map/cities?district=${encodeURIComponent(district)}`, { method: "GET", headers });
  const data = await response.json();
  if (!response.ok) throw new Error(data?.detail?.message || "Failed to load local bodies.");
  return data;
}

export async function getWards(city = "") {
  const token = localStorage.getItem("malnutrition_token");
  const headers = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const response = await fetch(`${API_BASE_URL}/risk-map/wards?city=${encodeURIComponent(city)}`, { method: "GET", headers });
  const data = await response.json();
  if (!response.ok) throw new Error(data?.detail?.message || "Failed to load ward details.");
  return data;
}

export async function getLocationStatistics({ state = "", district = "", city = "", ward = "" } = {}) {
  const token = localStorage.getItem("malnutrition_token");
  const headers = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const params = new URLSearchParams();
  if (state) params.append("state", state);
  if (district) params.append("district", district);
  if (city) params.append("city", city);
  if (ward) params.append("ward", ward);

  const response = await fetch(`${API_BASE_URL}/risk-map/statistics?${params.toString()}`, { method: "GET", headers });
  const data = await response.json();
  if (!response.ok) throw new Error(data?.detail?.message || "Failed to load location statistics.");
  return data;
}

export async function getWardProfile(city = "", ward = "") {
  const token = localStorage.getItem("malnutrition_token");
  const headers = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const response = await fetch(`${API_BASE_URL}/risk-map/ward-profile?city=${encodeURIComponent(city)}&ward=${encodeURIComponent(ward)}`, { method: "GET", headers });
  const data = await response.json();
  if (!response.ok) throw new Error(data?.detail?.message || "Failed to load ward profile.");
  return data;
}

export async function getGeoJSON(level = "state", state = "") {
  const token = localStorage.getItem("malnutrition_token");
  const headers = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const query = new URLSearchParams({ level, state }).toString();
  const response = await fetch(`${API_BASE_URL}/risk-map/geojson?${query}`, { method: "GET", headers });
  const data = await response.json();
  if (!response.ok) throw new Error(data?.detail?.message || "Failed to load GeoJSON boundary.");
  return data;
}

export async function importWardDataset(file) {
  const token = localStorage.getItem("malnutrition_token");
  const formData = new FormData();
  formData.append("file", file);

  const headers = {};
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const response = await fetch(`${API_BASE_URL}/risk-map/import-wards`, {
    method: "POST",
    headers,
    body: formData
  });

  const data = await response.json();
  if (!response.ok) throw new Error(data?.detail?.message || "Failed to import ward dataset.");
  return data;
}
