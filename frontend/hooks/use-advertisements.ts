"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { adminAdvertisementsService } from "@/services/advertisements.service";
import type { AdPlacement } from "@/types/advertisement";
import type { AdvertisementFormValues } from "@/validations/advertisement.schema";

const KEY = ["admin-advertisements"] as const;

export function useAdvertisements(params: {
  page?: number;
  limit?: number;
  placementType?: AdPlacement;
}) {
  return useQuery({
    queryKey: [...KEY, params],
    queryFn: () => adminAdvertisementsService.list(params),
    placeholderData: (previous) => previous,
  });
}

export function useCreateAdvertisement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: AdvertisementFormValues) => adminAdvertisementsService.create(values),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: KEY }),
  });
}

export function useUpdateAdvertisement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      ...values
    }: { id: string } & Partial<AdvertisementFormValues> & { isActive?: boolean }) =>
      adminAdvertisementsService.update(id, values),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: KEY }),
  });
}

export function useDeleteAdvertisement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminAdvertisementsService.remove(id),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: KEY }),
  });
}
