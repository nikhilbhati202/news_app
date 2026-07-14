import { apiFetch } from "@/lib/api-client";
import type { AuditLogEntry } from "@/types/audit-log";
import type { PaginatedResult } from "@/types/reporter";

export interface ListAuditLogsParams {
  page?: number;
  limit?: number;
  actorId?: string;
  entityType?: string;
}

function buildQuery(params: ListAuditLogsParams): string {
  const search = new URLSearchParams();
  if (params.page) search.set("page", String(params.page));
  if (params.limit) search.set("limit", String(params.limit));
  if (params.actorId) search.set("actorId", params.actorId);
  if (params.entityType) search.set("entityType", params.entityType);
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

export const auditLogService = {
  list: (params: ListAuditLogsParams = {}) =>
    apiFetch<PaginatedResult<AuditLogEntry>>(`/admin/audit-logs${buildQuery(params)}`),
};
