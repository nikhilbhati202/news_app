import type { Category } from "./category";

export type ArticleStatus =
  | "DRAFT"
  | "PENDING_APPROVAL"
  | "APPROVED"
  | "REJECTED"
  | "PUBLISHED"
  | "SCHEDULED";

export interface SeoMeta {
  title: string;
  description: string;
  keywords: string[];
}

export interface ArticleMetrics {
  viewsCount: number;
  readingTime: number;
}

export interface ArticleAuthor {
  id: string;
  email: string;
  profileData: { displayName?: string } & Record<string, unknown>;
}

export interface ArticleTag {
  tag: { id: string; name: string };
}

export interface Article {
  id: string;
  slug: string;
  headline: string;
  shortDescription: string;
  contentRich: string;
  featuredImageUrl: string;
  mediaUrls: string[];
  status: ArticleStatus;
  categoryId: string;
  category: Category;
  authorId: string;
  author: ArticleAuthor;
  location: string | null;
  publishDate: string | null;
  seoMeta: SeoMeta;
  metrics: ArticleMetrics;
  feedbackNote: string | null;
  tags: ArticleTag[];
  createdAt: string;
  updatedAt: string;
}

export interface PublicArticleDetail {
  article: Article;
  related: Article[];
}
