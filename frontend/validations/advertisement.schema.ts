import { z } from "zod";

export const advertisementFormSchema = z
  .object({
    placementType: z.enum(["BANNER", "SIDEBAR", "POPUP"]),
    assetUrl: z.url("Upload an ad creative."),
    targetRedirectUrl: z.url("Enter a valid redirect URL."),
    scheduleStart: z.string().min(1, "Required."),
    scheduleEnd: z.string().min(1, "Required."),
  })
  .refine((data) => new Date(data.scheduleEnd) > new Date(data.scheduleStart), {
    message: "End must be after start.",
    path: ["scheduleEnd"],
  });
export type AdvertisementFormValues = z.infer<typeof advertisementFormSchema>;
