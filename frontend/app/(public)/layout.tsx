import { PublicFooter } from "@/features/public/components/public-footer";
import { PublicHeader } from "@/features/public/components/public-header";
import { publicCategoriesService } from "@/services/categories.service";

// The frontend's Docker build stage has no network access to the backend
// service, so these routes must never be attempted during `next build` —
// force per-request rendering; the underlying fetch() calls still cache via
// their own `next: { revalidate, tags }` options (ISR at the data-cache
// layer, not the route/static-generation layer).
export const dynamic = "force-dynamic";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const categories = await publicCategoriesService.list();

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-2 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
      >
        Skip to main content
      </a>
      <PublicHeader categories={categories} />
      <main id="main-content" className="flex flex-1 flex-col">
        {children}
      </main>
      <PublicFooter categories={categories} />
    </div>
  );
}
