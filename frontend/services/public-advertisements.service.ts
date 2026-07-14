import { apiFetch } from "@/lib/api-client";
import type { AdPlacement, Advertisement } from "@/types/advertisement";

// Always dynamic (per-visitor cookie + BR-4 popup frequency cap), never
// cached — this is only ever called from the browser, not during SSR/ISR.
export const publicAdvertisementsService = {
  getEligible: (placement: AdPlacement) =>
    apiFetch<Advertisement[]>(`/public/advertisements?placement=${placement}`),

  interact: (id: string, type: "impression" | "click") =>
    apiFetch<void>(`/public/advertisements/${id}/interact`, {
      method: "PATCH",
      body: JSON.stringify({ type }),
    }),
};
