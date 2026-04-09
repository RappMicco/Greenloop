const API_BASE_URL = import.meta.env.VITE_API_URL;

export async function getDashboardAnalytics() {
  const response = await fetch(`${API_BASE_URL}/admin/dashboard/analytics`, {
    method: "GET",
    credentials: "include",
  });

  const data = await response.json(); // ADDED: parse response body first for better error message

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch analytics"); // CHANGED: use backend message if available
  }

  return data; // CHANGED: return parsed data
}

export async function getDashboardSummary() {
  const response = await fetch(`${API_BASE_URL}/admin/dashboard/summary`, {
    method: "GET",
    credentials: "include",
  });

  const data = await response.json(); // ADDED: parse response body first for better error message

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch summary"); // CHANGED: use backend message if available
  }

  return data; // CHANGED: return parsed data
}

// ADDED: fetch rule-guided AI insights for analytics page
export async function getRuleGuidedInsights() {
  const response = await fetch(`${API_BASE_URL}/admin/dashboard/insights`, {
    method: "GET",
    credentials: "include",
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch AI insights");
  }

  return data;
}