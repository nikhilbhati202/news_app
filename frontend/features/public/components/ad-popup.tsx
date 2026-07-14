"use client";

import { useState } from "react";
import Image from "next/image";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useAdSlot } from "@/hooks/use-public-ads";

// BR-4's 30-minute-per-visitor frequency cap is enforced server-side (the
// backend returns [] if this visitor was already shown a popup recently) —
// this component just opens once whenever it receives an ad.
export function AdPopup() {
  const { ad, recordClick } = useAdSlot("POPUP");
  const [open, setOpen] = useState(false);

  // Open during render (not an effect) the first time a given ad id shows up,
  // so dismissing it doesn't get immediately reopened by the same ad object.
  const [openedForAdId, setOpenedForAdId] = useState<string | null>(null);
  if (ad && ad.id !== openedForAdId) {
    setOpenedForAdId(ad.id);
    setOpen(true);
  }

  if (!ad) return null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-md">
        <DialogTitle className="sr-only">Advertisement</DialogTitle>
        <a
          href={ad.targetRedirectUrl}
          target="_blank"
          rel="noopener noreferrer sponsored"
          onClick={recordClick}
        >
          <Image
            src={ad.assetUrl}
            alt="Advertisement"
            width={400}
            height={400}
            unoptimized
            className="h-auto w-full rounded-lg object-cover"
          />
        </a>
      </DialogContent>
    </Dialog>
  );
}
