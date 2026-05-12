import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { LoginCredentials, AuthResponse } from "@/types";
import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/stores/auth-store";

export function useAuth() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const { login: setAuth, logout: clearAuth, user, token, isAuthenticated } = useAuthStore();

  const loginMutation = useMutation({
    mutationFn: (credentials: LoginCredentials) => authService.login(credentials),
    onSuccess: (data: AuthResponse) => {
      setAuth(data.user, data.token, data.refreshToken);
      queryClient.clear();
      toast.success("Login successful!");
      router.push("/dashboard");
    },
    onError: (error: any) => {
      toast.error(error.message || "Login failed. Please check your credentials.");
    },
  });

  const logoutMutation = useMutation({
    mutationFn: () => authService.logout(),
    onSuccess: () => {
      clearAuth();
      queryClient.clear();
      toast.success("Logged out successfully");
      router.push("/auth/login");
    },
    onError: () => {
      clearAuth();
      queryClient.clear();
      router.push("/auth/login");
    },
  });

  const login = (credentials: LoginCredentials) => {
    return loginMutation.mutateAsync(credentials);
  };

  const logout = () => {
    return logoutMutation.mutateAsync();
  };

  return {
    login,
    logout,
    user,
    token,
    isAuthenticated,
    isLoading: loginMutation.isPending || logoutMutation.isPending,
  };
}
