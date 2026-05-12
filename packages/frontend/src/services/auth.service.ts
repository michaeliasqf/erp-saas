import api from "@/lib/api";
import { AuthResponse, LoginCredentials, User, ApiResponse } from "@/types";

function mapUser(raw: any): User {
  return {
    ...raw,
    name: `${raw.firstName || ''} ${raw.lastName || ''}`.trim(),
  };
}

export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await api.post<ApiResponse<any>>("/auth/login", credentials);
    const data = response.data.data;
    return {
      user: mapUser(data.user),
      token: data.tokens.accessToken,
      refreshToken: data.tokens.refreshToken,
    };
  },

  async logout(): Promise<void> {
    await api.post("/auth/logout");
  },

  async refreshToken(refreshToken: string): Promise<{ token: string; refreshToken: string }> {
    const response = await api.post<ApiResponse<any>>("/auth/refresh", { refreshToken });
    const data = response.data.data;
    return {
      token: data.tokens.accessToken,
      refreshToken: data.tokens.refreshToken,
      ...data,
    };
  },

  async getMe(): Promise<User> {
    const response = await api.get<ApiResponse<any>>("/auth/me");
    return mapUser(response.data.data);
  },

  async forgotPassword(email: string): Promise<void> {
    await api.post("/auth/forgot-password", { email });
  },

  async resetPassword(token: string, password: string): Promise<void> {
    await api.post("/auth/reset-password", { token, password });
  },
};
