export type AdPlacement = "BANNER" | "SIDEBAR" | "POPUP";

export interface AdvertisementTelemetry {
  impressions: number;
  clicks: number;
}

export interface Advertisement {
  id: string;
  placementType: AdPlacement;
  assetUrl: string;
  targetRedirectUrl: string;
  scheduleStart: string;
  scheduleEnd: string;
  isActive: boolean;
  telemetry: AdvertisementTelemetry;
  createdAt: string;
  updatedAt: string;
}
