export const AUTH_STORAGE_KEY = "zerodha-clone-authenticated";

export const setAuthenticated = () => {
  window.localStorage.setItem(AUTH_STORAGE_KEY, "true");
};

export const clearAuthenticated = () => {
  window.localStorage.removeItem(AUTH_STORAGE_KEY);
};

export const isAuthenticated = () => {
  return window.localStorage.getItem(AUTH_STORAGE_KEY) === "true";
};
