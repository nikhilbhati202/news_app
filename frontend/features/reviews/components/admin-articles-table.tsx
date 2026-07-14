"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ApiError } from "@/lib/api-client";
import { useAdminArticles, usePublishArticle } from "@/hooks/use-admin-articles";
import { ArticleStatusBadge } from "@/features/articles/components/article-status-badge";
import type { Article, ArticleStatus } from "@/types/article";
import { ReviewDialog } from "./review-dialog";

const STATUS_OPTIONS: { label: string; value: ArticleStatus | "ALL" }[] = [
  { label: "Pending Approval", value: "PENDING_APPROVAL" },
  { label: "All", value: "ALL" },
  { label: "Approved", value: "APPROVED" },
  { label: "Rejected", value: "REJECTED" },
  { label: "Scheduled", value: "SCHEDULED" },
  { label: "Published", value: "PUBLISHED" },
  { label: "Draft", value: "DRAFT" },
];

export function AdminArticlesTable() {
  const [status, setStatus] = useState<ArticleStatus | "ALL">("PENDING_APPROVAL");
  const [reviewTarget, setReviewTarget] = useState<Article | null>(null);
  const query = useAdminArticles({ status: status === "ALL" ? undefined : status, limit: 20 });
  const publishArticle = usePublishArticle();
  const data = query.data;

  async function handlePublishNow(id: string) {
    try {
      await publishArticle.mutateAsync({ id });
      toast.success("Article published.");
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Failed to publish.");
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <Select value={status} onValueChange={(v) => setStatus(v as ArticleStatus | "ALL")}>
        <SelectTrigger className="w-56">
          <SelectValue>
            {(value: string) => STATUS_OPTIONS.find((option) => option.value === value)?.label}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {STATUS_OPTIONS.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <div className="overflow-hidden rounded-xl ring-1 ring-foreground/10">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Headline</TableHead>
              <TableHead>Author</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-40" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {!query.isLoading && data?.items.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">
                  No articles match this filter.
                </TableCell>
              </TableRow>
            )}
            {data?.items.map((article) => (
              <TableRow key={article.id}>
                <TableCell className="max-w-xs truncate font-medium">{article.headline}</TableCell>
                <TableCell className="text-muted-foreground">
                  {article.author.profileData.displayName ?? article.author.email}
                </TableCell>
                <TableCell className="text-muted-foreground">{article.category.name}</TableCell>
                <TableCell>
                  <ArticleStatusBadge status={article.status} />
                </TableCell>
                <TableCell className="flex justify-end gap-1">
                  {article.status === "PENDING_APPROVAL" && (
                    <Button variant="outline" size="sm" onClick={() => setReviewTarget(article)}>
                      Review
                    </Button>
                  )}
                  {article.status === "APPROVED" && (
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={publishArticle.isPending}
                      onClick={() => handlePublishNow(article.id)}
                    >
                      Publish now
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ReviewDialog
        article={reviewTarget}
        open={Boolean(reviewTarget)}
        onOpenChange={(open) => !open && setReviewTarget(null)}
      />
    </div>
  );
}
