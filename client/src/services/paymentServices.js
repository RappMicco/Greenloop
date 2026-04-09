const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// ADDED: create PayMongo payment link for the logged-in resident
export const createPaymentLink = async () => {
  const response = await fetch(`${API_URL}/payments/create-link`, {
    method: "POST",
    credentials: "include",
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to create payment link");
  }

  return data;
};

// ADDED: get current payment status
export const getMyPaymentStatus = async () => {
  const response = await fetch(`${API_URL}/payments/my-status`, {
    method: "GET",
    credentials: "include",
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch payment status");
  }

  return data;
};

// ADDED: demo-only simulate payment success
export const simulatePaymentSuccess = async () => {
  const response = await fetch(`${API_URL}/payments/simulate-success`, {
    method: "PATCH",
    credentials: "include",
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to simulate payment success");
  }

  return data;
};