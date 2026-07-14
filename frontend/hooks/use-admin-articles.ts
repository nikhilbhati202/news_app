"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { adminArticlesService } from "@/services/articles.service";
import type { ArticleStatus } from "@/types/article";

const KEY = ["admin-articles"] as const;

export function useAdminArticles(params: {
  page?: number;
  limit?: number;
  status?: ArticleStatus;
  categoryId?: string;
  search?: string;
}) {
  return useQuery({
    queryKey: [...KEY, params],
    queryFn: () => adminArticlesService.list(params),
    placeholderData: (previous) => previous,
  });
}

export function useReviewArticle() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      ...input
    }: {
      id: string;
      decision: "APPROVE" | "REJECT";
      feedbackNote?: string;
      publishAt?: string;
    }) => adminArticlesService.review(id, input),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: KEY }),
  });
}

export function usePublishArticle() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, publishAt }: { id: string; publishAt?: string }) =>
      adminArticlesService.publish(id, publishAt),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: KEY }),
  });
}
