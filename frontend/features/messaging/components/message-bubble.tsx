import Image from "next/image";
import { FileIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ChatMessage } from "@/types/message";

function fileNameFromUrl(url: string): string {
  const last = url.split("/").pop() ?? url;
  return decodeURIComponent(last);
}

export function MessageBubble({ message, isOwn }: { message: ChatMessage; isOwn: boolean }) {
  return (
    <div className={cn("flex flex-col gap-1", isOwn ? "items-end" : "items-start")}>
      <div
        className={cn(
          "max-w-sm rounded-2xl px-3.5 py-2 text-sm",
          isOwn ? "bg-primary text-primary-foreground" : "bg-muted text-foreground",
        )}
      >
        {message.attachmentType === "image" && message.attachmentUrl && (
          <a href={message.attachmentUrl} target="_blank" rel="noreferrer" className="block">
            <Image
              src={message.attachmentUrl}
              alt="Attachment"
              width={280}
              height={180}
              unoptimized
              className="mb-1.5 h-auto w-full rounded-lg"
            />
          </a>
        )}
        {message.attachmentType === "file" && message.attachmentUrl && (
          <a
            href={message.attachmentUrl}
            target="_blank"
            rel="noreferrer"
            className={cn(
              "mb-1.5 flex items-center gap-2 rounded-lg border px-2.5 py-2 text-sm underline",
              isOwn ? "border-primary-foreground/30" : "border-foreground/10",
            )}
          >
            <FileIcon className="size-4 shrink-0" />
            <span className="truncate">{fileNameFromUrl(message.attachmentUrl)}</span>
          </a>
        )}
        {message.body && <p className="whitespace-pre-wrap break-words">{message.body}</p>}
      </div>
      <span className="px-1 text-xs text-muted-foreground">
        {new Date(message.createdAt).toLocaleString()}
      </span>
    </div>
  );
}
