"use client";

import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getSocket } from "@/lib/socket";
import { notificationsService } from "@/services/notifications.service";
import type { AppNotification } from "@/types/notification";
import type { PaginatedResult } from "@/types/reporter";

// The bell dropdown always shows this fixed page/slice so a live socket push
// has a stable cache key to prepend into.
const LIST_PARAMS = { page: 1, limit: 10 } as const;

const NOTIFICATIONS_KEY = ["notifications", LIST_PARAMS] as const;
const UNREAD_COUNT_KEY = ["notifications", "unread-count"] as const;

export function useNotifications() {
  return useQuery({
    queryKey: NOTIFICATIONS_KEY,
    queryFn: () => notificationsService.list(LIST_PARAMS),
  });
}

export function useUnreadNotificationCount() {
  return useQuery({
    queryKey: UNREAD_COUNT_KEY,
    queryFn: notificationsService.unreadCount,
  });
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => notificationsService.markRead(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_KEY });
      void queryClient.invalidateQueries({ queryKey: UNREAD_COUNT_KEY });
    },
  });
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => notificationsService.markAllRead(),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_KEY });
      void queryClient.invalidateQueries({ queryKey: UNREAD_COUNT_KEY });
    },
  });
}

/** Connects the shared socket to live-push new notifications into the bell. */
export function useNotificationSocket(currentUserId: string | undefined) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!currentUserId) return;
    const socket = getSocket();

    function onNotification(notification: AppNotification) {
      queryClient.setQueryData<PaginatedResult<AppNotification>>(
        NOTIFICATIONS_KEY,
        (previous) =>
          previous
            ? {
                ...previous,
                items: [notification, ...previous.items].slice(0, LIST_PARAMS.limit),
                total: previous.total + 1,
              }
            : previous,
      );
      queryClient.setQueryData<{ count: number }>(UNREAD_COUNT_KEY, (previous) => ({
        count: (previous?.count ?? 0) + 1,
      }));
      toast.info(notification.title, { description: notification.body });
    }

    socket.on("notification", onNotification);
    return () => {
      socket.off("notification", onNotification);
    };
  }, [currentUserId, queryClient]);
}
