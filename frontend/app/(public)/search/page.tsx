import { AdSlot } from "@/features/public/components/ad-slot";
import { ArticleCard } from "@/features/public/components/article-card";
import { PaginationControls } from "@/features/public/components/pagination-controls";
import { publicArticlesService } from "@/services/articles.service";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  return { title: q ? `Search results for "${q}"` : "Search" };
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const { q, page: pageParam } = await searchParams;
  const page = Number(pageParam) || 1;
  const query = q?.trim();

  const results = query
    ? await publicArticlesService.list({ search: query, page, limit: 12 })
    : null;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8">
      <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
        <div>
          <h1 className="mb-4 text-2xl font-bold">
            {query ? `Search results for "${query}"` : "Search"}
          </h1>
          {!query && (
            <p className="text-muted-foreground">Enter a search term to find articles.</p>
          )}
          {query && results?.items.length === 0 && (
            <p className="text-muted-foreground">No articles match your search.</p>
          )}
          {query && results && results.items.length > 0 && (
            <div className="grid gap-6 sm:grid-cols-2">
              {results.items.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
          )}
          {query && results && (
            <PaginationControls
              basePath="/search"
              page={results.page}
              totalPages={results.totalPages}
              extraParams={{ q: query }}
            />
          )}
        </div>
        <aside>
          <AdSlot placement="SIDEBAR" />
        </aside>
      </div>
    </div>
  );
}
