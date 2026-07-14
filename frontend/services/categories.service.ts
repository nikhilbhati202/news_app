import { apiFetch } from "@/lib/api-client";
import type { Category } from "@/types/category";

const PUBLIC_CATEGORIES_TAG = "public-categories";

export const adminCategoriesService = {
  list: () => apiFetch<Category[]>("/admin/categories"),
  create: (name: string) =>
    apiFetch<Category>("/admin/categories", { method: "POST", body: JSON.stringify({ name }) }),
  update: (id: string, input: { name?: string; isEnabled?: boolean }) =>
    apiFetch<Category>(`/admin/categories/${id}`, { method: "PATCH", body: JSON.stringify(input) }),
};

export const publicCategoriesService = {
  list: () =>
    apiFetch<Category[]>("/public/categories", {
      next: { revalidate: 300, tags: [PUBLIC_CATEGORIES_TAG] },
    }),

  getBySlug: (slug: string) =>
    apiFetch<Category>(`/public/categories/${slug}`, {
      next: { revalidate: 300, tags: [PUBLIC_CATEGORIES_TAG] },
    }),
};
