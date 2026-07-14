import { notFound } from "next/navigation";
import { AdSlot } from "@/features/public/components/ad-slot";
import { ArticleCard } from "@/features/public/components/article-card";
import { PaginationControls } from "@/features/public/components/pagination-controls";
import { ApiError } from "@/lib/api-client";
import { publicArticlesService } from "@/services/articles.service";
import { publicCategoriesService } from "@/services/categories.service";

async function getCategoryOr404(slug: string) {
  try {
    return await publicCategoriesService.getBySlug(slug);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  try {
    const category = await publicCategoriesService.getBySlug(slug);
    return {
      title: `${category.name} News`,
      description: `Latest ${category.name} articles and coverage.`,
    };
  } catch {
    return {};
  }
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { slug } = await params;
  const { page: pageParam } = await searchParams;
  const page = Number(pageParam) || 1;

  const category = await getCategoryOr404(slug);
  const articles = await publicArticlesService.list({ category: slug, page, limit: 12 });

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8">
      <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
        <div>
          <h1 className="mb-4 text-2xl font-bold">{category.name}</h1>
          {articles.items.length === 0 ? (
            <p className="text-muted-foreground">No articles in this category yet.</p>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2">
              {articles.items.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
          )}
          <PaginationControls
            basePath={`/category/${slug}`}
            page={articles.page}
            totalPages={articles.totalPages}
          />
        </div>
        <aside>
          <AdSlot placement="SIDEBAR" />
        </aside>
      </div>
    </div>
  );
}
