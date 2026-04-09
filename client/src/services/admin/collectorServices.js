import { getAllPickupRequests } from "./pickupReqServices.js";

const API_BASE_URL = import.meta.env.VITE_API_URL;

export async function getAllCollectors() {
  const response = await fetch(`${API_BASE_URL}/admin/collectors`, {
    method: "GET",
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("Failed to fetch collectors");
  }

  return response.json();
}

export async function createCollector(bodyData) {
  const response = await fetch(`${API_BASE_URL}/admin/collectors`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(bodyData),
  });

  if (!response.ok) {
    throw new Error("Failed to create collector");
  }

  return response.json();
}

export async function updateCollector(id, bodyData) {
  const response = await fetch(`${API_BASE_URL}/admin/collectors/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(bodyData),
  });

  if (!response.ok) {
    throw new Error("Failed to update collector");
  }

  return response.json();
}

export async function updateCollectorStatus(id) {
  const response = await fetch(
    `${API_BASE_URL}/admin/collectors/${id}/status`,
    {
      method: "PATCH",
      credentials: "include",
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to update collector status");
  }

  return data;
}

export async function assignTruckToCollector(collectorId, truckId) {
  const response = await fetch(
    `${API_BASE_URL}/admin/collectors/${collectorId}/assign-truck`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({ truckId }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to assign truck");
  }

  return data;
}

export async function removeTruckFromCollector(id) {
  const response = await fetch(
    `${API_BASE_URL}/admin/collectors/${id}/remove-truck`,
    {
      method: "PATCH",
      credentials: "include",
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to remove truck from collector");
  }

  return data;
}

export async function getCollectorsWithAssignedRequestCount() {
  const [collectorsResponse, pickupsResponse] = await Promise.all([
    getAllCollectors(),
    getAllPickupRequests(),
  ]);

  const collectors = collectorsResponse.data || [];
  const pickupRequests = pickupsResponse.data || [];

  const collectorsWithCount = collectors.map((collector) => {
    const assignedRequestsCount = pickupRequests.filter((pickup) => {
      const assignedCollectorId =
        typeof pickup.assignedCollector === "object"
          ? pickup.assignedCollector?._id
          : pickup.assignedCollector;

      return (
        assignedCollectorId === collector._id &&
        (pickup.status === "assigned" || pickup.status === "en_route")
      );
    }).length;

    return {
      ...collector,
      assignedRequestsCount,
    };
  });

  return {
    success: true,
    data: collectorsWithCount,
  };
}