
import axios from "axios";
import { logout } from "./auth";

const configuredApiUrl = process.env.NEXT_PUBLIC_API_URL?.trim();
const normalizeApiUrl = (url) => {
  const normalizedUrl = url.replace(/\/+$/, "");
  return /\/api$/i.test(normalizedUrl)
    ? normalizedUrl
    : `${normalizedUrl}/api`;
};

const apiBaseUrl =
  (configuredApiUrl && normalizeApiUrl(configuredApiUrl)) ||
  (process.env.NODE_ENV === "development" ? "http://localhost:5000/api" : "");

const invalidProductionApiUrl = (() => {
  if (process.env.NODE_ENV !== "production") return false;

  try {
    const url = new URL(apiBaseUrl);
    return (
      url.protocol !== "https:" ||
      ["localhost", "127.0.0.1", "::1"].includes(url.hostname)
    );
  } catch {
    return true;
  }
})();

const api = axios.create({
  baseURL: apiBaseUrl,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

api.interceptors.request.use(
  (config) => {
    if (invalidProductionApiUrl) {
      return Promise.reject(
        new Error(
          "Set NEXT_PUBLIC_API_URL to your public HTTPS backend URL in production; localhost is only for local development."
        )
      );
    }

    if (typeof window !== "undefined") {
      const token = sessionStorage.getItem("accessToken");

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = error.config?.url || "";
    const isAuthFormRequest =
      requestUrl.includes("/auth/login") ||
      requestUrl.includes("/auth/register") ||
      requestUrl.includes("/auth/agent/register");

    if (
      error.response?.status === 401 &&
      !isAuthFormRequest &&
      typeof window !== "undefined"
    ) {
      logout();
      window.location.replace(
        window.location.pathname.startsWith("/agent")
          ? "/agent/login"
          : "/user/login"
      );
    }

    return Promise.reject(error);
  }
);

export default api;
