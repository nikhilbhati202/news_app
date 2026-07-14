"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { reporterArticlesService } from "@/services/articles.service";
import type { ArticleStatus } from "@/types/article";
import type { ArticleFormValues } from "@/validations/article.schema";

const KEY = ["reporter-articles"] as const;

export function useReporterArticles(params: {
  page?: number;
  limit?: number;
  status?: ArticleStatus;
}) {
  return useQuery({
    queryKey: [...KEY, params],
    queryFn: () => reporterArticlesService.list(params),
    placeholderData: (previous) => previous,
  });
}

export function useReporterArticle(id: string | undefined) {
  return useQuery({
    queryKey: [...KEY, id],
    queryFn: () => reporterArticlesService.getById(id!),
    enabled: Boolean(id),
  });
}

export function useCreateArticle() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: ArticleFormValues) => reporterArticlesService.create(values),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: KEY }),
  });
}

export function useUpdateArticle(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values: Partial<ArticleFormValues>) =>
      reporterArticlesService.update(id, values),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: KEY }),
  });
}

export function useSubmitArticle() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => reporterArticlesService.submit(id),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: KEY }),
  });
}

export function useDeleteArticle() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => reporterArticlesService.remove(id),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: KEY }),
  });
}
