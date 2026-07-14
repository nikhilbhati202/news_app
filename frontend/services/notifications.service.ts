import { apiFetch } from "@/lib/api-client";
import type { AppNotification } from "@/types/notification";
import type { PaginatedResult } from "@/types/reporter";

export const notificationsService = {
  list: (params: { page?: number; limit?: number; unreadOnly?: boolean } = {}) => {
    const search = new URLSearchParams();
    if (params.page) search.set("page", String(params.page));
    if (params.limit) search.set("limit", String(params.limit));
    if (params.unreadOnly) search.set("unreadOnly", "true");
    const qs = search.toString();
    return apiFetch<PaginatedResult<AppNotification>>(`/notifications${qs ? `?${qs}` : ""}`);
  },

  unreadCount: () => apiFetch<{ count: number }>("/notifications/unread-count"),

  markRead: (id: string) =>
    apiFetch<{ count: number }>(`/notifications/${id}/read`, { method: "PATCH" }),

  markAllRead: () =>
    apiFetch<{ count: number }>("/notifications/read-all", { method: "PATCH" }),
};
