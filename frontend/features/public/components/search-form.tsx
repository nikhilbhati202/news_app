import { SearchIcon } from "lucide-react";

// Plain GET form — works without JS, no client component needed.
export function SearchForm({ defaultValue }: { defaultValue?: string }) {
  return (
    <form action="/search" method="GET" role="search" className="relative w-full max-w-xs">
      <label htmlFor="site-search" className="sr-only">
        Search articles
      </label>
      <SearchIcon className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <input
        id="site-search"
        type="search"
        name="q"
        defaultValue={defaultValue}
        placeholder="Search articles…"
        className="w-full rounded-lg border border-input bg-transparent py-1.5 pl-8 pr-3 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
      />
    </form>
  );
}
