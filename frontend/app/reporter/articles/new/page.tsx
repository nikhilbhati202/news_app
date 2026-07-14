import { ArticleForm } from "@/features/articles/components/article-form";

export const metadata = { title: "New Article" };

export default function NewArticlePage() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 p-8">
      <h1 className="text-2xl font-semibold">New Article</h1>
      <ArticleForm />
    </div>
  );
}
