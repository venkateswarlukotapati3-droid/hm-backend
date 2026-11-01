import Cookies from "js-cookie";

/**
 * API Service Module (NxtWave Fetch Helper)
 * ------------------------------------------
 * 1. Reads jwt_token from Cookies and attaches Bearer Authorization header.
 * 2. Standardizes REST fetch calls with error handling.
 * 3. Supports JSON payloads, FormData (file uploads), and direct file downloads.
 */
export const API_ORIGIN = import.meta.env.VITE_API_BASE_URL
  ? import.meta.env.VITE_API_BASE_URL.replace(/\/+$/, "")
  : "http://localhost:5000";

export const API_BASE_URL = `${API_ORIGIN}/api`;

export const getAuthHeader = () => {
  const jwtToken = Cookies.get("jwt_token");
  return jwtToken ? { Authorization: `Bearer ${jwtToken}` } : {};
};

export const apiRequest = async (endpoint, method = "GET", body = null) => {
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;

  const headers = {
    ...getAuthHeader(),
  };

  if (!isFormData) {
    headers["Content-Type"] = "application/json";
  }

  const config = {
    method,
    headers,
  };

  if (body) {
    config.body = isFormData ? body : JSON.stringify(body);
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    let data;
    try {
      data = await response.json();
    } catch (e) {
      data = {};
    }

    if (!response.ok) {
      const errMsg =
        data.message ||
        data.error ||
        (typeof data === "string" ? data : `Request failed with status ${response.status}`);
      throw new Error(errMsg);
    }

    return data;
  } catch (error) {
    throw error;
  }
};
