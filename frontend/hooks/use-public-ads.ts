"use client";

import { useEffect, useRef, useState } from "react";
import { publicAdvertisementsService } from "@/services/public-advertisements.service";
import type { AdPlacement, Advertisement } from "@/types/advertisement";

/** Fetches the eligible ad for a placement and fires one impression per mount. */
export function useAdSlot(placement: AdPlacement) {
  const [ad, setAd] = useState<Advertisement | null>(null);
  const impressionFired = useRef(false);

  useEffect(() => {
    let cancelled = false;
    publicAdvertisementsService
      .getEligible(placement)
      .then((ads) => {
        if (cancelled) return;
        const first = ads[0] ?? null;
        setAd(first);
        if (first && !impressionFired.current) {
          impressionFired.current = true;
          void publicAdvertisementsService.interact(first.id, "impression");
        }
      })
      .catch(() => {
        // Ad inventory is non-critical — fail silently rather than break the page.
      });
    return () => {
      cancelled = true;
    };
  }, [placement]);

  function recordClick() {
    if (!ad) return;
    void publicAdvertisementsService.interact(ad.id, "click");
  }

  return { ad, recordClick };
}
