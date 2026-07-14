"use client";

import Image from "next/image";
import { useAdSlot } from "@/hooks/use-public-ads";
import type { AdPlacement } from "@/types/advertisement";
import { cn } from "@/lib/utils";

// Renders at most one ad per BANNER/SIDEBAR slot — the backend can return up
// to five eligible ads for potential rotation, but a single fixed slot per
// placement matches the SRS's structural-placement model without adding an
// unrequested rotation/carousel feature.
export function AdSlot({ placement, className }: { placement: AdPlacement; className?: string }) {
  const { ad, recordClick } = useAdSlot(placement);

  if (!ad) return null;

  return (
    <a
      href={ad.targetRedirectUrl}
      target="_blank"
      rel="noopener noreferrer sponsored"
      onClick={recordClick}
      className={cn("block overflow-hidden rounded-xl ring-1 ring-foreground/10", className)}
      aria-label="Sponsored advertisement"
    >
      <Image
        src={ad.assetUrl}
        alt="Advertisement"
        width={placement === "BANNER" ? 970 : 300}
        height={placement === "BANNER" ? 180 : 300}
        unoptimized
        className="h-auto w-full object-cover"
      />
    </a>
  );
}
