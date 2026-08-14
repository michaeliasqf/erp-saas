import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from "axios";
import { useAuthStore } from "@/stores/auth-store";

const api: AxiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1",
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 30000,
});

api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const { token } = useAuthStore.getState();
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      const { refreshToken, logout } = useAuthStore.getState();
      
      if (refreshToken) {
        try {
          const response = await axios.post(
            `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1"}/auth/refresh`,
            { refreshToken }
          );
          
          const { accessToken: newToken, refreshToken: newRefreshToken } = response.data.data.tokens;
          
          useAuthStore.getState().setToken(newToken, newRefreshToken);
          
          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
          }
          
          return api(originalRequest);
        } catch (refreshError) {
          logout();
          if (typeof window !== "undefined") {
            window.location.href = "/auth/login";
          }
          return Promise.reject(refreshError);
        }
      } else {
        logout();
        if (typeof window !== "undefined") {
          window.location.href = "/auth/login";
        }
      }
    }
    
    return Promise.reject(normalizeError(error));
  }
);

interface NormalizedError {
  message: string;
  status?: number;
  errors?: { field: string; message: string }[];
}

function normalizeError(error: AxiosError): NormalizedError {
  const responseData = error.response?.data as any;
  
  return {
    message: responseData?.message || error.message || "An unexpected error occurred",
    status: error.response?.status,
    errors: responseData?.errors || [],
  };
}

export default api;
