"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/store/auth-store";
import { ApiError } from "@/lib/api-client";

export const AUTH_ME_QUERY_KEY = ["auth", "me"] as const;

export function useCurrentUser() {
  const setUser = useAuthStore((state) => state.setUser);

  const query = useQuery({
    queryKey: AUTH_ME_QUERY_KEY,
    queryFn: authService.me,
    retry: false,
    throwOnError: false,
  });

  useEffect(() => {
    if (query.data) {
      setUser(query.data);
    } else if (query.error instanceof ApiError && query.error.status === 401) {
      setUser(null);
    }
  }, [query.data, query.error, setUser]);

  return query;
}

export function useLogin() {
  return useMutation({
    mutationFn: ({
      email,
      password,
      rememberMe,
    }: {
      email: string;
      password: string;
      rememberMe?: boolean;
    }) => authService.login(email, password, rememberMe),
  });
}

export function useLoginMfa() {
  return useMutation({
    mutationFn: ({ challengeToken, code }: { challengeToken: string; code: string }) =>
      authService.loginMfa(challengeToken, code),
  });
}

export function useMfaEnable() {
  return useMutation({
    mutationFn: ({ setupToken, code }: { setupToken: string; code: string }) =>
      authService.enableMfa(setupToken, code),
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  const setUser = useAuthStore((state) => state.setUser);

  return useMutation({
    mutationFn: authService.logout,
    onSuccess: () => {
      setUser(null);
      queryClient.setQueryData(AUTH_ME_QUERY_KEY, null);
    },
  });
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: (email: string) => authService.forgotPassword(email),
  });
}

export function useResetPassword() {
  return useMutation({
    mutationFn: ({ token, newPassword }: { token: string; newPassword: string }) =>
      authService.resetPassword(token, newPassword),
  });
}

export function useChangePassword() {
  const queryClient = useQueryClient();
  const setUser = useAuthStore((state) => state.setUser);

  return useMutation({
    mutationFn: ({
      currentPassword,
      newPassword,
    }: {
      currentPassword: string;
      newPassword: string;
    }) => authService.changePassword(currentPassword, newPassword),
    onSuccess: () => {
      // Backend revokes all sessions and clears cookies on password change.
      setUser(null);
      queryClient.setQueryData(AUTH_ME_QUERY_KEY, null);
    },
  });
}
