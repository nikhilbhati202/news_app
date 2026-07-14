"use client";

import { useQuery } from "@tanstack/react-query";
import { auditLogService, type ListAuditLogsParams } from "@/services/audit-log.service";

export function useAuditLogs(params: ListAuditLogsParams) {
  return useQuery({
    queryKey: ["audit-logs", params],
    queryFn: () => auditLogService.list(params),
    placeholderData: (previous) => previous,
  });
}
