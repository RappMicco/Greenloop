const API_BASE_URL = import.meta.env.VITE_API_URL;

export async function getAllTrucks() {
  const response = await fetch(`${API_BASE_URL}/admin/trucks`, {
    method: "GET",
    credentials: "include",
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch trucks");
  }

  return data;
}

export async function getAvailableTrucks() {
  const response = await fetch(`${API_BASE_URL}/admin/trucks/available`, {
    method: "GET",
    credentials: "include",
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch available trucks");
  }

  return data;
}

export async function createTruck(bodyData) {
  const response = await fetch(`${API_BASE_URL}/admin/trucks`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(bodyData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to create truck");
  }

  return data;
}

export async function updateTruckStatus(id, bodyData) {
  const response = await fetch(`${API_BASE_URL}/admin/trucks/${id}/status`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(bodyData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to update truck status");
  }

  return data;
}

// ADDED: used for Truck Management modal
// ADDED: updates truckNumber, plateNumber, and status (available / maintenance only)
export async function updateTruckDetails(id, bodyData) {
  const response = await fetch(
    `${API_BASE_URL}/admin/trucks/${id}/details`, // ADDED: new endpoint for truck details update
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify(bodyData),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to update truck details");
  }

  return data;
}