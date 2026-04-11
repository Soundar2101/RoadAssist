import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  headers: { "Content-Type": "application/json" },
});

export function setAuthToken(token) {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
    localStorage.setItem("roadassist-token", token);
  } else {
    delete api.defaults.headers.common.Authorization;
    localStorage.removeItem("roadassist-token");
  }
}

const saved = localStorage.getItem("roadassist-token");
if (saved) {
  api.defaults.headers.common.Authorization = `Bearer ${saved}`;
}

export default api;
