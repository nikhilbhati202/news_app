"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { adminCategoriesService, publicCategoriesService } from "@/services/categories.service";

const ADMIN_KEY = ["admin-categories"] as const;

export function useAdminCategories() {
  return useQuery({ queryKey: ADMIN_KEY, queryFn: adminCategoriesService.list });
}

export function usePublicCategories() {
  return useQuery({ queryKey: ["public-categories"], queryFn: publicCategoriesService.list });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (name: string) => adminCategoriesService.create(name),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ADMIN_KEY }),
  });
}

export function useUpdateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...input }: { id: string; name?: string; isEnabled?: boolean }) =>
      adminCategoriesService.update(id, input),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ADMIN_KEY }),
  });
}
