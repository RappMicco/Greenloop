const BASE_URL = import.meta.env.VITE_API_URL + "/resident";
const LEADERBOARD_URL = import.meta.env.VITE_API_URL + "/leaderboard";

export const getResidentProfile = async () => {
  const res = await fetch(`${BASE_URL}/profile`, {
    method: "GET",
    credentials: "include",
  });
  return res.json();
};

export const updateResidentProfile = async (data) => {
  const res = await fetch(`${BASE_URL}/profile`, {
    method: "PUT",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
};

export const getDropOffAreas = async () => {
  const res = await fetch(`${BASE_URL}/dropoff-areas`, {
    method: "GET",
    credentials: "include",
  });
  return res.json();
};

export const getPickupRequestSummary = async () => {
  const res = await fetch(`${BASE_URL}/pickup-requests/summary`, {
    method: "GET",
    credentials: "include",
  });
  return res.json();
};

export const getPickupRequests = async () => {
  const res = await fetch(`${BASE_URL}/pickup-requests`, {
    method: "GET",
    credentials: "include",
  });
  return res.json();
};

export const createPickupRequest = async (data) => {
  const res = await fetch(`${BASE_URL}/pickup-requests`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
};

export const updatePickupRequest = async (id, data) => {
  const res = await fetch(`${BASE_URL}/pickup-requests/${id}`, {
    method: "PUT",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
};

export const cancelPickupRequest = async (id) => {
  const res = await fetch(`${BASE_URL}/pickup-requests/${id}/cancel`, {
    method: "PUT",
    credentials: "include",
  });
  return res.json();
};

export const submitPickupReview = async (id, { confirmed, rating, comment }) => {
  const res = await fetch(`${BASE_URL}/pickup-requests/${id}/review`, {
    method: "PUT",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ confirmed, rating, comment }),
  });
  return res.json();
};

export const getResidentLeaderboard = async () => {
  const res = await fetch(`${LEADERBOARD_URL}/residents`, { credentials: "include" });
  return res.json();
};

export const getBarangayLeaderboard = async () => {
  const res = await fetch(`${LEADERBOARD_URL}/barangay`, { credentials: "include" });
  return res.json();
};

export const getMyRank = async () => {
  const res = await fetch(`${LEADERBOARD_URL}/me`, { credentials: "include" });
  return res.json();
};
