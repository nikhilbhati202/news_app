import { apiFetch } from "@/lib/api-client";
import type { LoginResponse, PublicUser } from "@/types/auth";

export const authService = {
  login: (email: string, password: string, rememberMe?: boolean) =>
    apiFetch<LoginResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password, rememberMe }),
    }),

  loginMfa: (challengeToken: string, code: string) =>
    apiFetch<LoginResponse>("/auth/login/mfa", {
      method: "POST",
      body: JSON.stringify({ challengeToken, code }),
    }),

  enableMfa: (setupToken: string, code: string) =>
    apiFetch<LoginResponse>("/auth/mfa/enable", {
      method: "POST",
      body: JSON.stringify({ setupToken, code }),
    }),

  refresh: () => apiFetch<LoginResponse>("/auth/refresh", { method: "POST" }),

  logout: () => apiFetch<{ message: string }>("/auth/logout", { method: "POST" }),

  me: () => apiFetch<PublicUser>("/auth/me"),

  forgotPassword: (email: string) =>
    apiFetch<{ message: string }>("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),

  resetPassword: (token: string, newPassword: string) =>
    apiFetch<{ message: string }>("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({ token, newPassword }),
    }),

  changePassword: (currentPassword: string, newPassword: string) =>
    apiFetch<{ message: string }>("/auth/change-password", {
      method: "POST",
      body: JSON.stringify({ currentPassword, newPassword }),
    }),
};
