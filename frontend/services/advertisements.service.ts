import { apiFetch } from "@/lib/api-client";
import type { Advertisement, AdPlacement } from "@/types/advertisement";
import type { PaginatedResult } from "@/types/reporter";
import type { AdvertisementFormValues } from "@/validations/advertisement.schema";

export const adminAdvertisementsService = {
  list: (params: { page?: number; limit?: number; placementType?: AdPlacement } = {}) => {
    const search = new URLSearchParams();
    if (params.page) search.set("page", String(params.page));
    if (params.limit) search.set("limit", String(params.limit));
    if (params.placementType) search.set("placementType", params.placementType);
    const qs = search.toString();
    return apiFetch<PaginatedResult<Advertisement>>(`/admin/advertisements${qs ? `?${qs}` : ""}`);
  },

  create: (values: AdvertisementFormValues) =>
    apiFetch<Advertisement>("/admin/advertisements", {
      method: "POST",
      body: JSON.stringify(values),
    }),

  update: (id: string, values: Partial<AdvertisementFormValues> & { isActive?: boolean }) =>
    apiFetch<Advertisement>(`/admin/advertisements/${id}`, {
      method: "PATCH",
      body: JSON.stringify(values),
    }),

  remove: (id: string) =>
    apiFetch<{ message: string }>(`/admin/advertisements/${id}`, { method: "DELETE" }),
};
