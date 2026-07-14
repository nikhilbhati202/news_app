import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/features/public/utils/site-url";
import { publicArticlesService } from "@/services/articles.service";
import { publicCategoriesService } from "@/services/categories.service";

// Same reasoning as app/(public)/layout.tsx — the build stage can't reach
// the backend, so this must regenerate per-request rather than at build time.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const [categories, articles] = await Promise.all([
    publicCategoriesService.list(),
    publicArticlesService.list({ limit: 100 }),
  ]);

  return [
    { url: siteUrl, changeFrequency: "hourly", priority: 1 },
    { url: `${siteUrl}/search`, changeFrequency: "monthly", priority: 0.3 },
    ...categories.map((category) => ({
      url: `${siteUrl}/category/${category.slug}`,
      changeFrequency: "hourly" as const,
      priority: 0.7,
    })),
    ...articles.items.map((article) => ({
      url: `${siteUrl}/articles/${article.slug}`,
      lastModified: article.updatedAt,
      changeFrequency: "daily" as const,
      priority: 0.5,
    })),
  ];
}
