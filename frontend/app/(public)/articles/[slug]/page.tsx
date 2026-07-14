import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { AdSlot } from "@/features/public/components/ad-slot";
import { ArticleCard } from "@/features/public/components/article-card";
import { ArticleJsonLd } from "@/features/public/components/article-json-ld";
import { ViewBeacon } from "@/features/public/components/view-beacon";
import { formatPublishedDate } from "@/features/public/utils/format";
import { getSiteUrl } from "@/features/public/utils/site-url";
import { ApiError } from "@/lib/api-client";
import { publicArticlesService } from "@/services/articles.service";

async function getArticleOr404(slug: string) {
  try {
    return await publicArticlesService.getBySlug(slug);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let detail;
  try {
    detail = await publicArticlesService.getBySlug(slug);
  } catch {
    return {};
  }
  const { article } = detail;

  return {
    title: article.seoMeta.title,
    description: article.seoMeta.description,
    keywords: article.seoMeta.keywords,
    alternates: { canonical: `${getSiteUrl()}/articles/${article.slug}` },
    openGraph: {
      title: article.seoMeta.title,
      description: article.seoMeta.description,
      type: "article",
      images: [{ url: article.featuredImageUrl }],
      publishedTime: article.publishDate ?? undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: article.seoMeta.title,
      description: article.seoMeta.description,
      images: [article.featuredImageUrl],
    },
  };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { article, related } = await getArticleOr404(slug);
  const canonicalUrl = `${getSiteUrl()}/articles/${article.slug}`;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8">
      <ArticleJsonLd article={article} url={canonicalUrl} />
      <ViewBeacon slug={article.slug} />

      <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
        <article className="min-w-0">
          <Link href={`/category/${article.category.slug}`}>
            <Badge variant="secondary" className="mb-3">
              {article.category.name}
            </Badge>
          </Link>
          <h1 className="mb-3 text-3xl font-bold leading-tight">{article.headline}</h1>
          <p className="mb-4 text-sm text-muted-foreground">
            By {article.author.profileData.displayName ?? article.author.email}
            {" · "}
            {formatPublishedDate(article.publishDate)}
            {" · "}
            {article.metrics.readingTime} min read
            {" · "}
            {article.metrics.viewsCount} views
          </p>
          <Image
            src={article.featuredImageUrl}
            alt={article.headline}
            width={960}
            height={540}
            unoptimized
            priority
            className="mb-6 aspect-video w-full rounded-xl object-cover"
          />
          <div
            className="prose prose-neutral max-w-none dark:prose-invert"
            dangerouslySetInnerHTML={{ __html: article.contentRich }}
          />
          {article.tags.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2">
              {article.tags.map(({ tag }) => (
                <Badge key={tag.id} variant="outline">
                  {tag.name}
                </Badge>
              ))}
            </div>
          )}
        </article>

        <aside className="flex flex-col gap-6">
          <AdSlot placement="SIDEBAR" />
          {related.length > 0 && (
            <div>
              <h2 className="mb-3 text-lg font-semibold">Related</h2>
              <div className="flex flex-col gap-4">
                {related.map((item) => (
                  <ArticleCard key={item.id} article={item} />
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
