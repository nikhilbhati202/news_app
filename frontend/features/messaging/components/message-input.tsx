"use client";

import { useRef, useState } from "react";
import { FileIcon, Loader2Icon, PaperclipIcon, SendIcon, XIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { MediaValidationError, uploadMedia, type UploadResourceType } from "@/services/media.service";
import type { AttachmentType } from "@/types/message";
import type { SendMessagePayload } from "@/services/messaging.service";

const ATTACHMENT_ACCEPT =
  "image/jpeg,image/png,image/webp,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation,text/plain,application/zip";

const TYPING_IDLE_MS = 3000;

interface PendingAttachment {
  url: string;
  type: AttachmentType;
  fileName: string;
}

export function MessageInput({
  onSend,
  onTypingChange,
  disabled,
}: {
  onSend: (payload: SendMessagePayload) => Promise<unknown>;
  onTypingChange: (isTyping: boolean) => void;
  disabled?: boolean;
}) {
  const [body, setBody] = useState("");
  const [attachment, setAttachment] = useState<PendingAttachment | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [sending, setSending] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function handleBodyChange(value: string) {
    setBody(value);
    onTypingChange(true);
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => onTypingChange(false), TYPING_IDLE_MS);
  }

  async function handleFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const resourceType: UploadResourceType = file.type.startsWith("image/") ? "image" : "raw";
    setUploading(true);
    setProgress(0);
    try {
      const url = await uploadMedia(file, resourceType, setProgress);
      setAttachment({ url, type: resourceType === "image" ? "image" : "file", fileName: file.name });
    } catch (error) {
      toast.error(error instanceof MediaValidationError ? error.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSend() {
    const trimmed = body.trim();
    if (!trimmed && !attachment) return;

    setSending(true);
    try {
      await onSend({
        body: trimmed || undefined,
        attachmentUrl: attachment?.url,
        attachmentType: attachment?.type,
      });
      setBody("");
      setAttachment(null);
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      onTypingChange(false);
    } catch {
      toast.error("Failed to send message.");
    } finally {
      setSending(false);
    }
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void handleSend();
    }
  }

  const busy = disabled || sending;

  return (
    <div className="flex flex-col gap-2 border-t p-3">
      {attachment && (
        <div className="flex w-fit items-center gap-2 rounded-lg border px-2.5 py-1.5 text-sm">
          <FileIcon className="size-4" />
          <span className="max-w-48 truncate">{attachment.fileName}</span>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={() => setAttachment(null)}
          >
            <XIcon />
          </Button>
        </div>
      )}
      <div className="flex items-end gap-2">
        <Button
          type="button"
          variant="outline"
          size="icon"
          disabled={uploading || busy}
          onClick={() => fileInputRef.current?.click()}
        >
          {uploading ? <Loader2Icon className="animate-spin" /> : <PaperclipIcon />}
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept={ATTACHMENT_ACCEPT}
          className="hidden"
          onChange={handleFile}
        />
        <Textarea
          value={body}
          onChange={(event) => handleBodyChange(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={uploading ? `Uploading… ${progress}%` : "Type a message"}
          disabled={busy}
          className="min-h-10 flex-1 resize-none"
        />
        <Button
          type="button"
          size="icon"
          aria-label="Send message"
          disabled={busy || uploading || (!body.trim() && !attachment)}
          onClick={handleSend}
        >
          {sending ? <Loader2Icon className="animate-spin" /> : <SendIcon />}
        </Button>
      </div>
    </div>
  );
}
