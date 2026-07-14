import { apiFetch } from "@/lib/api-client";
import type {
  AdminConversationListItem,
  AttachmentType,
  ChatMessage,
  ConversationRead,
  ConversationWithReads,
} from "@/types/message";
import type { PaginatedResult } from "@/types/reporter";

export interface SendMessagePayload {
  body?: string;
  attachmentUrl?: string;
  attachmentType?: AttachmentType;
}

export interface ListMessagesParams {
  page?: number;
  limit?: number;
  search?: string;
}

function buildQuery(params: ListMessagesParams): string {
  const search = new URLSearchParams();
  if (params.page) search.set("page", String(params.page));
  if (params.limit) search.set("limit", String(params.limit));
  if (params.search) search.set("search", params.search);
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

export const reporterMessagingService = {
  getConversation: () => apiFetch<ConversationWithReads>("/messaging/my-conversation"),

  listMessages: (params: ListMessagesParams = {}) =>
    apiFetch<PaginatedResult<ChatMessage>>(
      `/messaging/my-conversation/messages${buildQuery(params)}`,
    ),

  sendMessage: (payload: SendMessagePayload) =>
    apiFetch<ChatMessage>("/messaging/my-conversation/messages", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  markRead: () => apiFetch<ConversationRead>("/messaging/my-conversation/read", { method: "PATCH" }),
};

export const adminMessagingService = {
  listConversations: () =>
    apiFetch<AdminConversationListItem[]>("/admin/messaging/conversations"),

  listMessages: (conversationId: string, params: ListMessagesParams = {}) =>
    apiFetch<PaginatedResult<ChatMessage>>(
      `/admin/messaging/conversations/${conversationId}/messages${buildQuery(params)}`,
    ),

  sendMessage: (conversationId: string, payload: SendMessagePayload) =>
    apiFetch<ChatMessage>(`/admin/messaging/conversations/${conversationId}/messages`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  markRead: (conversationId: string) =>
    apiFetch<ConversationRead>(`/admin/messaging/conversations/${conversationId}/read`, {
      method: "PATCH",
    }),
};
