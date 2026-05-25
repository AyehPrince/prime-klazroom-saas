import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api",
});

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const storage = localStorage.getItem("auth-storage");

    if (storage) {
      const parsed = JSON.parse(storage);
      const token = parsed?.state?.token;

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
  if (
    error.response?.status === 401 &&
    typeof window !== "undefined"
  ) {
    localStorage.removeItem("auth-storage");
    window.location.href = "/login";
  }

  return Promise.reject(error);
}
);

export default api;