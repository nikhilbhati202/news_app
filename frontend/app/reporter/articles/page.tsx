import { ReporterArticlesTable } from "@/features/articles/components/reporter-articles-table";

export const metadata = { title: "My Articles" };

export default function ReporterArticlesPage() {
  return (
    <div className="flex flex-1 flex-col gap-4 p-8">
      <div>
        <h1 className="text-2xl font-semibold">My Articles</h1>
        <p className="text-muted-foreground">Draft, submit, and track your articles.</p>
      </div>
      <ReporterArticlesTable />
    </div>
  );
}
