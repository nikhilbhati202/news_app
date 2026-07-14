"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { Loader2Icon, UploadIcon, XIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { MediaValidationError, uploadMedia } from "@/services/media.service";

export function ImageUploadField({
  value,
  onChange,
}: {
  value: string;
  onChange: (url: string) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setUploading(true);
    setProgress(0);
    try {
      const url = await uploadMedia(file, "image", setProgress);
      onChange(url);
    } catch (error) {
      toast.error(error instanceof MediaValidationError ? error.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  if (value) {
    return (
      <div className="relative w-full max-w-sm overflow-hidden rounded-lg border">
        <Image src={value} alt="Featured" width={400} height={225} className="h-auto w-full" unoptimized />
        <Button
          type="button"
          variant="destructive"
          size="icon-sm"
          className="absolute top-2 right-2"
          onClick={() => onChange("")}
        >
          <XIcon />
        </Button>
      </div>
    );
  }

  return (
    <div>
      <Button type="button" variant="outline" disabled={uploading} onClick={() => inputRef.current?.click()}>
        {uploading ? (
          <>
            <Loader2Icon className="animate-spin" /> Uploading… {progress}%
          </>
        ) : (
          <>
            <UploadIcon /> Upload featured image
          </>
        )}
      </Button>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={handleFile}
      />
      <p className="mt-1 text-xs text-muted-foreground">JPEG, PNG, or WebP. Max 5MB.</p>
    </div>
  );
}
