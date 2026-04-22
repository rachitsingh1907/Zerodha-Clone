const API_BASE_URL =
  process.env.REACT_APP_API_BASE_URL || "https://zerodha-clone-backend-e2d0.onrender.com";

export const buildApiUrl = (path) => `${API_BASE_URL}${path}`;

export { API_BASE_URL };
