import Link from "next/link";
import { AdPopup } from "@/features/public/components/ad-popup";
import { AdSlot } from "@/features/public/components/ad-slot";
import { ArticleCard } from "@/features/public/components/article-card";
import { PaginationControls } from "@/features/public/components/pagination-controls";
import { SITE_NAME } from "@/features/public/components/public-header";
import { publicArticlesService } from "@/services/articles.service";

export const metadata = {
  title: SITE_NAME,
  description: "Breaking news, in-depth reporting, and analysis from our newsroom.",
};

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: pageParam } = await searchParams;
  const page = Number(pageParam) || 1;

  const [latest, trending] = await Promise.all([
    publicArticlesService.list({ page, limit: 12 }),
    publicArticlesService.trending(),
  ]);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8">
      <AdSlot placement="BANNER" />

      <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
        <div>
          <h1 className="mb-4 text-2xl font-bold">Latest News</h1>
          {latest.items.length === 0 ? (
            <p className="text-muted-foreground">No articles published yet.</p>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2">
              {latest.items.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
          )}
          <PaginationControls basePath="/" page={latest.page} totalPages={latest.totalPages} />
        </div>

        <aside className="flex flex-col gap-6">
          {trending.length > 0 && (
            <div>
              <h2 className="mb-3 text-lg font-semibold">Trending</h2>
              <ol className="flex flex-col gap-3">
                {trending.slice(0, 5).map((article, index) => (
                  <li key={article.id} className="flex gap-3">
                    <span className="text-lg font-bold text-muted-foreground">{index + 1}</span>
                    <Link href={`/articles/${article.slug}`} className="text-sm font-medium hover:underline">
                      {article.headline}
                    </Link>
                  </li>
                ))}
              </ol>
            </div>
          )}
          <AdSlot placement="SIDEBAR" />
        </aside>
      </div>

      <AdPopup />
    </div>
  );
}
