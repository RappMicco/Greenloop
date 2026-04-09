const VITE_API_URL = import.meta.env.VITE_API_URL;

//assigned pickup request for today
export const getAssignedPickupRequest = async () => {
        const response = await fetch(`${VITE_API_URL}/collector/pickups`, {
            method: "GET",
            credentials: "include"
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error (data.message);
        };

        return data;
}
//Dashboard count
export const fetchStats = async () => {
        const response = await fetch (`${VITE_API_URL}/collector/dashboard`, {
            method: "GET",
            credentials: "include"
        });

        const stats = await response.json();
        
        if (!response.ok) {
            throw new Error(stats.message);
        }

        return stats;
};

//Get enroute status
export const fetchEnRouteStats = async () => {
        const response = await fetch (`${VITE_API_URL}/collector/dashboard-enroute`, {
            method: "GET",
            credentials: "include"
        });

        const enRouteRecords = await response.json();

        if (!response.ok) {
            throw new Error(enRouteRecords.message);
        }

        return enRouteRecords;
};

//Get Completed Status
export const fetchCompletedStatus = async () => {
        const response = await fetch (`${VITE_API_URL}/collector/list-of-completed-request`, {
            method: "GET",
            credentials: "include"
        });

        const completedRecords = await response.json();

         if (!response.ok) {
            throw new Error(completedRecords.message);
        }

        return completedRecords;
};

//profile
export const getProfile = async () => {
        const response = await fetch (`${VITE_API_URL}/collector/get/me`, {
            method: "GET",
            credentials: "include"
        });

        const profileData = await response.json();

        if (!response.ok) {
            throw new Error (profileData);
        }

        return profileData;
};

//Edit Profile
export const editProfile = async (formData) => {
        const response = await fetch (`${VITE_API_URL}/collector/patch/me`, {
            method: "PATCH",
            credentials: "include",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(formData)
        });

        const data = await response.json();

        if (!data.success) {
            const messages = data.errors?.map(err => err.msg) || [data.message];
            throw new Error(messages.join("\n"));
        }

        return data;
};

//open selected pickup request
export const openPickupRequest = async (id) => {
    const response = await fetch (`${VITE_API_URL}/collector/pickups/${id}`, {
        method: "GET",
        credentials: "include",
    });

    const pickupRequest = await response.json();

    if (!response.ok || !pickupRequest.success) {
        throw new Error(pickupRequest.message || "Failed to fetch pickup request");
    }

    return pickupRequest;
};

//get address lat and lng
export const getLatLng = async (address) => {
  if (!address) throw new Error("Address is required");
  const res = await fetch(
    `${VITE_API_URL}/geocode?address=${encodeURIComponent(address)}`,
    { credentials: "include" }
  );
  const data = await res.json();
  if (!data?.lat || !data?.lng) throw new Error("No location found for this address");
  return { lat: data.lat, lng: data.lng };
};

//update status to  enroute
export const startPickupRequest = async (id) => {
    const response = await fetch(`${VITE_API_URL}/collector/pickups/${id}/en-route`,{
            method: "PATCH",
            credentials: "include",
            headers: {
                "Content-Type": "application/json"
            }
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error ("startPickupRequest error:", data.message);
    }

    return data;
};

// fetch driving route from collector pos to destination
export const fetchRoute = async (fromLat, fromLng, toLat, toLng) => {
  const res = await fetch(
    `${VITE_API_URL}/route?fromLat=${fromLat}&fromLng=${fromLng}&toLat=${toLat}&toLng=${toLng}`
  );
  const data = await res.json();
  if (!res.ok || !data.route) throw new Error(data.error || "No route found");
  return data;
};

// upload and complete
export const completePickupRequest = async (id, imageFile) => {
    const formData = new FormData();

    formData.append("proof", imageFile);

    const response = await fetch(`${VITE_API_URL}/collector/pickups/${id}/complete`, {
        method: "PUT",
        body: formData,
        credentials: "include",
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Upload Failed!");
    }

    return data;
};