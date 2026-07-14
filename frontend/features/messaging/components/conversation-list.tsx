"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { AdminConversationListItem } from "@/types/message";

function reporterLabel(conversation: AdminConversationListItem): string {
  return conversation.reporter.profileData.displayName ?? conversation.reporter.email;
}

function preview(conversation: AdminConversationListItem): string {
  const message = conversation.lastMessage;
  if (!message) return "No messages yet";
  if (message.body) return message.body;
  if (message.attachmentType === "image") return "📷 Image";
  if (message.attachmentType === "file") return "📎 Attachment";
  return "";
}

export function ConversationList({
  conversations,
  selectedId,
  onSelect,
}: {
  conversations: AdminConversationListItem[];
  selectedId?: string;
  onSelect: (id: string) => void;
}) {
  if (conversations.length === 0) {
    return <p className="p-4 text-sm text-muted-foreground">No reporter conversations yet.</p>;
  }

  return (
    <div className="flex h-full min-h-0 flex-col overflow-y-auto">
      {conversations.map((conversation) => (
        <button
          key={conversation.id}
          type="button"
          onClick={() => onSelect(conversation.id)}
          className={cn(
            "flex flex-col gap-0.5 border-b px-4 py-3 text-left transition-colors hover:bg-muted",
            selectedId === conversation.id && "bg-muted",
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="truncate font-medium">{reporterLabel(conversation)}</span>
            {conversation.unreadCount > 0 && (
              <Badge variant="default">{conversation.unreadCount}</Badge>
            )}
          </div>
          <span className="truncate text-sm text-muted-foreground">{preview(conversation)}</span>
        </button>
      ))}
    </div>
  );
}
