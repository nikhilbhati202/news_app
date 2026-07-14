"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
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
import { useDeleteArticle, useReporterArticles } from "@/hooks/use-articles";
import type { ArticleStatus } from "@/types/article";
import { ArticleStatusBadge } from "./article-status-badge";

const STATUS_OPTIONS: { label: string; value: ArticleStatus | "ALL" }[] = [
  { label: "All", value: "ALL" },
  { label: "Draft", value: "DRAFT" },
  { label: "Pending Approval", value: "PENDING_APPROVAL" },
  { label: "Approved", value: "APPROVED" },
  { label: "Rejected", value: "REJECTED" },
  { label: "Scheduled", value: "SCHEDULED" },
  { label: "Published", value: "PUBLISHED" },
];

export function ReporterArticlesTable() {
  const [status, setStatus] = useState<ArticleStatus | "ALL">("ALL");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const query = useReporterArticles({ status: status === "ALL" ? undefined : status, limit: 20 });
  const deleteArticle = useDeleteArticle();
  const data = query.data;

  async function handleDelete() {
    if (!deleteId) return;
    try {
      await deleteArticle.mutateAsync(deleteId);
      toast.success("Article deleted.");
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Failed to delete article.");
    } finally {
      setDeleteId(null);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <Select value={status} onValueChange={(v) => setStatus(v as ArticleStatus | "ALL")}>
          <SelectTrigger className="w-56">
            <SelectValue>
              {(value: string) =>
                STATUS_OPTIONS.find((option) => option.value === value)?.label
              }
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
        <Button render={<Link href="/reporter/articles/new" />}>New article</Button>
      </div>

      <div className="overflow-hidden rounded-xl ring-1 ring-foreground/10">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Headline</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Updated</TableHead>
              <TableHead className="w-32" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {!query.isLoading && data?.items.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">
                  No articles yet.
                </TableCell>
              </TableRow>
            )}
            {data?.items.map((article) => (
              <TableRow key={article.id}>
                <TableCell className="max-w-xs truncate font-medium">{article.headline}</TableCell>
                <TableCell className="text-muted-foreground">{article.category.name}</TableCell>
                <TableCell>
                  <ArticleStatusBadge status={article.status} />
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {new Date(article.updatedAt).toLocaleDateString()}
                </TableCell>
                <TableCell className="flex justify-end gap-1">
                  {(article.status === "DRAFT" || article.status === "REJECTED") && (
                    <Button
                      variant="ghost"
                      size="sm"
                      render={<Link href={`/reporter/articles/${article.id}/edit`} />}
                    >
                      Edit
                    </Button>
                  )}
                  {article.status === "DRAFT" && (
                    <Button variant="ghost" size="sm" onClick={() => setDeleteId(article.id)}>
                      Delete
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <AlertDialog open={Boolean(deleteId)} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this draft?</AlertDialogTitle>
            <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
