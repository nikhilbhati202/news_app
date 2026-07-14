"use client";

import { useEffect, useRef } from "react";
import { Loader2Icon } from "lucide-react";
import type { SendMessagePayload } from "@/services/messaging.service";
import type { ChatMessage } from "@/types/message";
import { MessageBubble } from "./message-bubble";
import { MessageInput } from "./message-input";
import { TypingIndicator } from "./typing-indicator";

export function ChatPanel({
  title,
  subtitle,
  messages,
  currentUserId,
  isLoading,
  isTyping,
  peerLastReadAt,
  onSend,
  onTypingChange,
}: {
  title: string;
  subtitle?: string;
  messages: ChatMessage[];
  currentUserId: string;
  isLoading: boolean;
  isTyping: boolean;
  peerLastReadAt: string | null;
  onSend: (payload: SendMessagePayload) => Promise<unknown>;
  onTypingChange: (isTyping: boolean) => void;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages.length, isTyping]);

  const lastOwnMessage = [...messages].reverse().find((message) => message.senderId === currentUserId);
  const showSeen = Boolean(
    lastOwnMessage &&
      peerLastReadAt &&
      new Date(peerLastReadAt).getTime() >= new Date(lastOwnMessage.createdAt).getTime(),
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="border-b px-4 py-3">
        <p className="font-medium">{title}</p>
        {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
      </div>

      <div ref={scrollRef} className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
        {isLoading && (
          <div className="flex flex-1 items-center justify-center text-muted-foreground">
            <Loader2Icon className="animate-spin" />
          </div>
        )}
        {!isLoading && messages.length === 0 && (
          <p className="flex flex-1 items-center justify-center text-sm text-muted-foreground">
            No messages yet. Say hello.
          </p>
        )}
        {messages.map((message) => (
          <MessageBubble key={message.id} message={message} isOwn={message.senderId === currentUserId} />
        ))}
        {isTyping && <TypingIndicator label="Typing…" />}
        {showSeen && <p className="self-end px-1 text-xs text-muted-foreground">Seen</p>}
      </div>

      <MessageInput onSend={onSend} onTypingChange={onTypingChange} disabled={isLoading} />
    </div>
  );
}
