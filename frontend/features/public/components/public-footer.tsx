import Link from "next/link";
import type { Category } from "@/types/category";
import { SITE_NAME } from "./public-header";

export function PublicFooter({ categories }: { categories: Category[] }) {
  return (
    <footer className="border-t bg-muted/30">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-muted-foreground">
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/category/${category.slug}`}
              className="hover:text-foreground hover:underline"
            >
              {category.name}
            </Link>
          ))}
        </div>
        <p>
          © {new Date().getUTCFullYear()} {SITE_NAME}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
