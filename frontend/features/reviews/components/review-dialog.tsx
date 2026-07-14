"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ApiError } from "@/lib/api-client";
import { useReviewArticle } from "@/hooks/use-admin-articles";
import type { Article } from "@/types/article";

export function ReviewDialog({
  article,
  open,
  onOpenChange,
}: {
  article: Article | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [feedbackNote, setFeedbackNote] = useState("");
  const [publishAt, setPublishAt] = useState("");
  const [error, setError] = useState<string | null>(null);
  const review = useReviewArticle();

  if (!article) return null;

  async function handleDecision(decision: "APPROVE" | "REJECT") {
    setError(null);
    if (decision === "REJECT" && !feedbackNote.trim()) {
      setError("Feedback is required when rejecting an article.");
      return;
    }
    try {
      await review.mutateAsync({
        id: article!.id,
        decision,
        feedbackNote: feedbackNote.trim() || undefined,
        publishAt: decision === "APPROVE" && publishAt ? new Date(publishAt).toISOString() : undefined,
      });
      toast.success(decision === "APPROVE" ? "Article approved." : "Article rejected.");
      onOpenChange(false);
      setFeedbackNote("");
      setPublishAt("");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Review action failed.");
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{article.headline}</DialogTitle>
          <DialogDescription>
            By {article.author.profileData.displayName ?? article.author.email} · {article.category.name}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <p className="max-h-40 overflow-y-auto text-sm text-muted-foreground">
            {article.shortDescription}
          </p>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="feedbackNote">Feedback (required to reject)</Label>
            <Textarea
              id="feedbackNote"
              rows={3}
              value={feedbackNote}
              onChange={(e) => setFeedbackNote(e.target.value)}
              placeholder="Explain what needs to change…"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="publishAt">Schedule publish (optional, approve only)</Label>
            <Input
              id="publishAt"
              type="datetime-local"
              value={publishAt}
              onChange={(e) => setPublishAt(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Leave blank to publish immediately on approval.
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="destructive"
            disabled={review.isPending}
            onClick={() => handleDecision("REJECT")}
          >
            Reject
          </Button>
          <Button disabled={review.isPending} onClick={() => handleDecision("APPROVE")}>
            {publishAt ? "Approve & schedule" : "Approve & publish now"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
