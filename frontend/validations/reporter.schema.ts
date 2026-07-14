import { z } from "zod";

export const provisionReporterSchema = z.object({
  email: z.email("Enter a valid email address."),
  displayName: z.string().max(255).optional().or(z.literal("")),
  bio: z.string().max(2000).optional().or(z.literal("")),
});
export type ProvisionReporterFormValues = z.infer<typeof provisionReporterSchema>;
