const API_URL = `${import.meta.env.VITE_API_URL}/area`;

export const getAllDropOffAreas = async (filters = {}) => {
  const queryParams = new URLSearchParams();

  if (filters.status) queryParams.append("status", filters.status);
  if (filters.areaType) queryParams.append("areaType", filters.areaType);
  if (filters.barangay) queryParams.append("barangay", filters.barangay);
  if (filters.search) queryParams.append("search", filters.search);

  const response = await fetch(`${API_URL}?${queryParams.toString()}`, {
    method: "GET",
    credentials: "include",
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch drop-off areas");
  }

  return data;
};

export const createDropOffArea = async (payload) => {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to create drop-off area");
  }

  return data;
};

export const updateDropOffArea = async (id, payload) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to update drop-off area");
  }

  return data;
};

export const toggleDropOffAreaStatus = async (id) => {
  const response = await fetch(`${API_URL}/${id}/toggle-status`, {
    method: "PATCH",
    credentials: "include",
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to toggle drop-off area status");
  }

  return data;
};

export const deleteDropOffArea = async (id) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
    credentials: "include",
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to delete drop-off area");
  }

  return data;
};