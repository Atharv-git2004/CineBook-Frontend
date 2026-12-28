import axios from "axios";

/**
 * @desc    API Configuration Utility
 * Manages global request/response logic, authentication headers, and error handling.
 */

// Auto-select local backend on localhost and Render backend in production.
// Set VITE_API_URL in .env / Vercel to override explicitly.
const isLocalhost =
  typeof window !== "undefined" &&
  (window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1");

const BASE_URL =
  import.meta.env.VITE_API_URL?.trim() ||
  (isLocalhost
    ? "http://localhost:5000/api"
    : "https://cinebook-backend-m3ny.onrender.com/api");

const API = axios.create({
  baseURL: BASE_URL,
  timeout: 45000,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

/**
 * REQUEST INTERCEPTOR
 */
API.interceptors.request.use(
  (config) => {
    try {
      let token = localStorage.getItem("token");

      if (!token) {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
          try {
            const parsedUser = JSON.parse(storedUser);
            token = parsedUser?.token || parsedUser?.accessToken;
          } catch (e) {
            console.error("Malformed user data in localStorage");
          }
        }
      }

      if (token) {
        const cleanToken = token.replace(/^"(.*)"$/, '$1');
        config.headers.Authorization = `Bearer ${cleanToken}`; 
      }
    } catch (err) {
      console.error("Axios Request Interceptor Error:", err);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/**
 * RESPONSE INTERCEPTOR
 */
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!error.response) {
      console.error("Network Error: Backend unreachable.");
      return Promise.reject(error);
    }

    const { status, config, data } = error.response;

    if (status === 401) {
      const isAuthPath = config.url.includes("/login") || config.url.includes("/register");
      if (!isAuthPath && !window.location.pathname.includes("/login")) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setTimeout(() => {
          window.location.href = "/login?expired=true";
        }, 500);
      }
    }

    if (status === 500) {
      console.group("❌ Backend Server Error (500)");
      console.error(`URL: ${config.url}`);
      console.error(`Message: ${data.message || 'No message provided'}`);
      console.error(`Debug Error: ${data.error || 'Check backend logs'}`);
      console.groupEnd();
    }

    return Promise.reject(error);
  }
);

export default API;