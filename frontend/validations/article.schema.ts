import { z } from "zod";

export const seoMetaSchema = z.object({
  title: z.string().min(10).max(70).optional().or(z.literal("")),
  // SRS §12.1 example error explicitly requires >= 50 chars when provided.
  description: z.string().min(50).max(160).optional().or(z.literal("")),
  keywords: z.array(z.string().max(50)).max(20).optional(),
});

export const articleFormSchema = z.object({
  headline: z
    .string()
    .trim()
    .min(10, "Must be at least 10 characters.")
    .max(255, "Must be at most 255 characters."),
  shortDescription: z.string().min(1, "Required.").max(500),
  contentRich: z.string().min(1, "Article body is required."),
  featuredImageUrl: z.url("Upload a featured image."),
  mediaUrls: z.array(z.url()).max(20).optional(),
  categoryId: z.string().min(1, "Select a category."),
  tags: z.array(z.string().max(50)).max(20).optional(),
  location: z.string().max(255).optional().or(z.literal("")),
  seoMeta: seoMetaSchema.optional(),
});
export type ArticleFormValues = z.infer<typeof articleFormSchema>;
