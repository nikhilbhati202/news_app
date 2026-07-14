"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  useAdminConversations,
  useAdminMessages,
  useConversationSocket,
  useMarkAdminConversationRead,
  useSendAdminMessage,
} from "@/hooks/use-messaging";
import { ChatPanel } from "./chat-panel";
import { ConversationList } from "./conversation-list";

export function AdminChatPage({ currentUserId }: { currentUserId: string }) {
  const conversationsQuery = useAdminConversations();
  const conversations = useMemo(() => conversationsQuery.data ?? [], [conversationsQuery.data]);
  // No conversation manually picked yet -> default to the most recently active one.
  const [manualSelectedId, setManualSelectedId] = useState<string | undefined>(undefined);
  const selectedId = manualSelectedId ?? conversations[0]?.id;

  const messagesQuery = useAdminMessages(selectedId);
  const sendMessage = useSendAdminMessage(selectedId ?? "");
  const markRead = useMarkAdminConversationRead(selectedId ?? "");

  const { typingUserIds, peerLastReadAt, emitTyping } = useConversationSocket({
    conversationId: selectedId,
    currentUserId,
    scope: "admin",
  });

  const messages = useMemo(() => messagesQuery.data?.items ?? [], [messagesQuery.data]);
  const lastMarkedId = useRef<string | null>(null);

  useEffect(() => {
    lastMarkedId.current = null;
  }, [selectedId]);

  useEffect(() => {
    if (!selectedId || messages.length === 0) return;
    const last = messages[messages.length - 1];
    if (last.id === lastMarkedId.current) return;
    lastMarkedId.current = last.id;
    if (last.senderId !== currentUserId) {
      markRead.mutate();
    }
  }, [selectedId, messages, currentUserId, markRead]);

  const selected = conversations.find((conversation) => conversation.id === selectedId);

  return (
    <div className="flex h-[70vh] overflow-hidden rounded-xl ring-1 ring-foreground/10">
      <div className="w-72 shrink-0 overflow-hidden border-r">
        <ConversationList
          conversations={conversations}
          selectedId={selectedId}
          onSelect={setManualSelectedId}
        />
      </div>
      {selectedId ? (
        <ChatPanel
          title={selected?.reporter.profileData.displayName ?? selected?.reporter.email ?? "Reporter"}
          subtitle={selected?.reporter.email}
          messages={messages}
          currentUserId={currentUserId}
          isLoading={messagesQuery.isLoading}
          isTyping={typingUserIds.size > 0}
          peerLastReadAt={peerLastReadAt}
          onSend={(payload) => sendMessage.mutateAsync(payload)}
          onTypingChange={emitTyping}
        />
      ) : (
        <div className="flex flex-1 items-center justify-center text-muted-foreground">
          Select a conversation
        </div>
      )}
    </div>
  );
}
