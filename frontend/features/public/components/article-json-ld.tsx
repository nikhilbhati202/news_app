import type { Article } from "@/types/article";
import { SITE_NAME } from "./public-header";

export function ArticleJsonLd({ article, url }: { article: Article; url: string }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.headline,
    description: article.shortDescription,
    image: [article.featuredImageUrl],
    datePublished: article.publishDate ?? article.createdAt,
    dateModified: article.updatedAt,
    author: [
      {
        "@type": "Person",
        name: article.author.profileData.displayName ?? article.author.email,
      },
    ],
    publisher: { "@type": "Organization", name: SITE_NAME },
    mainEntityOfPage: url,
    articleSection: article.category.name,
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
