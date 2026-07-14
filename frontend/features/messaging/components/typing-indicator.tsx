export function TypingIndicator({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-1.5 px-1 text-sm text-muted-foreground">
      <span className="flex gap-0.5">
        <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.3s]" />
        <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.15s]" />
        <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground" />
      </span>
      {label}
    </div>
  );
}
