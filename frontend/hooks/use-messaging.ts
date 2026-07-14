"use client";

import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getSocket } from "@/lib/socket";
import {
  adminMessagingService,
  reporterMessagingService,
  type SendMessagePayload,
} from "@/services/messaging.service";
import type {
  AdminConversationListItem,
  ChatMessage,
  ConversationUpdatedEvent,
  ReadReceiptEvent,
  TypingEvent,
} from "@/types/message";
import type { PaginatedResult } from "@/types/reporter";

// Live message lists always use this fixed page/limit so socket pushes have a
// stable cache key to append into; search is a separate, non-live lookup.
export const LIVE_MESSAGES_PARAMS = { page: 1, limit: 50 } as const;

const MY_CONVERSATION_KEY = ["my-conversation"] as const;
const MY_MESSAGES_KEY = ["my-conversation", "messages", LIVE_MESSAGES_PARAMS] as const;
const ADMIN_CONVERSATIONS_KEY = ["admin-conversations"] as const;

function adminMessagesKey(conversationId: string) {
  return ["admin-conversations", conversationId, "messages", LIVE_MESSAGES_PARAMS] as const;
}

function appendMessage(
  previous: PaginatedResult<ChatMessage> | undefined,
  message: ChatMessage,
): PaginatedResult<ChatMessage> | undefined {
  if (!previous) return previous;
  if (previous.items.some((item) => item.id === message.id)) return previous;
  return { ...previous, items: [...previous.items, message], total: previous.total + 1 };
}

// --- Reporter ---

export function useMyConversation() {
  return useQuery({
    queryKey: MY_CONVERSATION_KEY,
    queryFn: reporterMessagingService.getConversation,
  });
}

export function useMyMessages(params: { search?: string } = {}) {
  const queryParams = params.search ? { ...LIVE_MESSAGES_PARAMS, search: params.search } : LIVE_MESSAGES_PARAMS;
  return useQuery({
    queryKey: ["my-conversation", "messages", queryParams],
    queryFn: () => reporterMessagingService.listMessages(queryParams),
  });
}

export function useSendMyMessage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: SendMessagePayload) => reporterMessagingService.sendMessage(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: MY_MESSAGES_KEY });
      void queryClient.invalidateQueries({ queryKey: MY_CONVERSATION_KEY });
    },
  });
}

export function useMarkMyConversationRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => reporterMessagingService.markRead(),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: MY_CONVERSATION_KEY }),
  });
}

// --- Admin ---

export function useAdminConversations() {
  return useQuery({
    queryKey: ADMIN_CONVERSATIONS_KEY,
    queryFn: adminMessagingService.listConversations,
  });
}

export function useAdminMessages(conversationId: string | undefined, params: { search?: string } = {}) {
  const queryParams = params.search ? { ...LIVE_MESSAGES_PARAMS, search: params.search } : LIVE_MESSAGES_PARAMS;
  return useQuery({
    queryKey: ["admin-conversations", conversationId, "messages", queryParams],
    queryFn: () => adminMessagingService.listMessages(conversationId as string, queryParams),
    enabled: Boolean(conversationId),
  });
}

export function useSendAdminMessage(conversationId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: SendMessagePayload) => adminMessagingService.sendMessage(conversationId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminMessagesKey(conversationId) });
      void queryClient.invalidateQueries({ queryKey: ADMIN_CONVERSATIONS_KEY });
    },
  });
}

export function useMarkAdminConversationRead(conversationId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => adminMessagingService.markRead(conversationId),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ADMIN_CONVERSATIONS_KEY }),
  });
}

// --- Real-time ---

interface UseConversationSocketOptions {
  conversationId?: string;
  currentUserId?: string;
  scope: "reporter" | "admin";
}

export function useConversationSocket({
  conversationId,
  currentUserId,
  scope,
}: UseConversationSocketOptions) {
  const queryClient = useQueryClient();
  const [typingUserIds, setTypingUserIds] = useState<Set<string>>(new Set());
  const [peerLastReadAt, setPeerLastReadAt] = useState<string | null>(null);
  const typingTimeouts = useRef(new Map<string, ReturnType<typeof setTimeout>>());

  // Reset per-conversation state during render (not in an effect, and not via
  // a ref — refs can't be read/written during render) when the active
  // conversation changes, so stale typing/read state never leaks across
  // conversations.
  const [trackedConversationId, setTrackedConversationId] = useState(conversationId);
  if (trackedConversationId !== conversationId) {
    setTrackedConversationId(conversationId);
    setTypingUserIds(new Set());
    setPeerLastReadAt(null);
  }

  useEffect(() => {
    if (!conversationId) return;

    const socket = getSocket();
    const timeouts = typingTimeouts.current;
    socket.emit("join_conversation", { conversationId });

    function onNewMessage(message: ChatMessage) {
      if (message.conversationId !== conversationId) return;
      const key = scope === "reporter" ? MY_MESSAGES_KEY : adminMessagesKey(conversationId as string);
      queryClient.setQueryData<PaginatedResult<ChatMessage>>(key, (previous) =>
        appendMessage(previous, message),
      );
      if (scope === "reporter") {
        void queryClient.invalidateQueries({ queryKey: MY_CONVERSATION_KEY });
      }
    }

    function onConversationUpdated(payload: ConversationUpdatedEvent) {
      if (scope !== "admin") return;
      const list = queryClient.getQueryData<AdminConversationListItem[]>(ADMIN_CONVERSATIONS_KEY);
      const existing = list?.find((c) => c.id === payload.conversationId);
      if (!list || !existing) {
        void queryClient.invalidateQueries({ queryKey: ADMIN_CONVERSATIONS_KEY });
        return;
      }
      const isOpen = payload.conversationId === conversationId;
      const updated: AdminConversationListItem = {
        ...existing,
        lastMessageAt: payload.message.createdAt,
        lastMessage: payload.message,
        unreadCount: isOpen ? existing.unreadCount : existing.unreadCount + 1,
      };
      const next = [updated, ...list.filter((c) => c.id !== payload.conversationId)].sort(
        (a, b) =>
          new Date(b.lastMessageAt ?? b.createdAt).getTime() -
          new Date(a.lastMessageAt ?? a.createdAt).getTime(),
      );
      queryClient.setQueryData(ADMIN_CONVERSATIONS_KEY, next);
    }

    function onTyping(payload: TypingEvent) {
      if (payload.conversationId !== conversationId || payload.userId === currentUserId) return;
      const existingTimeout = timeouts.get(payload.userId);
      if (existingTimeout) clearTimeout(existingTimeout);

      setTypingUserIds((previous) => {
        const next = new Set(previous);
        if (payload.isTyping) next.add(payload.userId);
        else next.delete(payload.userId);
        return next;
      });

      if (payload.isTyping) {
        timeouts.set(
          payload.userId,
          setTimeout(() => {
            setTypingUserIds((previous) => {
              const next = new Set(previous);
              next.delete(payload.userId);
              return next;
            });
          }, 4000),
        );
      }
    }

    function onReadReceipt(payload: ReadReceiptEvent) {
      if (payload.conversationId !== conversationId || payload.userId === currentUserId) return;
      setPeerLastReadAt(payload.lastReadAt);
    }

    socket.on("new_message", onNewMessage);
    socket.on("conversation_updated", onConversationUpdated);
    socket.on("typing", onTyping);
    socket.on("read_receipt", onReadReceipt);

    return () => {
      socket.off("new_message", onNewMessage);
      socket.off("conversation_updated", onConversationUpdated);
      socket.off("typing", onTyping);
      socket.off("read_receipt", onReadReceipt);
      timeouts.forEach((timeout) => clearTimeout(timeout));
      timeouts.clear();
    };
  }, [conversationId, currentUserId, scope, queryClient]);

  function emitTyping(isTyping: boolean) {
    if (!conversationId) return;
    getSocket().emit("typing", { conversationId, isTyping });
  }

  return { typingUserIds, peerLastReadAt, emitTyping };
}
