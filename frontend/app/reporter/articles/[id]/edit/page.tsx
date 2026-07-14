"use client";

import { use } from "react";
import { ArticleForm } from "@/features/articles/components/article-form";
import { useReporterArticle } from "@/hooks/use-articles";

export default function EditArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const query = useReporterArticle(id);

  if (query.isLoading) {
    return <div className="p-8 text-muted-foreground">Loading…</div>;
  }
  if (query.isError || !query.data) {
    return <div className="p-8 text-destructive">Article not found.</div>;
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 p-8">
      <h1 className="text-2xl font-semibold">Edit Article</h1>
      <ArticleForm article={query.data} />
    </div>
  );
}
