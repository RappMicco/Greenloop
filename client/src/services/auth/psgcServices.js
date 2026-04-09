const PSGC_BASE_URL = "https://psgc.cloud/api/v2";

// ========================
// ADDED: normalize PSGC v2 response into array
// ========================
const normalizeArray = (data) => {
  if (Array.isArray(data)) return data;
  if (data?.data) return data.data;
  return [];
};

// ========================
// ADDED: helper to fetch PSGC data safely
// ========================
const fetchPSGC = async (url) => {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Failed to fetch PSGC data");
  }

  const data = await response.json();
  return normalizeArray(data);
};

// ========================
// ADDED: get all provinces
// ========================
export const getProvinces = async () => {
  const data = await fetchPSGC(`${PSGC_BASE_URL}/provinces`);
  return data.sort((a, b) => a.name.localeCompare(b.name));
};

// ========================
// ADDED: get cities/municipalities by province code
// ========================
export const getCitiesMunicipalitiesByProvince = async (provinceCode) => {
  if (!provinceCode) return [];

  const data = await fetchPSGC(
    `${PSGC_BASE_URL}/provinces/${provinceCode}/cities-municipalities`
  );

  return data.sort((a, b) => a.name.localeCompare(b.name));
};

// ========================
// ADDED: get barangays by city/municipality code
// ========================
export const getBarangaysByCityMunicipality = async (cityMunicipalityCode) => {
  if (!cityMunicipalityCode) return [];

  const data = await fetchPSGC(
    `${PSGC_BASE_URL}/cities-municipalities/${cityMunicipalityCode}/barangays`
  );

  return data.sort((a, b) => a.name.localeCompare(b.name));
};

// ========================
// ADDED: get lat/lng using Nominatim
// ========================
export const getCoordinatesFromAddress = async (address) => {
  const q = `${address.barangay}, ${address.city}, ${address.province}, Philippines`;

  const response = await fetch(
    `${import.meta.env.VITE_API_URL}/geocode?address=${encodeURIComponent(q)}`,
    { credentials: "include" }
  );

  if (!response.ok) {
    throw new Error("Failed to fetch coordinates");
  }

  const data = await response.json();

  if (!data?.lat || !data?.lng) {
    return { lat: null, lng: null };
  }

  return { lat: data.lat, lng: data.lng };
};