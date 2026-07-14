import { apiFetch } from "@/lib/api-client";
import type { Article, ArticleStatus, PublicArticleDetail } from "@/types/article";
import type { PaginatedResult } from "@/types/reporter";
import type { ArticleFormValues } from "@/validations/article.schema";

export const PUBLIC_ARTICLES_TAG = "public-articles";

function cleanSeoMeta(seoMeta: ArticleFormValues["seoMeta"]) {
  if (!seoMeta) return undefined;
  const { title, description, keywords } = seoMeta;
  const cleaned = {
    ...(title ? { title } : {}),
    ...(description ? { description } : {}),
    ...(keywords && keywords.length > 0 ? { keywords } : {}),
  };
  return Object.keys(cleaned).length > 0 ? cleaned : undefined;
}

function toPayload(values: ArticleFormValues) {
  return {
    ...values,
    location: values.location || undefined,
    seoMeta: cleanSeoMeta(values.seoMeta),
  };
}

export const reporterArticlesService = {
  list: (params: { page?: number; limit?: number; status?: ArticleStatus } = {}) => {
    const search = new URLSearchParams();
    if (params.page) search.set("page", String(params.page));
    if (params.limit) search.set("limit", String(params.limit));
    if (params.status) search.set("status", params.status);
    const qs = search.toString();
    return apiFetch<PaginatedResult<Article>>(`/reporter/articles${qs ? `?${qs}` : ""}`);
  },

  getById: (id: string) => apiFetch<Article>(`/reporter/articles/${id}`),

  create: (values: ArticleFormValues) =>
    apiFetch<Article>("/reporter/articles", {
      method: "POST",
      body: JSON.stringify(toPayload(values)),
    }),

  update: (id: string, values: Partial<ArticleFormValues>) =>
    apiFetch<Article>(`/reporter/articles/${id}`, {
      method: "PUT",
      body: JSON.stringify(toPayload(values as ArticleFormValues)),
    }),

  submit: (id: string) =>
    apiFetch<Article>(`/reporter/articles/${id}/submit`, { method: "POST" }),

  remove: (id: string) =>
    apiFetch<{ message: string }>(`/reporter/articles/${id}`, { method: "DELETE" }),
};

export const adminArticlesService = {
  list: (
    params: {
      page?: number;
      limit?: number;
      status?: ArticleStatus;
      categoryId?: string;
      search?: string;
    } = {},
  ) => {
    const search = new URLSearchParams();
    if (params.page) search.set("page", String(params.page));
    if (params.limit) search.set("limit", String(params.limit));
    if (params.status) search.set("status", params.status);
    if (params.categoryId) search.set("categoryId", params.categoryId);
    if (params.search) search.set("search", params.search);
    const qs = search.toString();
    return apiFetch<PaginatedResult<Article>>(`/admin/articles${qs ? `?${qs}` : ""}`);
  },

  getById: (id: string) => apiFetch<Article>(`/admin/articles/${id}`),

  review: (id: string, input: { decision: "APPROVE" | "REJECT"; feedbackNote?: string; publishAt?: string }) =>
    apiFetch<Article>(`/admin/articles/${id}/review`, {
      method: "PATCH",
      body: JSON.stringify(input),
    }),

  publish: (id: string, publishAt?: string) =>
    apiFetch<Article>(`/admin/articles/${id}/publish`, {
      method: "POST",
      body: JSON.stringify({ publishAt }),
    }),
};

export const publicArticlesService = {
  list: (params: { page?: number; limit?: number; category?: string; tag?: string; search?: string } = {}) => {
    const search = new URLSearchParams();
    if (params.page) search.set("page", String(params.page));
    if (params.limit) search.set("limit", String(params.limit));
    if (params.category) search.set("category", params.category);
    if (params.tag) search.set("tag", params.tag);
    if (params.search) search.set("search", params.search);
    const qs = search.toString();
    return apiFetch<PaginatedResult<Article>>(`/public/articles${qs ? `?${qs}` : ""}`, {
      next: { revalidate: 60, tags: [PUBLIC_ARTICLES_TAG] },
    });
  },

  getBySlug: (slug: string) =>
    apiFetch<PublicArticleDetail>(`/public/articles/${slug}`, {
      next: { revalidate: 300, tags: [PUBLIC_ARTICLES_TAG, `article:${slug}`] },
    }),

  trending: () =>
    apiFetch<Article[]>("/public/articles/trending", {
      next: { revalidate: 60, tags: [PUBLIC_ARTICLES_TAG] },
    }),

  // Deliberately no cache options — fired once per real page view from a
  // client component, decoupled from the ISR-cached content fetch above.
  recordView: (slug: string) =>
    apiFetch<{ recorded: boolean }>(`/public/articles/${slug}/view`, { method: "PATCH" }),
};
