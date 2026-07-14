"use client";

import { useEffect, useMemo, useRef } from "react";
import {
  useConversationSocket,
  useMarkMyConversationRead,
  useMyConversation,
  useMyMessages,
  useSendMyMessage,
} from "@/hooks/use-messaging";
import { ChatPanel } from "./chat-panel";

export function ReporterChatPage({ currentUserId }: { currentUserId: string }) {
  const conversationQuery = useMyConversation();
  const messagesQuery = useMyMessages();
  const sendMessage = useSendMyMessage();
  const markRead = useMarkMyConversationRead();
  const conversationId = conversationQuery.data?.conversation.id;

  const { typingUserIds, peerLastReadAt, emitTyping } = useConversationSocket({
    conversationId,
    currentUserId,
    scope: "reporter",
  });

  const messages = useMemo(() => messagesQuery.data?.items ?? [], [messagesQuery.data]);
  const lastMarkedId = useRef<string | null>(null);

  useEffect(() => {
    if (!conversationId || messages.length === 0) return;
    const last = messages[messages.length - 1];
    if (last.id === lastMarkedId.current) return;
    lastMarkedId.current = last.id;
    if (last.senderId !== currentUserId) {
      markRead.mutate();
    }
  }, [conversationId, messages, currentUserId, markRead]);

  return (
    <ChatPanel
      title="Support"
      subtitle="Chat with the editorial team"
      messages={messages}
      currentUserId={currentUserId}
      isLoading={conversationQuery.isLoading || messagesQuery.isLoading}
      isTyping={typingUserIds.size > 0}
      peerLastReadAt={peerLastReadAt}
      onSend={(payload) => sendMessage.mutateAsync(payload)}
      onTypingChange={emitTyping}
    />
  );
}
