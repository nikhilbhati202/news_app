"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { reportersService, type ListReportersParams } from "@/services/reporters.service";

const REPORTERS_QUERY_KEY = ["reporters"] as const;

export function useReporters(params: ListReportersParams) {
  return useQuery({
    queryKey: [...REPORTERS_QUERY_KEY, params],
    queryFn: () => reportersService.list(params),
    placeholderData: (previous) => previous,
  });
}

export function useProvisionReporter() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: reportersService.provision,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: REPORTERS_QUERY_KEY });
    },
  });
}

export function useUpdateReporterStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      reportersService.updateStatus(id, isActive),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: REPORTERS_QUERY_KEY });
    },
  });
}

export function useDeleteReporter() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => reportersService.remove(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: REPORTERS_QUERY_KEY });
    },
  });
}
