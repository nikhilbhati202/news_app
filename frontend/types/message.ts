import type { Role } from "@/types/auth";

export type AttachmentType = "image" | "file";

export interface MessageSender {
  id: string;
  email: string;
  role: Role;
  profileData: { displayName?: string } & Record<string, unknown>;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  sender: MessageSender;
  body: string | null;
  attachmentUrl: string | null;
  attachmentType: AttachmentType | null;
  createdAt: string;
}

export interface ConversationReporter {
  id: string;
  email: string;
  profileData: { displayName?: string } & Record<string, unknown>;
}

export interface Conversation {
  id: string;
  reporterId: string;
  reporter: ConversationReporter;
  lastMessageAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ConversationRead {
  conversationId: string;
  userId: string;
  lastReadAt: string;
}

export interface ConversationWithReads {
  conversation: Conversation;
  reads: ConversationRead[];
}

export interface AdminConversationListItem extends Conversation {
  unreadCount: number;
  lastMessage: ChatMessage | null;
}

export interface TypingEvent {
  conversationId: string;
  userId: string;
  isTyping: boolean;
}

export interface ReadReceiptEvent {
  conversationId: string;
  userId: string;
  lastReadAt: string;
}

export interface ConversationUpdatedEvent {
  conversationId: string;
  message: ChatMessage;
}
