import { apiFetch } from "@/lib/api-client";
import type { PaginatedResult, ProvisionReporterResult, Reporter } from "@/types/reporter";

export interface ListReportersParams {
  page?: number;
  limit?: number;
  search?: string;
  isActive?: boolean;
}

function buildQuery(params: ListReportersParams): string {
  const search = new URLSearchParams();
  if (params.page) search.set("page", String(params.page));
  if (params.limit) search.set("limit", String(params.limit));
  if (params.search) search.set("search", params.search);
  if (params.isActive !== undefined) search.set("isActive", String(params.isActive));
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

export const reportersService = {
  list: (params: ListReportersParams = {}) =>
    apiFetch<PaginatedResult<Reporter>>(`/admin/reporters${buildQuery(params)}`),

  provision: (input: { email: string; displayName?: string; bio?: string }) =>
    apiFetch<ProvisionReporterResult>("/admin/reporters", {
      method: "POST",
      body: JSON.stringify(input),
    }),

  updateStatus: (id: string, isActive: boolean) =>
    apiFetch<Reporter>(`/admin/reporters/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ isActive }),
    }),

  remove: (id: string) =>
    apiFetch<{ message: string }>(`/admin/reporters/${id}`, { method: "DELETE" }),
};
