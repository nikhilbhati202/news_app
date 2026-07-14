import { CategoriesTable } from "@/features/categories/components/categories-table";

export const metadata = { title: "Categories" };

export default function AdminCategoriesPage() {
  return (
    <div className="flex flex-1 flex-col gap-4 p-8">
      <div>
        <h1 className="text-2xl font-semibold">Categories</h1>
        <p className="text-muted-foreground">
          Manage article categories. Disabled categories block publishing (BR-2).
        </p>
      </div>
      <CategoriesTable />
    </div>
  );
}
