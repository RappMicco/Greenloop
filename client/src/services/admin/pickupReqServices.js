const API_BASE_URL = import.meta.env.VITE_API_URL;

export async function getAllPickupRequests(filters = {}) {
  const queryParams = new URLSearchParams();

  if (filters.status) {
    queryParams.append("status", filters.status);
  }

  if (filters.wasteType) {
    queryParams.append("wasteType", filters.wasteType);
  }

  const response = await fetch(
    `${API_BASE_URL}/admin/pickup-requests?${queryParams.toString()}`,
    {
      method: "GET",
      credentials: "include",
    }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch pickup requests");
  }

  return response.json();
}

export async function getSinglePickupRequest(id) {
  const response = await fetch(`${API_BASE_URL}/admin/pickup-requests/${id}`, {
    method: "GET",
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("Failed to fetch pickup request");
  }

  return response.json();
}

export async function assignCollectorToPickup(id, bodyData) {
  const response = await fetch(`${API_BASE_URL}/admin/pickup-requests/${id}/assign`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(bodyData),
  });

  if (!response.ok) {
    throw new Error("Failed to assign collector");
  }

  return response.json();
}

// export async function cancelPickupRequest(id) {
//   const response = await fetch(`${API_BASE_URL}/api/lgu/pickup-requests/${id}/cancel`, {
//     method: "PATCH",
//     credentials: "include",
//   });

//   if (!response.ok) {
//     throw new Error("Failed to cancel pickup request");
//   }

//   return response.json();
// }