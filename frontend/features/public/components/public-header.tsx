import Link from "next/link";
import type { Category } from "@/types/category";
import { SearchForm } from "./search-form";

export const SITE_NAME = "The Newsroom";

export function PublicHeader({ categories }: { categories: Category[] }) {
  return (
    <header className="border-b bg-background">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3">
        <Link href="/" className="text-xl font-bold tracking-tight">
          {SITE_NAME}
        </Link>
        <div className="ml-auto flex items-center gap-3">
          <SearchForm />
          <Link
            href="/login"
            className="shrink-0 text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            Staff sign in
          </Link>
        </div>
      </div>
      {categories.length > 0 && (
        <nav aria-label="Categories" className="border-t">
          <div className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 py-1.5">
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/category/${category.slug}`}
                className="shrink-0 rounded-md px-2.5 py-1 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                {category.name}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
