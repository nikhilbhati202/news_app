import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/features/public/utils/site-url";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin",
          "/reporter",
          "/login",
          "/forgot-password",
          "/reset-password",
          "/change-password",
          "/api/",
        ],
      },
    ],
    sitemap: `${getSiteUrl()}/sitemap.xml`,
  };
}
